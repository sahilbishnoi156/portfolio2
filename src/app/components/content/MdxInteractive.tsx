"use client";

import {
  Children,
  createContext,
  isValidElement,
  useContext,
  useEffect,
  useId,
  useRef,
  useState,
  type ComponentPropsWithoutRef,
  type ReactElement,
  type ReactNode,
} from "react";
import { useReducedMotionPreference } from "@/hooks/useMediaQuery";
import { CheckIcon } from "../icons/InterfaceIcons";

const InsideCodeTabsContext = createContext(false);
const InsideVideoGalleryContext = createContext(false);

export function VideoGalleryProvider({ children }: { children: ReactNode }) {
  return (
    <InsideVideoGalleryContext.Provider value={true}>
      {children}
    </InsideVideoGalleryContext.Provider>
  );
}

export interface MdxVideoClientProps {
  src: string;
  poster?: string;
  title?: string;
  caption?: string;
  aspect?: string;
  fit?: "cover" | "contain";
  maxWidth?: string;
  autoplay?: boolean;
  loop?: boolean;
  muted?: boolean;
  controls?: boolean;
  mimeType: string;
}

function CopyButton({ getTarget }: { getTarget: () => HTMLElement | null }) {
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const handleCopy = async () => {
    const target = getTarget();
    const codeText =
      target?.querySelector("code")?.textContent ??
      target?.textContent ??
      target?.innerText ??
      "";
    if (!codeText) return;
    try {
      await navigator.clipboard.writeText(codeText.replace(/\n$/, ""));
      setCopied(true);
      if (timerRef.current) clearTimeout(timerRef.current);
      timerRef.current = setTimeout(() => {
        timerRef.current = null;
        setCopied(false);
      }, 1800);
    } catch {
      // Clipboard API unavailable (e.g., restricted context)
    }
  };

  return (
    <button
      type="button"
      onClick={handleCopy}
      aria-label={copied ? "Code copied to clipboard" : "Copy code to clipboard"}
      className="shrink-0 cursor-pointer border border-white/20 bg-black px-2.5 py-0.5 text-xs font-semibold uppercase tracking-[.06em] text-[#ccc] transition-colors hover:border-white hover:text-white focus-visible:outline-2 focus-visible:outline-white focus-visible:outline-offset-2"
    >
      <span aria-live="polite">
        {copied ? (
          <>
            Copied <CheckIcon />
          </>
        ) : (
          "Copy"
        )}
      </span>
    </button>
  );
}

export function MdxVideoClient({
  src,
  poster,
  title,
  caption,
  aspect = "16 / 9",
  fit = "cover",
  maxWidth,
  autoplay = false,
  loop = true,
  muted = true,
  controls = false,
  mimeType,
}: MdxVideoClientProps) {
  const reduced = useReducedMotionPreference();
  const insideGallery = useContext(InsideVideoGalleryContext);
  const containerRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [inView, setInView] = useState(false);
  const [playing, setPlaying] = useState(false);

  const shouldAutoplay = autoplay && !reduced;

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      { rootMargin: "160px 0px", threshold: 0.15 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const video = videoRef.current;
    if (!video || !shouldAutoplay) return;
    if (inView) {
      void video.play().catch(() => {});
    } else {
      video.pause();
    }
  }, [inView, shouldAutoplay]);

  const togglePlay = () => {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused || video.ended) {
      void video.play().catch(() => {});
    } else {
      video.pause();
    }
  };

  return (
    <figure className={insideGallery ? "m-0" : "my-6 sm:my-8"}>
      {title && (
        <p className="m-0 mb-3 border-b border-white/12 pb-2 text-xs font-semibold uppercase tracking-[.06em] text-[#ccc]">
          {title}
        </p>
      )}
      <div
        ref={containerRef}
        className={`group relative w-full overflow-hidden border border-white/16 bg-[#080808] ${maxWidth ? "mx-auto" : ""}`}
        style={{ aspectRatio: aspect, ...(maxWidth ? { maxWidth } : {}) }}
      >
        <video
          ref={videoRef}
          poster={poster}
          playsInline
          muted={shouldAutoplay ? true : muted}
          loop={loop}
          controls={controls}
          preload={shouldAutoplay ? "metadata" : "none"}
          onPlay={() => setPlaying(true)}
          onPause={() => setPlaying(false)}
          onEnded={() => setPlaying(false)}
          className={`h-full w-full ${fit === "contain" ? "object-contain" : "object-cover"}`}
        >
          <source src={src} type={mimeType} />
          Your browser does not support HTML5 video.
        </video>

        {!controls && (
          <>
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-black/50 opacity-0 transition-opacity duration-200 group-hover:opacity-100 group-focus-within:opacity-100"
            />
            <button
              type="button"
              onClick={togglePlay}
              aria-label={playing ? "Pause video" : "Play video"}
              aria-pressed={playing}
              className={`absolute inset-0 flex cursor-pointer items-center justify-center bg-transparent transition-opacity duration-200 focus-visible:opacity-100 focus-visible:outline-2 focus-visible:outline-white focus-visible:-outline-offset-2 ${
                playing
                  ? "opacity-0 group-hover:opacity-100"
                  : "opacity-100"
              }`}
            >
              <span className="flex h-12 w-12 items-center justify-center border border-white/35 bg-black/80 text-white transition-all duration-200 group-hover:scale-105 group-hover:border-white group-hover:bg-white group-hover:text-black sm:h-14 sm:w-14">
                {playing ? (
                  <svg
                    width="16"
                    height="16"
                    viewBox="0 0 16 16"
                    fill="currentColor"
                    aria-hidden="true"
                  >
                    <rect x="3" y="2.5" width="3.5" height="11" />
                    <rect x="9.5" y="2.5" width="3.5" height="11" />
                  </svg>
                ) : (
                  <svg
                    width="16"
                    height="16"
                    viewBox="0 0 16 16"
                    fill="currentColor"
                    aria-hidden="true"
                    className="translate-x-[1px]"
                  >
                    <polygon points="4,2.5 13.5,8 4,13.5" />
                  </svg>
                )}
              </span>
            </button>
          </>
        )}
      </div>
      {caption && (
        <figcaption className="mt-2 text-[.72rem] tracking-[.06em] text-[#8a8a8a]">
          {caption}
        </figcaption>
      )}
    </figure>
  );
}

export function MdxCodeBlock({
  lang,
  className = "",
  children,
  ...props
}: ComponentPropsWithoutRef<"pre"> & { lang?: string }) {
  const insideTabs = useContext(InsideCodeTabsContext);
  const preRef = useRef<HTMLPreElement>(null);

  const preElement = (
    <pre
      ref={preRef}
      {...props}
      className={`m-0 overflow-x-auto p-3 font-mono text-[.8rem] leading-[1.6] sm:p-4 sm:text-[.86rem] sm:leading-[1.65] ${className}`}
    >
      {children}
    </pre>
  );

  if (insideTabs) {
    return preElement;
  }

  return (
    <div className="my-5 overflow-hidden border border-white/16 bg-[#0a0a0a] sm:my-7">
      <div className="flex items-center justify-between gap-3 border-b border-white/16 bg-[#111] px-3 py-1.5 text-xs font-semibold uppercase tracking-[.06em] text-[#999] sm:px-4 sm:py-2">
        <span>{lang || "code"}</span>
        <CopyButton getTarget={() => preRef.current} />
      </div>
      {preElement}
    </div>
  );
}

export function TabItem({
  label,
  lang,
  children,
}: {
  label: string;
  lang?: string;
  children: ReactNode;
}) {
  return (
    <div data-tab-label={label} data-tab-lang={lang}>
      {children}
    </div>
  );
}

export function CodeTabs({
  lang = "bash",
  children,
}: {
  lang?: string;
  children: ReactNode;
}) {
  const baseId = useId();
  const panelRef = useRef<HTMLDivElement>(null);
  const tabs = Children.toArray(children).filter(
    (
      child,
    ): child is ReactElement<{ label: string; lang?: string; children: ReactNode }> =>
      isValidElement(child) &&
      typeof (child.props as { label?: unknown }).label === "string",
  );
  const [activeIdx, setActiveIdx] = useState(0);

  if (tabs.length === 0) return null;
  const currentIdx = Math.min(activeIdx, tabs.length - 1);
  const current = tabs[currentIdx];
  const activeLang = current.props.lang ?? lang;

  return (
    <div className="my-5 overflow-hidden border border-white/16 bg-[#0a0a0a] sm:my-7">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/16 bg-[#111] px-3 py-1.5 text-xs font-semibold uppercase tracking-[.06em] text-[#999] sm:px-4 sm:py-2">
        <div className="flex flex-wrap items-center gap-2 sm:gap-2.5">
          <span>{activeLang}</span>
          <span aria-hidden="true" className="text-white/20">
            /
          </span>
          <div
            role="tablist"
            aria-label="Code options"
            className="flex flex-wrap items-center gap-1"
          >
            {tabs.map((tab, idx) => {
              const active = idx === currentIdx;
              return (
                <button
                  key={tab.props.label}
                  id={`${baseId}-tab-${idx}`}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  aria-controls={`${baseId}-panel-${idx}`}
                  onClick={() => setActiveIdx(idx)}
                  className={`cursor-pointer border px-2 py-0.5 text-xs font-semibold uppercase tracking-[.06em] transition-colors focus-visible:outline-2 focus-visible:outline-white focus-visible:outline-offset-2 ${
                    active
                      ? "border-white bg-white font-semibold text-black"
                      : "border-white/16 bg-transparent text-[#aaa] hover:border-white/35 hover:text-white"
                  }`}
                >
                  {tab.props.label}
                </button>
              );
            })}
          </div>
        </div>
        <CopyButton getTarget={() => panelRef.current?.querySelector("pre") ?? panelRef.current} />
      </div>

      <InsideCodeTabsContext.Provider value={true}>
        <div
          ref={panelRef}
          id={`${baseId}-panel-${currentIdx}`}
          role="tabpanel"
          aria-labelledby={`${baseId}-tab-${currentIdx}`}
          className="[&>*:first-child]:mt-0 [&>*:last-child]:mb-0 [&_[data-rehype-pretty-code-figure]]:m-0"
        >
          {current.props.children}
        </div>
      </InsideCodeTabsContext.Provider>
    </div>
  );
}
