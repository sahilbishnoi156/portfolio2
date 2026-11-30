"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type ReactNode,
  type RefObject,
} from "react";
import { useReducedMotionPreference } from "@/hooks/useMediaQuery";

const SRC = "/song_compressed_128k.mp3";
// Shown in OS media controls. Edit freely.
const TRACK = { title: "Portfolio soundtrack", artist: "Sahil Poonia" };

const FADE_IN = 0.5; // seconds
const FADE_OUT = 0.35;

const BAND_COUNT = 5;
// FFT bin ranges for each bar (fftSize 1024 → ~43 Hz per bin): bass → treble.
const BANDS: ReadonlyArray<readonly [number, number]> = [
  [1, 3],
  [3, 8],
  [8, 20],
  [20, 60],
  [60, 180],
];
// Higher bands carry less energy, so boost them to keep the bars balanced.
const BAND_GAIN = [0.95, 1.05, 1.25, 1.6, 2.2];

const noop = () => { };

interface MusicContextValue {
  isPlaying: boolean;
  isLoading: boolean;
  hasError: boolean;
  volume: number;
  togglePlayback: () => void;
  seekBy: (seconds: number) => void;
  adjustVolume: (delta: number) => number;
  /** True while the audio analyser is live (never under reduced motion). */
  reactive: boolean;
  /** Smoothed levels, 0..1: indexes 0-4 are the five bands, index 5 is the overall level. */
  levelsRef: RefObject<Float32Array>;
  /** Called every animation frame while the music is playing and reactive. */
  subscribeLevels: (listener: () => void) => () => void;
  /** Starts loading the track early (call on hover/focus). */
  prewarm: () => void;
}

const MusicContext = createContext<MusicContextValue | null>(null);

export function MusicProvider({ children }: { children: ReactNode }) {
  const audioRef = useRef<HTMLAudioElement>(null);
  const playAttemptRef = useRef(0);
  const intentRef = useRef(false); // what the user asked for, independent of buffering
  const fadeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const warmedRef = useRef(false);

  const ctxRef = useRef<AudioContext | null>(null);
  const gainRef = useRef<GainNode | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const graphRef = useRef<"idle" | "pending" | "ready" | "failed">("idle");

  const levelsRef = useRef(new Float32Array(BAND_COUNT + 1));
  const listenersRef = useRef(new Set<() => void>());

  const [isPlaying, setIsPlaying] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [hasError, setHasError] = useState(false);
  const [graphReady, setGraphReady] = useState(false);
  const [volume, setVolume] = useState(1);
  const volumeRef = useRef(1);
  const reduced = useReducedMotionPreference();
  const reactive = graphReady && !reduced;

  const subscribeLevels = useCallback((listener: () => void) => {
    listenersRef.current.add(listener);
    return () => {
      listenersRef.current.delete(listener);
    };
  }, []);

  const clearFade = useCallback(() => {
    if (fadeTimerRef.current) {
      clearTimeout(fadeTimerRef.current);
      fadeTimerRef.current = null;
    }
  }, []);

  /** Ramps the master gain. Returns false when the audio graph isn't active. */
  const rampGain = useCallback((to: number, seconds: number) => {
    const ctx = ctxRef.current;
    const gain = gainRef.current;
    if (!ctx || !gain) return false;
    const now = ctx.currentTime;
    gain.gain.cancelScheduledValues(now);
    gain.gain.setValueAtTime(gain.gain.value, now);
    gain.gain.linearRampToValueAtTime(to, now + seconds);
    return true;
  }, []);

  /**
   * Builds source → gain → analyser → output, once. Only attaches when the context is
   * actually running: createMediaElementSource reroutes the element permanently, so a
   * suspended context would mean silence. On any failure playback stays native.
   */
  const setupGraph = useCallback(async () => {
    const audio = audioRef.current;
    if (!audio || graphRef.current !== "idle") return;
    graphRef.current = "pending";

    try {
      const Ctor =
        window.AudioContext ??
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!Ctor) {
        graphRef.current = "failed";
        return;
      }

      const ctx = new Ctor();
      const resumed = await Promise.race([
        ctx.resume().then(() => true),
        new Promise<boolean>((resolve) => setTimeout(() => resolve(false), 1000)),
      ]);
      if (!resumed || ctx.state !== "running") {
        void ctx.close();
        graphRef.current = "idle"; // blocked for now; a later click can retry
        return;
      }

      const source = ctx.createMediaElementSource(audio);
      const gain = ctx.createGain();
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 1024;
      analyser.smoothingTimeConstant = 0.8;
      gain.gain.value = intentRef.current ? volumeRef.current : 0;

      source.connect(gain);
      gain.connect(analyser);
      analyser.connect(ctx.destination);

      // Browsers can suspend the context (tab switch, mobile interruption): wake it back up.
      ctx.onstatechange = () => {
        if (ctx.state !== "running" && intentRef.current) void ctx.resume().catch(noop);
      };

      ctxRef.current = ctx;
      gainRef.current = gain;
      analyserRef.current = analyser;
      graphRef.current = "ready";
      setGraphReady(true);
    } catch {
      graphRef.current = "failed";
    }
  }, []);

  const togglePlayback = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;
    clearFade();

    // Stop (also cancels a play that is still loading)
    if (intentRef.current) {
      intentRef.current = false;
      playAttemptRef.current += 1;
      setIsPlaying(false);
      setIsLoading(false);
      if (rampGain(0, FADE_OUT)) {
        fadeTimerRef.current = setTimeout(() => {
          fadeTimerRef.current = null;
          audio.pause();
        }, FADE_OUT * 1000 + 40);
      } else {
        audio.pause();
      }
      return;
    }

    // Start
    const attempt = ++playAttemptRef.current;
    intentRef.current = true;
    setHasError(false);
    setIsLoading(true);
    if (audio.error) audio.load(); // let a retry recover from a failed load

    const ctx = ctxRef.current;
    if (ctx && ctx.state !== "running") void ctx.resume().catch(noop);
    audio.volume = volumeRef.current;
    rampGain(volumeRef.current, FADE_IN);

    void audio.play().catch(() => {
      if (playAttemptRef.current !== attempt) return;
      intentRef.current = false;
      setIsPlaying(false);
      setIsLoading(false);
      setHasError(true);
    });
    void setupGraph(); // after play(), so the user gesture is already spent on playback
  }, [clearFade, rampGain, setupGraph]);

  const seekBy = useCallback((seconds: number) => {
    const audio = audioRef.current;
    if (!audio || audio.readyState === 0) return;
    const duration = Number.isFinite(audio.duration) ? audio.duration : Infinity;
    audio.currentTime = Math.max(0, Math.min(duration, audio.currentTime + seconds));
  }, []);

  const adjustVolume = useCallback(
    (delta: number): number => {
      const next = Math.max(0, Math.min(1, Math.round((volumeRef.current + delta) * 10) / 10));
      volumeRef.current = next;
      setVolume(next);
      const audio = audioRef.current;
      if (audio) {
        audio.volume = next;
      }
      if (intentRef.current) {
        rampGain(next, 0.08);
      }
      return next;
    },
    [rampGain],
  );

  const prewarm = useCallback(() => {
    const audio = audioRef.current;
    if (!audio || warmedRef.current) return;
    warmedRef.current = true;
    const saveData = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection
      ?.saveData;
    if (saveData) return;
    if (audio.preload !== "auto" && audio.paused && audio.readyState === 0) {
      audio.preload = "auto";
      audio.load();
    }
  }, []);

  // Analyser loop: runs only while music is playing and reactive
  useEffect(() => {
    const analyser = analyserRef.current;
    if (!reactive || !isPlaying || !analyser) return;

    const data = new Uint8Array(analyser.frequencyBinCount);
    const levels = levelsRef.current;
    const listeners = listenersRef.current;
    let last = performance.now();
    let raf = 0;

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      analyser.getByteFrequencyData(data);

      const attack = 1 - Math.exp(-dt / 0.03);
      const release = 1 - Math.exp(-dt / 0.14);
      let sum = 0;
      for (let b = 0; b < BAND_COUNT; b += 1) {
        const [lo, hi] = BANDS[b];
        let s = 0;
        for (let i = lo; i < hi; i += 1) s += data[i];
        const target = Math.min(1, Math.pow(s / ((hi - lo) * 255), 0.75) * BAND_GAIN[b]);
        const current = levels[b];
        levels[b] = current + (target - current) * (target > current ? attack : release);
        sum += levels[b];
      }
      levels[BAND_COUNT] = sum / BAND_COUNT;

      listeners.forEach((listener) => listener());
      raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      levels.fill(0);
    };
  }, [reactive, isPlaying]);

  // Wake the audio context if the tab comes back to a suspended one
  useEffect(() => {
    const onVisible = () => {
      const ctx = ctxRef.current;
      if (!document.hidden && ctx && ctx.state !== "running" && intentRef.current) {
        void ctx.resume().catch(noop);
      }
    };
    document.addEventListener("visibilitychange", onVisible);
    return () => document.removeEventListener("visibilitychange", onVisible);
  }, []);

  // OS-level media controls (media keys, lock screen, headset buttons)
  useEffect(() => {
    if (!("mediaSession" in navigator)) return;
    const session = navigator.mediaSession;
    session.metadata = new MediaMetadata(TRACK);
    session.setActionHandler("play", () => {
      if (!intentRef.current) togglePlayback();
    });
    session.setActionHandler("pause", () => {
      if (intentRef.current) togglePlayback();
    });
    session.setActionHandler("seekbackward", (details) => {
      seekBy(-(details?.seekOffset ?? 5));
    });
    session.setActionHandler("seekforward", (details) => {
      seekBy(details?.seekOffset ?? 5);
    });
    session.setActionHandler("seekto", (details) => {
      const audio = audioRef.current;
      if (typeof details?.seekTime === "number" && audio && audio.readyState > 0) {
        const duration = Number.isFinite(audio.duration) ? audio.duration : Infinity;
        audio.currentTime = Math.max(0, Math.min(duration, details.seekTime));
      }
    });
    return () => {
      session.setActionHandler("play", null);
      session.setActionHandler("pause", null);
      session.setActionHandler("seekbackward", null);
      session.setActionHandler("seekforward", null);
      session.setActionHandler("seekto", null);
    };
  }, [seekBy, togglePlayback]);

  useEffect(() => {
    if ("mediaSession" in navigator) {
      navigator.mediaSession.playbackState = isPlaying ? "playing" : "paused";
    }
  }, [isPlaying]);

  useEffect(() => {
    const root = document.documentElement;
    root.dataset.musicPlaying = String(isPlaying);
    return () => root.removeAttribute("data-music-playing");
  }, [isPlaying]);

  useEffect(() => () => clearFade(), [clearFade]);

  const value = useMemo(
    () => ({
      isPlaying,
      isLoading,
      hasError,
      volume,
      togglePlayback,
      seekBy,
      adjustVolume,
      reactive,
      levelsRef,
      subscribeLevels,
      prewarm,
    }),
    [
      adjustVolume,
      hasError,
      isLoading,
      isPlaying,
      prewarm,
      reactive,
      seekBy,
      subscribeLevels,
      togglePlayback,
      volume,
    ],
  );

  return (
    <MusicContext.Provider value={value}>
      {children}
      <audio
        ref={audioRef}
        src={SRC}
        preload="none"
        aria-hidden="true"
        tabIndex={-1}
        onPlay={(event) => {
          // Pick up playback started from outside our button (browser UI, etc.)
          if (!event.currentTarget.paused && !fadeTimerRef.current) intentRef.current = true;
          setIsLoading(true);
        }}
        onPlaying={() => {
          if (!intentRef.current) return;
          setIsPlaying(true);
          setIsLoading(false);
          setHasError(false);
        }}
        onPause={() => {
          intentRef.current = false;
          setIsPlaying(false);
          setIsLoading(false);
        }}
        onWaiting={() => {
          // Buffering is not "stopped": keep isPlaying so the cursor waveform doesn't flicker.
          if (intentRef.current) setIsLoading(true);
        }}
        onEnded={() => {
          intentRef.current = false;
          setIsPlaying(false);
          setIsLoading(false);
        }}
        onError={() => {
          playAttemptRef.current += 1;
          intentRef.current = false;
          setIsPlaying(false);
          setIsLoading(false);
          setHasError(true);
        }}
      />
    </MusicContext.Provider>
  );
}

export function useMusic() {
  const music = useContext(MusicContext);
  if (!music) {
    throw new Error("useMusic must be used within a MusicProvider.");
  }
  return music;
}


// Bar geometry in a 24x24 box: 5 bars, 2.4 wide, 2.2 gap, 18 tall, centered.
const BAR_X = [1.6, 6.2, 10.8, 15.4, 20];
const IDLE_SCALE = [0.3, 0.52, 0.78, 0.52, 0.3]; // paused shape
const BOUNCE_SECONDS = [0.9, 0.7, 1.1, 0.8, 1.0];
const BOUNCE_DELAY = [-0.2, -0.5, -0.1, -0.7, -0.35];

const WAVEFORM_CSS = `
@keyframes aw-bounce{0%{transform:scaleY(.22)}100%{transform:scaleY(1)}}
@keyframes aw-load{0%,100%{transform:scaleY(.3)}50%{transform:scaleY(.75)}}
@media (prefers-reduced-motion:reduce){
  .aw-bar{animation:none!important}
  .aw-bar[data-mode="playing"],.aw-bar[data-mode="loading"]{transform:scaleY(.6)!important}
}`;

export function AudioWaveform({
  isPlaying,
  size = 20,
  slash = true,
}: {
  isPlaying: boolean;
  size?: number;
  /** Draw the diagonal "off" line while paused. */
  slash?: boolean;
}) {
  const music = useContext(MusicContext);
  const subscribe = music?.subscribeLevels;
  const levelsRef = music?.levelsRef;
  const loading = !isPlaying && !!music?.isLoading;
  const live = !!music?.reactive && isPlaying;
  const mode: "live" | "playing" | "loading" | "idle" = isPlaying
    ? live
      ? "live"
      : "playing"
    : loading
      ? "loading"
      : "idle";

  const maskId = `aw-mask-${useId().replace(/:/g, "")}`;
  const bars = useRef<Array<SVGRectElement | null>>([]);

  // Audio-reactive heights, painted straight to the DOM (no React renders per frame)
  useEffect(() => {
    if (!live || !subscribe || !levelsRef) return;
    const current = bars.current;

    const paint = () => {
      const levels = levelsRef.current;
      for (let i = 0; i < BAND_COUNT; i += 1) {
        const bar = current[i];
        if (bar) bar.style.transform = `scaleY(${(0.16 + levels[i] * 0.84).toFixed(3)})`;
      }
    };

    paint();
    return subscribe(paint);
  }, [live, subscribe, levelsRef]);

  const showSlash = slash && mode === "idle";
  const slashTransition =
    "stroke-dashoffset .35s cubic-bezier(.22,1,.36,1), opacity .2s linear";

  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      aria-hidden="true"
      focusable="false"
      data-playing={isPlaying}
      className="block shrink-0 overflow-visible"
    >
      <style>{WAVEFORM_CSS}</style>

      <defs>
        {/* Cuts a clean gap through the bars along the slash */}
        <mask id={maskId} maskUnits="userSpaceOnUse" x="0" y="0" width="24" height="24">
          <rect width="24" height="24" fill="#fff" />
          <path
            d="M4.5 4.5 19.5 19.5"
            stroke="#000"
            strokeWidth="4.8"
            strokeLinecap="round"
            pathLength={1}
            strokeDasharray={1}
            strokeDashoffset={showSlash ? 0 : 1}
            style={{ opacity: showSlash ? 1 : 0, transition: slashTransition }}
          />
        </mask>
      </defs>

      <g
        mask={slash ? `url(#${maskId})` : undefined}
        style={{ opacity: mode === "idle" ? 0.55 : 1, transition: "opacity .3s linear" }}
      >
        {BAR_X.map((x, i) => (
          <rect
            key={x}
            ref={(el) => {
              bars.current[i] = el;
            }}
            className="aw-bar"
            data-mode={mode}
            x={x}
            y={3}
            width={2.4}
            height={18}
            rx={1.2}
            fill="currentColor"
            style={{
              transformBox: "fill-box",
              transformOrigin: "center",
              // idle: static pose. live: JS paints it. playing/loading: CSS animation owns it.
              ...(mode === "idle" ? { transform: `scaleY(${IDLE_SCALE[i]})` } : {}),
              animation:
                mode === "playing"
                  ? `aw-bounce ${BOUNCE_SECONDS[i]}s ease-in-out ${BOUNCE_DELAY[i]}s infinite alternate`
                  : mode === "loading"
                    ? `aw-load 1s ease-in-out ${(i * 0.12).toFixed(2)}s infinite`
                    : "none",
              transition: mode === "idle" ? "transform .35s cubic-bezier(.22,1,.36,1)" : "none",
            }}
          />
        ))}
      </g>

      {/* The visible slash, drawn corner to corner through the center */}
      <path
        d="M4.5 4.5 19.5 19.5"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        pathLength={1}
        strokeDasharray={1}
        strokeDashoffset={showSlash ? 0 : 1}
        style={{ opacity: showSlash ? 1 : 0, transition: slashTransition }}
      />
    </svg>
  );
}

export function MusicControl() {
  const { isPlaying, isLoading, hasError, togglePlayback, prewarm } = useMusic();
  const label = isPlaying
    ? "Pause music"
    : isLoading
      ? "Cancel music playback"
      : "Play music";

  return (
    <>
      <button
        type="button"
        className="inline-flex size-8 shrink-0 items-center justify-center rounded-full transition-colors hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
        aria-label={`${label} (M)`}
        aria-keyshortcuts="m"
        aria-pressed={isPlaying}
        aria-busy={isLoading}
        aria-describedby="music-playback-status"
        title={`${label} (M)`}
        onClick={togglePlayback}
        onPointerEnter={prewarm}
        onFocus={prewarm}
      >
        <AudioWaveform isPlaying={isPlaying} />
      </button>
      <span id="music-playback-status" className="sr-only" role="status" aria-live="polite">
        {hasError
          ? "Music could not be played. Please try again."
          : isLoading
            ? "Music is loading."
            : isPlaying
              ? "Music is playing."
              : "Music is paused."}
      </span>
    </>
  );
}