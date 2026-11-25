"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";

interface MusicContextValue {
  isPlaying: boolean;
  isLoading: boolean;
  hasError: boolean;
  togglePlayback: () => void;
}

const MusicContext = createContext<MusicContextValue | null>(null);

export function MusicProvider({ children }: { children: ReactNode }) {
  const audioRef = useRef<HTMLAudioElement>(null);
  const playAttemptRef = useRef(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [hasError, setHasError] = useState(false);

  const togglePlayback = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;

    if (!audio.paused) {
      playAttemptRef.current += 1;
      audio.pause();
      setIsPlaying(false);
      setIsLoading(false);
      return;
    }

    const attempt = ++playAttemptRef.current;
    setHasError(false);
    setIsLoading(true);
    void audio.play().catch(() => {
      if (playAttemptRef.current !== attempt) return;
      setIsPlaying(false);
      setIsLoading(false);
      setHasError(true);
    });
  }, []);

  const value = useMemo(
    () => ({ isPlaying, isLoading, hasError, togglePlayback }),
    [hasError, isLoading, isPlaying, togglePlayback],
  );

  useEffect(() => {
    const root = document.documentElement;
    root.dataset.musicPlaying = String(isPlaying);
    return () => root.removeAttribute("data-music-playing");
  }, [isPlaying]);

  return (
    <MusicContext.Provider value={value}>
      {children}
      <audio
        ref={audioRef}
        src="/song.mp3"
        preload="none"
        aria-hidden="true"
        tabIndex={-1}
        onPlay={() => setIsLoading(true)}
        onPlaying={() => {
          setIsPlaying(true);
          setIsLoading(false);
          setHasError(false);
        }}
        onPause={() => {
          setIsPlaying(false);
          setIsLoading(false);
        }}
        onWaiting={() => {
          setIsPlaying(false);
          setIsLoading(true);
        }}
        onEnded={() => {
          setIsPlaying(false);
          setIsLoading(false);
        }}
        onError={() => {
          playAttemptRef.current += 1;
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

export function AudioWaveform({ isPlaying }: { isPlaying: boolean }) {
  return (
    <span
      className="audio-waveform"
      data-playing={isPlaying}
      aria-hidden="true"
    >
      <span className="audio-waveform__bar" />
      <span className="audio-waveform__bar" />
      <span className="audio-waveform__bar" />
      <span className="audio-waveform__bar" />
      <span className="audio-waveform__bar" />
    </span>
  );
}

export function MusicControl() {
  const { isPlaying, isLoading, hasError, togglePlayback } = useMusic();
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
        aria-label={label}
        aria-pressed={isPlaying}
        aria-describedby="music-playback-status"
        onClick={togglePlayback}
      >
        <AudioWaveform isPlaying={isPlaying} />
      </button>
      <span
        id="music-playback-status"
        className="sr-only"
        role="status"
        aria-live="polite"
      >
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
