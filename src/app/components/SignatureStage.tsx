import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import {
  SIGNATURE_VIEWBOX_HEIGHT,
  SIGNATURE_VIEWBOX_WIDTH,
  computeIntroRect,
  computeScrollProgress,
  computeSignatureTransform,
  easeInOutCubic,
  interpolateRect,
  type AnchorRect,
} from '../utils/signatureMath';

export type SignaturePhase = 'drawing' | 'holding' | 'transitioning' | 'hero' | 'header';

interface SignatureStageProps {
  skipIntro: boolean;
  replayTrigger: number;
  onIntroComplete: () => void;
  onScrollToTop: () => void;
  onPhaseChange?: (phase: SignaturePhase) => void;
}

/**
 * Hand-crafted connected lowercase cursive brush strokes spelling "sahil".
 * Designed to mimic physical MS Paint / calligraphy brush writing:
 *  - Path 1: continuous connected cursive "s-a-h-i-l" with organic loops & sweep
 *  - Path 2: subtle secondary bristle pressure echo for authentic Paint brush feel
 *  - Path 3: crisp brush dot above the "i" drawn immediately after the main stroke
 */
const MAIN_WORD_PATH =
  // Lead-in & lowercase cursive "𝓈" (exact glyph with clean open hollow space inside top loop)
  'M 10 132 ' +
  'C 26 116, 44 92, 57 68 ' +
  'C 63 54, 46 47, 38 61 ' +
  'C 33 72, 42 82, 56 91 ' +
  'C 72 101, 77 112, 71 123 ' +
  'C 65 137, 32 139, 27 127 ' +
  'C 25 120, 47 125, 86 112 ' +
  // Connector into cursive "a" (clean single-line top arch via exact Bezier reversal & unified apex)
  // Backup prior "a" segments (revert point):
  //   'C 104 104, 126 82, 146 86 ' +
  //   'C 155 88, 152 96, 148 92 ' +
  //   'C 134 80, 102 88, 98 114 ' +
  //   'C 95 134, 118 138, 138 118 ' +
  //   'C 146 108, 150 96, 153 86 ' +
  //   'C 149 104, 144 122, 149 130 ' +
  //   'C 154 136, 174 124, 192 104 ' +
  'C 91 110, 95 109, 99 108 ' +
  'C 107 86, 131 80, 146 86 ' +
  'C 131 80, 107 86, 99 108 ' +
  'C 94 122, 98 134, 114 133 ' +
  'C 131 132, 142 114, 146 86 ' +
  'C 145 104, 145 122, 151 130 ' +
  'C 156 136, 174 124, 192 104 ' +
  // Tall cursive loop "h"
  'C 214 78, 240 42, 238 24 ' +
  'C 236 14, 222 18, 214 34 ' +
  'C 202 58, 190 100, 184 134 ' +
  'C 192 114, 208 86, 232 84 ' +
  'C 246 83, 248 98, 244 114 ' +
  'C 241 126, 246 134, 258 130 ' +
  'C 272 125, 288 106, 304 86 ' +
  // Lowercase cursive "i" stem (dot drawn separately)
  'C 298 104, 292 122, 297 131 ' +
  'C 303 138, 326 124, 348 100 ' +
  // Tall cursive loop "l" + organic finishing brush tail
  'C 374 72, 404 38, 402 22 ' +
  'C 400 12, 386 18, 378 34 ' +
  'C 364 62, 352 104, 356 126 ' +
  'C 360 140, 384 138, 418 124 ' +
  'C 444 114, 474 108, 512 112';

const I_DOT_PATH = 'M 311 56 L 315 52';

/**
 * Single continuous signature element that:
 * 1) Draws stroke-by-stroke near bottom-left on a pure black intro stage
 * 2) Holds briefly, then scales & glides smoothly into the Hero left anchor while revealing the site
 * 3) Continuously interpolates on scroll from the Hero anchor into the fixed Header brand slot
 * Never duplicates or swaps the SVG DOM node.
 */
export function SignatureStage({
  skipIntro,
  replayTrigger,
  onIntroComplete,
  onScrollToTop,
  onPhaseChange,
}: SignatureStageProps) {
  const wrapperRef = useRef<HTMLDivElement | null>(null);
  const veilRef = useRef<HTMLDivElement | null>(null);
  const mainStrokeRef = useRef<SVGPathElement | null>(null);
  const bristleStrokeRef = useRef<SVGPathElement | null>(null);
  const dotStrokeRef = useRef<SVGPathElement | null>(null);
  const introDoneRef = useRef<boolean>(false);
  const phaseRef = useRef<SignaturePhase>('drawing');
  const onIntroCompleteRef = useRef(onIntroComplete);
  const onPhaseChangeRef = useRef(onPhaseChange);

  onIntroCompleteRef.current = onIntroComplete;
  onPhaseChangeRef.current = onPhaseChange;

  useEffect(() => {
    const wrapper = wrapperRef.current;
    const veil = veilRef.current;
    const mainPath = mainStrokeRef.current;
    const bristlePath = bristleStrokeRef.current;
    const dotPath = dotStrokeRef.current;

    if (!wrapper || !veil || !mainPath || !bristlePath || !dotPath) return;

    const setPhase = (next: SignaturePhase) => {
      if (phaseRef.current === next) return;
      phaseRef.current = next;
      document.body.dataset.signaturePhase = next;
      onPhaseChangeRef.current?.(next);
    };

    const getAnchorRect = (id: string, fallback: AnchorRect): AnchorRect => {
      const el = document.getElementById(id);
      if (!el) return fallback;
      const r = el.getBoundingClientRect();
      if (r.width < 8 || r.height < 8) return fallback;
      return { left: r.left, top: r.top, width: r.width, height: r.height };
    };

    const applyRectTransform = (rect: AnchorRect) => {
      const { x, y, scale } = computeSignatureTransform(SIGNATURE_VIEWBOX_WIDTH, rect);
      wrapper.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0) scale(${scale.toFixed(5)})`;
    };

    const getHeroFallback = (): AnchorRect => ({
      left: Math.max(24, window.innerWidth * 0.06),
      top: 116,
      width: Math.min(500, window.innerWidth * 0.8),
      height: Math.min(500, window.innerWidth * 0.8) / (SIGNATURE_VIEWBOX_WIDTH / SIGNATURE_VIEWBOX_HEIGHT),
    });

    const getHeaderFallback = (): AnchorRect => ({
      left: Math.max(20, window.innerWidth * 0.04),
      top: 7,
      width: 156,
      height: 50,
    });

    const syncScrollPosition = () => {
      if (!introDoneRef.current) return;
      const scrollY = window.scrollY || window.pageYOffset || 0;
      const heroRect = getAnchorRect('signature-hero-anchor', getHeroFallback());
      const headerRect = getAnchorRect('signature-header-anchor', getHeaderFallback());
      const glideDistance = Math.max(220, Math.min(420, window.innerHeight * 0.44));
      const rawProgress = computeScrollProgress(scrollY, 0, glideDistance);
      const eased = easeInOutCubic(rawProgress);

      // Keep hero anchor tracking smoothly as page scrolls up until it docks in header
      const currentRect = interpolateRect(heroRect, headerRect, eased);
      applyRectTransform(currentRect);

      if (rawProgress >= 0.85) {
        setPhase('header');
        wrapper.classList.remove('pointer-events-none', 'cursor-default');
        wrapper.classList.add('cursor-pointer');
      } else {
        setPhase('hero');
        wrapper.classList.remove('cursor-pointer');
        wrapper.classList.add('pointer-events-none', 'cursor-default');
      }
    };

    const mainLength = mainPath.getTotalLength();
    const bristleLength = bristlePath.getTotalLength();
    const dotLength = dotPath.getTotalLength();

    const reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    let tl: gsap.core.Timeline | null = null;

    if (skipIntro || reducedMotion) {
      introDoneRef.current = true;
      mainPath.style.opacity = '1';
      mainPath.style.strokeDasharray = `${mainLength}`;
      mainPath.style.strokeDashoffset = '0';
      bristlePath.style.opacity = '1';
      bristlePath.style.strokeDasharray = `${bristleLength}`;
      bristlePath.style.strokeDashoffset = '0';
      dotPath.style.opacity = '1';
      dotPath.style.strokeDasharray = `${dotLength}`;
      dotPath.style.strokeDashoffset = '0';
      veil.style.opacity = '0';
      veil.style.pointerEvents = 'none';
      veil.style.visibility = 'hidden';
      document.body.dataset.signaturePhase = 'hero';
      phaseRef.current = 'hero';
      onPhaseChangeRef.current?.('hero');
      onIntroCompleteRef.current();
      requestAnimationFrame(syncScrollPosition);
    } else {
      introDoneRef.current = false;
      window.scrollTo(0, 0);
      document.body.dataset.signaturePhase = 'drawing';
      phaseRef.current = 'drawing';
      onPhaseChangeRef.current?.('drawing');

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
      gsap.set(veil, {
        opacity: 1,
        visibility: 'visible',
        pointerEvents: 'auto',
      });
      wrapper.classList.add('pointer-events-none', 'cursor-default');

      const introRect = computeIntroRect(window.innerWidth, window.innerHeight);
      applyRectTransform(introRect);

      const proxy = { t: 0 };

      tl = gsap.timeline({
        onComplete: () => {
          introDoneRef.current = true;
          veil.style.visibility = 'hidden';
          veil.style.pointerEvents = 'none';
          setPhase('hero');
          onIntroCompleteRef.current();
          syncScrollPosition();
        },
      });

      // 1. Physical brush writing of "sahil" stroke by stroke (zero phantom dots before draw)
      tl.to({}, { duration: 0.2 })
        .set([mainPath, bristlePath], { opacity: 1 })
        .to(mainPath, {
          strokeDashoffset: 0,
          duration: 2.1,
          ease: 'power1.inOut',
        })
        .to(
          bristlePath,
          {
            strokeDashoffset: 0,
            duration: 2.1,
            ease: 'power1.inOut',
          },
          0.23
        )
        // Quick natural pen lift, then tap the single dot over the "i"
        .set(dotPath, { opacity: 1 }, '+=0.08')
        .to(dotPath, {
          strokeDashoffset: 0,
          duration: 0.16,
          ease: 'power2.out',
        })
        // 2. Brief appreciative hold on pure black canvas
        .call(() => setPhase('holding'))
        .to({}, { duration: 0.48 })
        // 3. Continuous glide + scale into Hero anchor while revealing site & 3D scene
        .call(() => setPhase('transitioning'))
        .to(
          proxy,
          {
            t: 1,
            duration: 1.05,
            ease: 'power3.inOut',
            onUpdate: () => {
              const liveIntro = computeIntroRect(window.innerWidth, window.innerHeight);
              const liveHero = getAnchorRect('signature-hero-anchor', getHeroFallback());
              applyRectTransform(interpolateRect(liveIntro, liveHero, proxy.t));
            },
          },
          'glide'
        )
        .to(
          veil,
          {
            opacity: 0,
            duration: 0.9,
            ease: 'power2.inOut',
          },
          'glide+=0.1'
        );
    }

    let rafResize = 0;
    const onScrollOrResize = () => {
      if (!introDoneRef.current) {
        if (phaseRef.current === 'drawing' || phaseRef.current === 'holding') {
          applyRectTransform(computeIntroRect(window.innerWidth, window.innerHeight));
        }
        return;
      }
      cancelAnimationFrame(rafResize);
      rafResize = requestAnimationFrame(syncScrollPosition);
    };

    window.addEventListener('scroll', onScrollOrResize, { passive: true });
    window.addEventListener('resize', onScrollOrResize, { passive: true });

    return () => {
      tl?.kill();
      cancelAnimationFrame(rafResize);
      window.removeEventListener('scroll', onScrollOrResize);
      window.removeEventListener('resize', onScrollOrResize);
    };
  }, [skipIntro, replayTrigger]);

  return (
    <>
      {/* Full-viewport pure black intro canvas veil that reveals the homepage smoothly */}
      <div
        ref={veilRef}
        aria-hidden="true"
        data-testid="signature-intro-veil"
        className="fixed inset-0 z-50 bg-black"
      />

      {/* ONE persistent SVG signature element shared continuously across Intro -> Hero -> Header */}
      <div
        ref={wrapperRef}
        data-testid="sahil-signature"
        onClick={() => {
          if (phaseRef.current === 'header') {
            onScrollToTop();
          }
        }}
        role="img"
        aria-label="sahil handwritten brush signature"
        className="fixed left-0 top-0 z-[60] h-[180px] w-[560px] origin-top-left cursor-default will-change-transform"
      >
        <svg
          viewBox={`0 0 ${SIGNATURE_VIEWBOX_WIDTH} ${SIGNATURE_VIEWBOX_HEIGHT}`}
          width={SIGNATURE_VIEWBOX_WIDTH}
          height={SIGNATURE_VIEWBOX_HEIGHT}
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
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
              className={skipIntro ? 'opacity-100' : 'opacity-0'}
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
              className={skipIntro ? 'opacity-100' : 'opacity-0'}
            />
            {/* Single crisp brush dot over the 'i' (hidden until drawn) */}
            <path
              ref={dotStrokeRef}
              d={I_DOT_PATH}
              stroke="#FFFFFF"
              strokeWidth="7.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              className={skipIntro ? 'opacity-100' : 'opacity-0'}
            />
          </g>
        </svg>
      </div>
    </>
  );
}
