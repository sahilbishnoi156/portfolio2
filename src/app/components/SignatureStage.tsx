"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import {
  SIGNATURE_VIEWBOX_HEIGHT,
  SIGNATURE_VIEWBOX_WIDTH,
  computeIntroRect,
  computeSignatureTransform,
  interpolateRect,
  type AnchorRect,
} from "@/lib/signatureMath";
import {
  HERO_L_RETAINED_CURVE_LENGTH,
  I_DOT_PATH,
  INTRO_L_TAIL_PATH,
  MAIN_WORD_PATH,
  POONIA_I_DOT_PATH,
  POONIA_WORD_PATH,
  SIGNATURE_INTRO_SESSION_KEY,
} from "./signaturePaths";

export type SignaturePhase = "drawing" | "holding" | "transitioning" | "header";

interface SignatureStageProps {
  skipIntro: boolean;
  replayTrigger: number;
  heroReady?: boolean;
  headerActionLabel?: string;
  onIntroComplete: () => void;
  onScrollToTop: () => void;
  onPhaseChange?: (phase: SignaturePhase) => void;
}

function readPlayedSessionFlag(): boolean {
  try {
    return sessionStorage.getItem(SIGNATURE_INTRO_SESSION_KEY) === "true";
  } catch {
    return false;
  }
}

function writePlayedSessionFlag(): void {
  try {
    sessionStorage.setItem(SIGNATURE_INTRO_SESSION_KEY, "true");
  } catch {
    // Ignore storage failures in privacy-restricted or sandboxed modes.
  }
}

/**
 * Single continuous signature element that:
 * Draws "sahil" on the intro stage, waits gracefully if critical hero assets are still loading,
 * glides into the navbar anchor, and writes "Poonia".
 * Never duplicates or swaps the SVG DOM node.
 */
export function SignatureStage({
  skipIntro,
  replayTrigger,
  heroReady = true,
  headerActionLabel = "Sahil Poonia — Return to top",
  onIntroComplete,
  onScrollToTop,
  onPhaseChange,
}: SignatureStageProps) {
  const wrapperRef = useRef<HTMLDivElement | null>(null);
  const veilRef = useRef<HTMLDivElement | null>(null);
  const mainStrokeRef = useRef<SVGPathElement | null>(null);
  const bristleStrokeRef = useRef<SVGPathElement | null>(null);
  const dotStrokeRef = useRef<SVGPathElement | null>(null);
  const introTailStrokeRef = useRef<SVGPathElement | null>(null);
  const introTailBristleRef = useRef<SVGPathElement | null>(null);
  const pooniaGroupRef = useRef<SVGGElement | null>(null);
  const pooniaStrokeRef = useRef<SVGPathElement | null>(null);
  const pooniaBristleRef = useRef<SVGPathElement | null>(null);
  const pooniaDotRef = useRef<SVGPathElement | null>(null);

  const introDoneRef = useRef<boolean>(false);
  const phaseRef = useRef<SignaturePhase>("drawing");
  const waitingForHeroRef = useRef<boolean>(false);
  const resumeGlideRef = useRef<(() => void) | null>(null);

  const onIntroCompleteRef = useRef(onIntroComplete);
  const onPhaseChangeRef = useRef(onPhaseChange);
  const onScrollToTopRef = useRef(onScrollToTop);
  const heroReadyRef = useRef(heroReady);

  const [isHeaderInteractive, setIsHeaderInteractive] = useState(false);

  useEffect(() => {
    onIntroCompleteRef.current = onIntroComplete;
    onPhaseChangeRef.current = onPhaseChange;
    onScrollToTopRef.current = onScrollToTop;
  }, [onIntroComplete, onPhaseChange, onScrollToTop]);

  useEffect(() => {
    heroReadyRef.current = heroReady;
    if (heroReady && waitingForHeroRef.current) {
      resumeGlideRef.current?.();
    }
  }, [heroReady]);

  useEffect(() => {
    const wrapper = wrapperRef.current;
    const veil = veilRef.current;
    const mainPath = mainStrokeRef.current;
    const bristlePath = bristleStrokeRef.current;
    const dotPath = dotStrokeRef.current;
    const introTailPath = introTailStrokeRef.current;
    const introTailBristlePath = introTailBristleRef.current;
    const pooniaGroup = pooniaGroupRef.current;
    const pooniaPath = pooniaStrokeRef.current;
    const pooniaBristlePath = pooniaBristleRef.current;
    const pooniaDotPath = pooniaDotRef.current;

    const previousHtmlOverflow = document.documentElement.style.overflow;
    const previousBodyOverflow = document.body.style.overflow;
    let scrollLocked = false;
    let signatureLoopTl: gsap.core.Timeline | null = null;
    let holdPulseTween: gsap.core.Tween | null = null;
    let signatureReady = false;

    if (
      !wrapper ||
      !veil ||
      !mainPath ||
      !bristlePath ||
      !dotPath ||
      !introTailPath ||
      !introTailBristlePath ||
      !pooniaGroup ||
      !pooniaPath ||
      !pooniaBristlePath ||
      !pooniaDotPath
    ) {
      return;
    }

    const setPhase = (next: SignaturePhase) => {
      if (phaseRef.current === next) return;
      phaseRef.current = next;
      document.body.dataset.signaturePhase = next;
      onPhaseChangeRef.current?.(next);
      if (next === "header") {
        setIsHeaderInteractive(true);
      }
    };

    const getAnchorRect = (id: string, fallback: AnchorRect): AnchorRect => {
      const el = document.getElementById(id);
      if (!el) return fallback;
      const r = el.getBoundingClientRect();
      if (r.width < 8 || r.height < 8) return fallback;
      return { left: r.left, top: r.top, width: r.width, height: r.height };
    };

    const applyRectTransform = (rect: AnchorRect) => {
      const { x, y, scale } = computeSignatureTransform(
        SIGNATURE_VIEWBOX_WIDTH,
        rect,
      );
      wrapper.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0) scale(${scale.toFixed(5)})`;
    };

    const getHeaderFallback = (): AnchorRect => ({
      left: Math.max(20, window.innerWidth * 0.04),
      top: 7,
      width: 156,
      height: 50,
    });

    const stopHoldPulse = () => {
      if (holdPulseTween) {
        holdPulseTween.kill();
        holdPulseTween = null;
      }
      gsap.set(wrapper, { opacity: 1 });
    };

    const startSignatureLoop = () => {
      if (signatureLoopTl || !signatureReady || reducedMotion) return;

      signatureLoopTl = gsap
        .timeline({ delay: 3, repeat: -1, repeatDelay: 3 })
        .addLabel("erase")
        .to(
          [mainPath, bristlePath],
          {
            strokeDashoffset: mainLength + 2,
            duration: 0.8,
            ease: "power2.in",
          },
          "erase",
        )
        .to(
          dotPath,
          { strokeDashoffset: dotLength + 2, duration: 0.42, ease: "power2.in" },
          "erase",
        )
        .to(
          introTailPath,
          {
            strokeDashoffset: introTailLength + 2,
            duration: 0.42,
            ease: "power2.in",
          },
          "erase",
        )
        .to(
          introTailBristlePath,
          {
            strokeDashoffset: introTailBristleLength + 2,
            duration: 0.42,
            ease: "power2.in",
          },
          "erase",
        )
        .to(
          pooniaPath,
          {
            strokeDashoffset: pooniaLength + 2,
            duration: 0.8,
            ease: "power2.in",
          },
          "erase",
        )
        .to(
          pooniaBristlePath,
          {
            strokeDashoffset: pooniaBristleLength + 2,
            duration: 0.8,
            ease: "power2.in",
          },
          "erase",
        )
        .to(
          pooniaDotPath,
          {
            strokeDashoffset: pooniaDotLength + 2,
            duration: 0.8,
            ease: "power2.in",
          },
          "erase",
        )
        .addLabel("write", "erase+=0.82")
        .to(
          mainPath,
          { strokeDashoffset: 0, duration: 2.1, ease: "power1.inOut" },
          "write",
        )
        .to(
          bristlePath,
          { strokeDashoffset: 0, duration: 2.1, ease: "power1.inOut" },
          "write+=0.23",
        )
        .to(
          introTailPath,
          {
            strokeDashoffset: Math.max(
              0,
              introTailLength - HERO_L_RETAINED_CURVE_LENGTH,
            ),
            duration: 0.38,
            ease: "power1.inOut",
          },
          "write+=2.25",
        )
        .to(
          introTailBristlePath,
          {
            strokeDashoffset: Math.max(
              0,
              introTailBristleLength - HERO_L_RETAINED_CURVE_LENGTH,
            ),
            duration: 0.38,
            ease: "power1.inOut",
          },
          "write+=2.25",
        )
        .to(
          dotPath,
          { strokeDashoffset: 0, duration: 0.16, ease: "power2.out" },
          "write+=2.65",
        )
        .to(
          pooniaPath,
          { strokeDashoffset: 0, duration: 1.8, ease: "power1.inOut" },
          "write+=2.9",
        )
        .to(
          pooniaBristlePath,
          { strokeDashoffset: 0, duration: 1.8, ease: "power1.inOut" },
          "write+=3.13",
        )
        .to(
          pooniaDotPath,
          { strokeDashoffset: 0, duration: 0.16, ease: "power2.out" },
          "write+=4.78",
        );
    };

    const syncHeaderPosition = () => {
      if (!introDoneRef.current) return;
      const headerRect = getAnchorRect(
        "signature-header-anchor",
        getHeaderFallback(),
      );
      applyRectTransform(headerRect);
      setPhase("header");
      wrapper.style.willChange = "auto";
      startSignatureLoop();
    };

    const mainLength = mainPath.getTotalLength();
    const bristleLength = bristlePath.getTotalLength();
    const dotLength = dotPath.getTotalLength();
    const introTailLength = introTailPath.getTotalLength();
    const introTailBristleLength = introTailBristlePath.getTotalLength();
    const pooniaLength = pooniaPath.getTotalLength();
    const pooniaBristleLength = pooniaBristlePath.getTotalLength();
    const pooniaDotLength = pooniaDotPath.getTotalLength();

    const reducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

    let tl: gsap.core.Timeline | null = null;
    let tailTl: gsap.core.Timeline | null = null;
    let pooniaTl: gsap.core.Timeline | null = null;

    const unlockScroll = () => {
      if (!scrollLocked) return;
      document.documentElement.style.overflow = previousHtmlOverflow;
      document.body.style.overflow = previousBodyOverflow;
      scrollLocked = false;
    };

    const setCompleteSignature = () => {
      gsap.set(mainPath, {
        opacity: 1,
        strokeDasharray: mainLength + 2,
        strokeDashoffset: 0,
      });
      gsap.set(bristlePath, {
        opacity: 1,
        strokeDasharray: bristleLength + 2,
        strokeDashoffset: 0,
      });
      gsap.set(dotPath, {
        opacity: 1,
        strokeDasharray: dotLength + 2,
        strokeDashoffset: 0,
      });
      gsap.set([introTailPath, introTailBristlePath], { opacity: 1 });
      gsap.set(introTailPath, {
        strokeDasharray: introTailLength + 2,
        strokeDashoffset: Math.max(
          0,
          introTailLength - HERO_L_RETAINED_CURVE_LENGTH,
        ),
      });
      gsap.set(introTailBristlePath, {
        strokeDasharray: introTailBristleLength + 2,
        strokeDashoffset: Math.max(
          0,
          introTailBristleLength - HERO_L_RETAINED_CURVE_LENGTH,
        ),
      });
      gsap.set(pooniaPath, {
        opacity: 1,
        strokeDasharray: pooniaLength + 2,
        strokeDashoffset: 0,
      });
      gsap.set(pooniaBristlePath, {
        opacity: 1,
        strokeDasharray: pooniaBristleLength + 2,
        strokeDashoffset: 0,
      });
      gsap.set(pooniaDotPath, {
        opacity: 1,
        strokeDasharray: pooniaDotLength + 2,
        strokeDashoffset: 0,
      });
      gsap.set(pooniaGroup, { opacity: 1 });
    };

    if (!skipIntro) {
      window.scrollTo({ top: 0, behavior: "instant" });
    }
    const introAlreadyPlayed = readPlayedSessionFlag();

    if (skipIntro || reducedMotion || introAlreadyPlayed) {
      if (!skipIntro) writePlayedSessionFlag();
      introDoneRef.current = true;
      signatureReady = true;
      setCompleteSignature();
      veil.style.opacity = "0";
      veil.style.pointerEvents = "none";
      veil.style.visibility = "hidden";
      setPhase("header");
      onIntroCompleteRef.current();
      requestAnimationFrame(syncHeaderPosition);
    } else {
      introDoneRef.current = false;
      waitingForHeroRef.current = false;
      document.documentElement.style.overflow = "hidden";
      document.body.style.overflow = "hidden";
      scrollLocked = true;
      document.body.dataset.signaturePhase = "drawing";
      phaseRef.current = "drawing";
      onPhaseChangeRef.current?.("drawing");
      wrapper.style.willChange = "transform";

      // Reset strokes completely hidden (opacity: 0 prevents round-linecap phantom dots before draw starts)
      gsap.set(mainPath, {
        opacity: 0,
        strokeDasharray: mainLength + 2,
        strokeDashoffset: mainLength + 2,
      });
      gsap.set(bristlePath, {
        opacity: 0,
        strokeDasharray: bristleLength + 2,
        strokeDashoffset: bristleLength + 2,
      });
      gsap.set(dotPath, {
        opacity: 0,
        strokeDasharray: dotLength + 2,
        strokeDashoffset: dotLength + 2,
      });
      gsap.set([introTailPath, introTailBristlePath], { opacity: 0 });
      gsap.set(introTailPath, {
        strokeDasharray: introTailLength + 2,
        strokeDashoffset: introTailLength + 2,
      });
      gsap.set(introTailBristlePath, {
        strokeDasharray: introTailBristleLength + 2,
        strokeDashoffset: introTailBristleLength + 2,
      });
      gsap.set([pooniaPath, pooniaBristlePath, pooniaDotPath], { opacity: 0 });
      gsap.set(pooniaPath, {
        strokeDasharray: pooniaLength + 2,
        strokeDashoffset: pooniaLength + 2,
      });
      gsap.set(pooniaBristlePath, {
        strokeDasharray: pooniaBristleLength + 2,
        strokeDashoffset: pooniaBristleLength + 2,
      });
      gsap.set(pooniaDotPath, {
        strokeDasharray: pooniaDotLength + 2,
        strokeDashoffset: pooniaDotLength + 2,
      });
      gsap.set(pooniaGroup, { opacity: 1 });
      gsap.set(veil, {
        opacity: 1,
        visibility: "visible",
        pointerEvents: "auto",
      });

      const introRect = computeIntroRect(window.innerWidth, window.innerHeight);
      applyRectTransform(introRect);

      const proxy = { t: 0 };

      tl = gsap.timeline({
        onComplete: () => {
          writePlayedSessionFlag();
          introDoneRef.current = true;
          unlockScroll();
          veil.style.visibility = "hidden";
          veil.style.pointerEvents = "none";
          // Unlock main content and initialize smooth scroll immediately on reveal
          onIntroCompleteRef.current();

          tailTl = gsap
            .timeline()
            .to(
              introTailPath,
              {
                strokeDashoffset: Math.max(
                  0,
                  introTailLength - HERO_L_RETAINED_CURVE_LENGTH,
                ),
                duration: 0.38,
                ease: "power2.inOut",
              },
              0,
            )
            .to(
              introTailBristlePath,
              {
                strokeDashoffset: Math.max(
                  0,
                  introTailBristleLength - HERO_L_RETAINED_CURVE_LENGTH,
                ),
                duration: 0.38,
                ease: "power2.inOut",
              },
              0,
            );

          pooniaTl = gsap
            .timeline()
            .set([pooniaPath, pooniaBristlePath], { opacity: 1 })
            .to(pooniaPath, {
              strokeDashoffset: 0,
              duration: 1.8,
              ease: "power1.inOut",
            })
            .to(
              pooniaBristlePath,
              {
                strokeDashoffset: 0,
                duration: 1.8,
                ease: "power1.inOut",
              },
              0.23,
            )
            .set(pooniaDotPath, { opacity: 1 }, "+=0.08")
            .to(pooniaDotPath, {
              strokeDashoffset: 0,
              duration: 0.16,
              ease: "power2.out",
            });

          pooniaTl.eventCallback("onComplete", () => {
            signatureReady = true;
            syncHeaderPosition();
          });
        },
      });

      resumeGlideRef.current = () => {
        if (!waitingForHeroRef.current || !tl) return;
        waitingForHeroRef.current = false;
        stopHoldPulse();
        tl.play();
      };

      // 1. Physical brush writing of "sahil" stroke by stroke
      tl.to({}, { duration: 0.2 })
        .set([mainPath, bristlePath], { opacity: 1 })
        .to(mainPath, {
          strokeDashoffset: 0,
          duration: 2.1,
          ease: "power1.inOut",
        })
        .to(
          bristlePath,
          {
            strokeDashoffset: 0,
            duration: 2.1,
            ease: "power1.inOut",
          },
          0.23,
        )
        .set([introTailPath, introTailBristlePath], { opacity: 1 }, 2.3)
        .to(
          introTailPath,
          {
            strokeDashoffset: 0,
            duration: 0.4,
            ease: "power1.inOut",
          },
          2.3,
        )
        .to(
          introTailBristlePath,
          {
            strokeDashoffset: 0,
            duration: 0.4,
            ease: "power1.inOut",
          },
          2.3,
        )
        // Quick natural pen lift, then tap the single dot over the "i"
        .set(dotPath, { opacity: 1 }, "+=0.08")
        .to(dotPath, {
          strokeDashoffset: 0,
          duration: 0.16,
          ease: "power2.out",
        })
        // 2. Brief appreciative hold on pure black canvas
        .call(() => setPhase("holding"))
        .to({}, { duration: 0.48 })
        // If critical hero art isn't ready yet, hold with a subtle breath pulse (never erase/redraw)
        .call(() => {
          if (!heroReadyRef.current && tl) {
            waitingForHeroRef.current = true;
            tl.pause();
            holdPulseTween = gsap.to(wrapper, {
              opacity: 0.62,
              duration: 0.85,
              repeat: -1,
              yoyo: true,
              ease: "sine.inOut",
            });
          }
        })
        // 3. Glide into the navbar brand slot while revealing the site
        .addLabel("glide")
        .call(() => setPhase("transitioning"))
        .to(
          proxy,
          {
            t: 1,
            duration: 1.05,
            ease: "power3.inOut",
            onUpdate: () => {
              const liveIntro = computeIntroRect(
                window.innerWidth,
                window.innerHeight,
              );
              const liveHeader = getAnchorRect(
                "signature-header-anchor",
                getHeaderFallback(),
              );
              applyRectTransform(
                interpolateRect(liveIntro, liveHeader, proxy.t),
              );
            },
          },
          "glide",
        )
        .to(
          veil,
          {
            opacity: 0,
            duration: 0.9,
            ease: "power2.inOut",
          },
          "glide+=0.1",
        );
    }

    let rafResize = 0;
    const onResize = () => {
      if (!introDoneRef.current) {
        if (phaseRef.current === "drawing" || phaseRef.current === "holding") {
          applyRectTransform(
            computeIntroRect(window.innerWidth, window.innerHeight),
          );
        }
        return;
      }
      cancelAnimationFrame(rafResize);
      rafResize = requestAnimationFrame(syncHeaderPosition);
    };

    window.addEventListener("resize", onResize);

    return () => {
      resumeGlideRef.current = null;
      waitingForHeroRef.current = false;
      stopHoldPulse();
      tl?.kill();
      tailTl?.kill();
      pooniaTl?.kill();
      signatureLoopTl?.kill();
      unlockScroll();
      cancelAnimationFrame(rafResize);
      window.removeEventListener("resize", onResize);
      delete document.body.dataset.signaturePhase;
    };
  }, [skipIntro, replayTrigger]);

  const activateHeaderAction = () => {
    if (phaseRef.current === "header") {
      onScrollToTopRef.current();
    }
  };

  return (
    <>
      {/* Full-viewport pure black intro canvas veil that reveals the homepage smoothly */}
      <div
        ref={veilRef}
        aria-hidden="true"
        data-testid="signature-intro-veil"
        className="fixed inset-0 z-50 bg-black"
      />

      {/* ONE persistent SVG signature element shared continuously from Intro -> Header */}
      <div
        ref={wrapperRef}
        data-testid="sahil-signature"
        role={isHeaderInteractive ? "button" : "img"}
        tabIndex={isHeaderInteractive ? 0 : undefined}
        aria-label={
          isHeaderInteractive
            ? headerActionLabel
            : "Sahil Poonia handwritten signature"
        }
        onClick={activateHeaderAction}
        onKeyDown={(event) => {
          if (
            isHeaderInteractive &&
            (event.key === "Enter" || event.key === " ")
          ) {
            event.preventDefault();
            activateHeaderAction();
          }
        }}
        className={`fixed left-0 top-0 z-[60] h-[180px] w-[560px] origin-top-left focus-visible:outline-2 focus-visible:outline-white focus-visible:outline-offset-4 ${
          isHeaderInteractive
            ? "cursor-pointer"
            : "pointer-events-none cursor-default"
        }`}
      >
        <svg
          viewBox={`0 0 ${SIGNATURE_VIEWBOX_WIDTH} ${SIGNATURE_VIEWBOX_HEIGHT}`}
          width={SIGNATURE_VIEWBOX_WIDTH}
          height={SIGNATURE_VIEWBOX_HEIGHT}
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
          className="h-full w-full overflow-visible"
        >
          <defs>
            {/* Organic Paint-brush bristle micro-roughness filter */}
            <filter
              id="sahil-paint-brush"
              x="-8%"
              y="-14%"
              width="116%"
              height="128%"
              colorInterpolationFilters="sRGB"
            >
              <feTurbulence
                type="fractalNoise"
                baseFrequency="0.055 0.14"
                numOctaves="2"
                seed="7"
                result="noise"
              />
              <feDisplacementMap
                in="SourceGraphic"
                in2="noise"
                scale="1.7"
                xChannelSelector="R"
                yChannelSelector="G"
              />
            </filter>
          </defs>

          <g filter="url(#sahil-paint-brush)">
            {/* Primary refined Paint-brush stroke */}
            <path
              ref={mainStrokeRef}
              d={MAIN_WORD_PATH}
              stroke="#FFFFFF"
              strokeWidth="7.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              className={skipIntro ? "opacity-100" : "opacity-0"}
            />
            {/* Secondary offset bristle trail for tactile hand-brushed pressure variation */}
            <path
              ref={bristleStrokeRef}
              d={MAIN_WORD_PATH}
              transform="translate(1.1, 1.3)"
              stroke="#E5E5E5"
              strokeOpacity="0.32"
              strokeWidth="3.0"
              strokeLinecap="round"
              strokeLinejoin="round"
              className={skipIntro ? "opacity-100" : "opacity-0"}
            />
            {/* Single crisp brush dot over the 'i' (hidden until drawn) */}
            <path
              ref={dotStrokeRef}
              d={I_DOT_PATH}
              stroke="#FFFFFF"
              strokeWidth="7.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              className={skipIntro ? "opacity-100" : "opacity-0"}
            />
            <path
              ref={introTailStrokeRef}
              d={INTRO_L_TAIL_PATH}
              stroke="#FFFFFF"
              strokeWidth="7.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="opacity-0"
            />
            <path
              ref={introTailBristleRef}
              d={INTRO_L_TAIL_PATH}
              transform="translate(1.1, 1.3)"
              stroke="#E5E5E5"
              strokeOpacity="0.32"
              strokeWidth="3.0"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="opacity-0"
            />
            <g ref={pooniaGroupRef} transform="translate(400 24) scale(0.9)">
              <path
                ref={pooniaStrokeRef}
                d={POONIA_WORD_PATH}
                stroke="#FFFFFF"
                strokeWidth="7.8"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="opacity-0"
              />
              <path
                ref={pooniaBristleRef}
                d={POONIA_WORD_PATH}
                transform="translate(1.1, 1.3)"
                stroke="#E5E5E5"
                strokeOpacity="0.32"
                strokeWidth="3.0"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="opacity-0"
              />
              <path
                ref={pooniaDotRef}
                d={POONIA_I_DOT_PATH}
                stroke="#FFFFFF"
                strokeWidth="7.8"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="opacity-0"
              />
            </g>
          </g>
        </svg>
      </div>
    </>
  );
}
