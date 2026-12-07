"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { useReducedMotionPreference } from "@/hooks/useMediaQuery";
import { useMusic } from "./MusicExperience";
import { CloseIcon } from "./icons/InterfaceIcons";

const EASE = [0.22, 1, 0.36, 1] as const;

const SECTION_TARGETS: Readonly<Record<string, { id: string; label: string }>> = {
  "1": { id: "about", label: "About" },
  "2": { id: "projects", label: "Projects" },
  "3": { id: "stack", label: "Tools" },
  "4": { id: "outside-work", label: "Outside work" },
  "5": { id: "contact", label: "Contact" },
};

const SHORTCUT_GROUPS: ReadonlyArray<{
  title: string;
  items: ReadonlyArray<{ keys: readonly string[]; description: string }>;
}> = [
  {
    title: "Audio",
    items: [
      { keys: ["M"], description: "Play / pause soundtrack" },
      { keys: ["Shift", "Left / Right"], description: "Seek backward / forward 5s" },
      { keys: ["Shift", "Up / Down"], description: "Volume up / down 10%" },
      { keys: ["Play / Pause"], description: "Hardware media key (with or without Fn)" },
    ],
  },
  {
    title: "Navigation",
    items: [
      { keys: ["H"], description: "Home page" },
      { keys: ["B"], description: "Blueprints" },
      { keys: ["A"], description: "Articles" },
      { keys: ["/"], description: "Focus article search" },
      { keys: ["T"], description: "Back to top" },
    ],
  },
  {
    title: "Home Sections",
    items: [
      { keys: ["1"], description: "01 · About me" },
      { keys: ["2"], description: "02 · Projects" },
      { keys: ["3"], description: "03 · Tools I use" },
      { keys: ["4"], description: "04 · Outside work" },
      { keys: ["5"], description: "05 · Contact" },
    ],
  },
  {
    title: "Dialog",
    items: [
      { keys: ["Shift", "?"], description: "Toggle shortcuts dialog" },
      { keys: ["Esc"], description: "Close dialog" },
    ],
  },
];

function isEditableTarget(target: EventTarget | null): boolean {
  if (!(target instanceof Element)) return false;
  return Boolean(
    target.closest(
      'input, textarea, select, [contenteditable="true"], [contenteditable=""], [role="textbox"]',
    ),
  );
}

/**
 * Hidden global keyboard controller + animated `Shift + ?` shortcuts modal.
 * Handles soundtrack playback/seek/volume, OS media keys, route jumps, and home section scrolling.
 */
export default function KeyboardControls() {
  const pathname = usePathname();
  const router = useRouter();
  const reduced = useReducedMotionPreference();
  const { isPlaying, togglePlayback, seekBy, adjustVolume } = useMusic();

  const [dialogOpen, setDialogOpen] = useState(false);
  const [hud, setHud] = useState<string | null>(null);

  const hudTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const lastFocusedRef = useRef<HTMLElement | null>(null);

  const flashHud = useCallback((text: string) => {
    setHud(text);
    if (hudTimerRef.current) clearTimeout(hudTimerRef.current);
    hudTimerRef.current = setTimeout(() => {
      hudTimerRef.current = null;
      setHud(null);
    }, 1600);
  }, []);

  const closeDialog = useCallback(() => {
    setDialogOpen(false);
    const prev = lastFocusedRef.current;
    lastFocusedRef.current = null;
    if (prev && prev.isConnected) {
      requestAnimationFrame(() => prev.focus());
    }
  }, []);

  const openDialog = useCallback(() => {
    if (document.activeElement instanceof HTMLElement) {
      lastFocusedRef.current = document.activeElement;
    }
    setDialogOpen(true);
    requestAnimationFrame(() => closeButtonRef.current?.focus());
  }, []);

  useEffect(() => {
    return () => {
      if (hudTimerRef.current) clearTimeout(hudTimerRef.current);
    };
  }, []);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.isComposing) return;

      // Always allow Escape to close the shortcuts modal
      if (dialogOpen) {
        if (event.key === "Escape" || event.key === "?") {
          event.preventDefault();
          closeDialog();
        }
        return;
      }

      // Never intercept browser/OS shortcuts with Ctrl, Cmd, or Alt
      if (event.ctrlKey || event.metaKey || event.altKey) return;

      // Never hijack typing inside inputs, search bars, or comment boxes
      if (isEditableTarget(event.target)) return;

      // Stay dormant while the homepage intro veil locks the UI
      if (document.querySelector("header[inert]") !== null) return;

      // Hardware media keys emitted directly as DOM KeyboardEvents
      if (event.key === "MediaPlayPause") {
        if (event.repeat) return;
        event.preventDefault();
        const nextPlaying = !isPlaying;
        togglePlayback();
        flashHud(nextPlaying ? "Soundtrack · Playing" : "Soundtrack · Paused");
        return;
      }

      if (event.key === "MediaPlay") {
        if (event.repeat || isPlaying) return;
        event.preventDefault();
        togglePlayback();
        flashHud("Soundtrack · Playing");
        return;
      }

      if (event.key === "MediaPause" || event.key === "MediaStop") {
        if (event.repeat || !isPlaying) return;
        event.preventDefault();
        togglePlayback();
        flashHud("Soundtrack · Paused");
        return;
      }

      // Toggle Keyboard Shortcuts dialog (`Shift + ?` or `?`)
      if (event.key === "?") {
        event.preventDefault();
        openDialog();
        return;
      }

      // Music controls
      const lower = event.key.toLowerCase();
      if (lower === "m" && !event.shiftKey) {
        if (event.repeat) return;
        event.preventDefault();
        const nextPlaying = !isPlaying;
        togglePlayback();
        flashHud(nextPlaying ? "Soundtrack · Playing" : "Soundtrack · Paused");
        return;
      }

      if (event.shiftKey && event.key === "ArrowRight") {
        event.preventDefault();
        seekBy(5);
        flashHud("Soundtrack · +5s");
        return;
      }

      if (event.shiftKey && event.key === "ArrowLeft") {
        event.preventDefault();
        seekBy(-5);
        flashHud("Soundtrack · -5s");
        return;
      }

      if (event.shiftKey && event.key === "ArrowUp") {
        event.preventDefault();
        const nextVol = adjustVolume(0.1);
        flashHud(`Volume · ${Math.round(nextVol * 100)}%`);
        return;
      }

      if (event.shiftKey && event.key === "ArrowDown") {
        event.preventDefault();
        const nextVol = adjustVolume(-0.1);
        flashHud(`Volume · ${Math.round(nextVol * 100)}%`);
        return;
      }

      // Skip remaining shortcuts if Shift was held for unrecognized combinations
      if (event.shiftKey) return;

      // Focus article search bar when on /articles (or jump to /articles)
      if (event.key === "/") {
        const searchEl = document.querySelector<HTMLInputElement>(
          'input[data-article-search="true"]',
        );
        if (searchEl) {
          event.preventDefault();
          searchEl.focus();
          return;
        }
      }

      // Route jumps
      if (lower === "h") {
        event.preventDefault();
        if (pathname === "/") {
          window.scrollTo({ top: 0, behavior: reduced ? "auto" : "smooth" });
        } else {
          router.push("/");
        }
        return;
      }

      if (lower === "b") {
        event.preventDefault();
        if (pathname !== "/blueprints") router.push("/blueprints");
        return;
      }

      if (lower === "a") {
        event.preventDefault();
        if (pathname !== "/articles") router.push("/articles");
        return;
      }

      if (lower === "t") {
        event.preventDefault();
        window.scrollTo({ top: 0, behavior: reduced ? "auto" : "smooth" });
        flashHud("Top of page");
        return;
      }

      // Section jumps (1–5)
      const section = SECTION_TARGETS[event.key];
      if (section) {
        event.preventDefault();
        if (pathname === "/") {
          const el = document.getElementById(section.id);
          if (el) {
            el.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" });
            flashHud(`Section · ${section.label}`);
          }
        } else {
          router.push(`/#${section.id}`);
        }
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [
    adjustVolume,
    closeDialog,
    dialogOpen,
    flashHud,
    isPlaying,
    openDialog,
    pathname,
    reduced,
    router,
    seekBy,
    togglePlayback,
  ]);

  return (
    <>
      {/* Subtle transient HUD for audio / jump keyboard feedback */}
      <AnimatePresence>
        {hud && (
          <motion.div
            key={hud}
            role="status"
            aria-live="polite"
            initial={reduced ? { opacity: 1 } : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduced ? { opacity: 0 } : { opacity: 0, y: 6 }}
            transition={{ duration: reduced ? 0 : 0.16, ease: EASE }}
            className="pointer-events-none fixed bottom-5 right-5 z-50 border border-white/25 bg-[#0a0a0a]/95 px-3 py-1.5 text-[.7rem] uppercase tracking-[.14em] text-white backdrop-blur-md"
          >
            {hud}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Hidden Keyboard Shortcuts Dialog (`Shift + ?`) */}
      <AnimatePresence>
        {dialogOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reduced ? 0 : 0.18, ease: EASE }}
            onClick={closeDialog}
            className="fixed inset-0 z-[100] flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
          >
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-labelledby="shortcuts-dialog-title"
              initial={
                reduced
                  ? { opacity: 1 }
                  : { opacity: 0, y: 12, scale: 0.97, filter: "blur(4px)" }
              }
              animate={{ opacity: 1, y: 0, scale: 1, filter: "blur(0px)" }}
              exit={
                reduced
                  ? { opacity: 0 }
                  : { opacity: 0, y: 8, scale: 0.98, filter: "blur(3px)" }
              }
              transition={{ duration: reduced ? 0 : 0.22, ease: EASE }}
              onClick={(e) => e.stopPropagation()}
              className="relative max-h-[85svh] w-full max-w-2xl overflow-y-auto border border-white/25 bg-[#080808]/95 p-5 shadow-[0_24px_64px_rgba(0,0,0,.95)] backdrop-blur-xl sm:p-7"
            >
              {/* Corner accents */}
              {[
                "left-2.5 top-2.5 border-l border-t",
                "right-2.5 top-2.5 border-r border-t",
                "left-2.5 bottom-2.5 border-b border-l",
                "right-2.5 bottom-2.5 border-b border-r",
              ].map((c) => (
                <span
                  key={c}
                  aria-hidden="true"
                  className={`pointer-events-none absolute size-2.5 border-white/45 ${c}`}
                />
              ))}

              <div className="flex items-start justify-between gap-4 border-b border-white/16 pb-4">
                <div>
                  <p className="m-0 text-[.68rem] uppercase tracking-[.16em] text-[#8a8a8a]">
                    Hidden Controls
                  </p>
                  <h2
                    id="shortcuts-dialog-title"
                    className="m-0 mt-1 text-lg font-semibold tracking-[-.03em] text-white sm:text-xl"
                  >
                    Keyboard Shortcuts
                  </h2>
                </div>

                <button
                  ref={closeButtonRef}
                  type="button"
                  onClick={closeDialog}
                  aria-label="Close keyboard shortcuts dialog"
                  className="inline-flex min-h-9 cursor-pointer items-center gap-1.5 border border-white/20 bg-black px-3 text-[.7rem] uppercase tracking-[.14em] text-[#aaa] transition-colors hover:border-white hover:text-white focus-visible:outline-2 focus-visible:outline-white focus-visible:outline-offset-2"
                >
                  <span>Esc</span>
                  <CloseIcon />
                </button>
              </div>

              <div className="mt-5 grid gap-6 sm:grid-cols-2">
                {SHORTCUT_GROUPS.map((group) => (
                  <section key={group.title} aria-label={group.title}>
                    <h3 className="m-0 mb-2.5 border-b border-white/12 pb-1.5 text-[.68rem] uppercase tracking-[.16em] text-[#8a8a8a]">
                      {group.title}
                    </h3>
                    <ul className="m-0 list-none space-y-2.5 p-0">
                      {group.items.map((item) => (
                        <li
                          key={item.description}
                          className="flex items-center justify-between gap-3 text-xs text-[#d4d4d4]"
                        >
                          <span>{item.description}</span>
                          <span className="flex shrink-0 items-center gap-1">
                            {item.keys.map((k, idx) => (
                              <span key={k} className="inline-flex items-center gap-1">
                                {idx > 0 && (
                                  <span className="text-[#666]" aria-hidden="true">
                                    +
                                  </span>
                                )}
                                <kbd className="border border-white/20 bg-black px-1.5 py-0.5 font-mono text-[.68rem] text-white">
                                  {k}
                                </kbd>
                              </span>
                            ))}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </section>
                ))}
              </div>

              <p className="m-0 mt-6 border-t border-white/12 pt-3 text-[.72rem] leading-[1.5] text-[#8a8a8a]">
                Hardware Play/Pause keys (with or without <kbd className="border border-white/20 bg-black px-1 py-0.5 font-mono text-[.65rem] text-[#ccc]">Fn</kbd>) work via OS Media Session once playback has been started in this tab.
              </p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
