import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import {
  SIGNATURE_VIEWBOX_HEIGHT,
  SIGNATURE_VIEWBOX_WIDTH,
  computeIntroRect,
  computeSignatureTransform,
  interpolateRect,
  type AnchorRect,
} from '../utils/signatureMath';

export type SignaturePhase = 'drawing' | 'holding' | 'transitioning' | 'header';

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
 *  - Connected cursive strokes with organic loops and a retractable final flourish
 *  - Secondary bristle pressure echoes for authentic Paint brush feel
 *  - Crisp brush dots above each "i"
 */
const MAIN_WORD_PATH =
  // Cursive "S" (wider bottom belly & eyelet loop, height: 140px, 25% taller than "h")
  'M 6 168 ' +
  'C 32 148, 66 118, 92 92 ' +
  'C 112 72, 134 36, 130 18 ' +
  'C 127 6, 108 12, 98 36 ' +
  'C 88 60, 96 100, 84 132 ' +
  'C 70 156, 26 160, 16 146 ' +
  'C 8 134, 34 122, 54 132 ' +
  'C 68 140, 62 156, 74 156 ' +
  // Connector into cursive "a" (clean single-line top arch via exact Bezier reversal)
  'C 92 156, 102 138, 116 124 ' +
  'C 124 116, 134 116, 140 122 ' +
  'C 134 116, 124 116, 116 124 ' +
  'C 106 134, 106 151, 120 151 ' +
  'C 133 151, 140 138, 140 122 ' +
  'C 138 134, 136 146, 143 150 ' +
  'C 151 154, 174 136, 198 110 ' +
  // Tall right-tilted cursive "h" (height: 112px above y=152 baseline)
  'C 218 88, 238 62, 240 40 ' +
  'C 241 36, 234 38, 228 52 ' +
  'C 218 76, 206 116, 196 152 ' +
  'C 202 138, 206 126, 214 118 ' +
  'C 226 108, 246 112, 244 128 ' +
  'C 242 138, 236 148, 244 151 ' +
  'C 254 154, 272 138, 290 118 ' +
  // Lowercase cursive "i" stem (dot drawn separately)
  'C 286 130, 278 144, 285 151 ' +
  'C 294 156, 318 136, 338 110 ' +
  // Tall right-tilted cursive "l", ending where its original flourish begins
  'C 358 86, 378 60, 380 40 ' +
  'C 381 36, 374 38, 368 52 ' +
  'C 358 76, 344 118, 342 146';

const INTRO_L_TAIL_PATH =
  'M 342 146 ' +
  'C 341 158, 364 156, 396 142 ' +
  'C 424 130, 456 124, 496 128';

const HERO_L_RETAINED_CURVE_LENGTH = 22;
const SIGNATURE_INTRO_SESSION_KEY = 'portfolio-signature-intro-played';

// Matching slanted dot for "i"
const I_DOT_PATH = 'M 297 95 C 299 94, 300 97, 298 98 C 296 99, 295 96, 297 95';

const POONIA_WORD_PATH =
  // Capital cursive "P" (starts at bowl tip, loops up & around, drops down stem, exits from bottom)
  'M 42 88 ' +
  'C 84 90, 106 62, 104 34 ' +
  'C 102 -12, 72 -14, 56 4 ' +
  'C 42 54, 28 106, 18 152 ' +
  // Sweep from bottom of "P" into first cursive "o"
  'C 34 156, 62 152, 82 138 ' +
  'C 92 131, 100 124, 108 120 ' +
  'C 98 114, 82 122, 80 138 ' +
  'C 78 152, 96 155, 108 142 ' +
  'C 116 134, 116 124, 108 120 ' +
  // High connector into second cursive "o"
  'C 116 128, 138 128, 156 120 ' +
  'C 146 114, 130 122, 128 138 ' +
  'C 126 152, 144 155, 156 142 ' +
  'C 164 134, 164 124, 156 120 ' +
  // Connector into cursive "n" (2 downstrokes, 1 arch)
  'C 164 128, 178 126, 188 118 ' +
  'C 185 130, 182 140, 180 150 ' +
  'C 184 134, 194 118, 208 118 ' +
  'C 218 118, 214 136, 212 146 ' +
  'C 211 152, 220 154, 232 142 ' +
  // Connector into lowercase cursive "i" stem (dot drawn separately)
  'C 240 134, 248 124, 254 118 ' +
  'C 250 130, 242 144, 249 151 ' +
  // Connector into cursive "a" (same Bezier-reversal top arch as "Sahil")
  'C 258 156, 272 138, 286 124 ' +
  'C 294 116, 304 116, 310 122 ' +
  'C 304 116, 294 116, 286 124 ' +
  'C 276 134, 276 151, 290 151 ' +
  'C 303 151, 310 138, 310 122 ' +
  // "a" downstroke + matching organic finishing brush tail
  'C 308 134, 306 146, 314 151 ' +
  'C 324 156, 350 146, 380 136 ' +
  'C 404 128, 430 124, 460 128';

// Updated dot for "i"
const POONIA_I_DOT_PATH = 'M 261 95 C 263 94, 264 97, 262 98 C 260 99, 259 96, 261 95';

/**
 * Single continuous signature element that:
 * Draws "Sahil" on the intro stage, then glides into the navbar and writes "Poonia".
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
  const introTailStrokeRef = useRef<SVGPathElement | null>(null);
  const introTailBristleRef = useRef<SVGPathElement | null>(null);
  const pooniaGroupRef = useRef<SVGGElement | null>(null);
  const pooniaStrokeRef = useRef<SVGPathElement | null>(null);
  const pooniaBristleRef = useRef<SVGPathElement | null>(null);
  const pooniaDotRef = useRef<SVGPathElement | null>(null);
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
    ) return;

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

    const getHeaderFallback = (): AnchorRect => ({
      left: Math.max(20, window.innerWidth * 0.04),
      top: 7,
      width: 156,
      height: 50,
    });

    const syncHeaderPosition = () => {
      if (!introDoneRef.current) return;
      const headerRect = getAnchorRect('signature-header-anchor', getHeaderFallback());
      applyRectTransform(headerRect);
      setPhase('header');
      wrapper.classList.remove('pointer-events-none', 'cursor-default');
      wrapper.classList.add('cursor-pointer');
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
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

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
        strokeDashoffset: Math.max(0, introTailLength - HERO_L_RETAINED_CURVE_LENGTH),
      });
      gsap.set(introTailBristlePath, {
        strokeDasharray: introTailBristleLength + 2,
        strokeDashoffset: Math.max(0, introTailBristleLength - HERO_L_RETAINED_CURVE_LENGTH),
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
    const startSignatureLoop = () => {
      if (signatureLoopTl || !signatureReady || reducedMotion) return;

      signatureLoopTl = gsap
        .timeline({ delay: 3, repeat: -1, repeatDelay: 3 })
        .addLabel('erase')
        .to(
          [mainPath, bristlePath],
          { strokeDashoffset: mainLength + 2, duration: 0.8, ease: 'power2.in' },
          'erase'
        )
        .to(dotPath, { strokeDashoffset: dotLength + 2, duration: 0.42, ease: 'power2.in' }, 'erase')
        .to(
          introTailPath,
          { strokeDashoffset: introTailLength + 2, duration: 0.42, ease: 'power2.in' },
          'erase'
        )
        .to(
          introTailBristlePath,
          { strokeDashoffset: introTailBristleLength + 2, duration: 0.42, ease: 'power2.in' },
          'erase'
        )
        .to(pooniaPath, { strokeDashoffset: pooniaLength + 2, duration: 0.8, ease: 'power2.in' }, 'erase')
        .to(
          pooniaBristlePath,
          { strokeDashoffset: pooniaBristleLength + 2, duration: 0.8, ease: 'power2.in' },
          'erase'
        )
        .to(pooniaDotPath, { strokeDashoffset: pooniaDotLength + 2, duration: 0.8, ease: 'power2.in' }, 'erase')
        .addLabel('write', 'erase+=0.82')
        .to(mainPath, { strokeDashoffset: 0, duration: 2.1, ease: 'power1.inOut' }, 'write')
        .to(bristlePath, { strokeDashoffset: 0, duration: 2.1, ease: 'power1.inOut' }, 'write+=0.23')
        .to(
          introTailPath,
          {
            strokeDashoffset: Math.max(0, introTailLength - HERO_L_RETAINED_CURVE_LENGTH),
            duration: 0.38,
            ease: 'power1.inOut',
          },
          'write+=2.25'
        )
        .to(
          introTailBristlePath,
          {
            strokeDashoffset: Math.max(0, introTailBristleLength - HERO_L_RETAINED_CURVE_LENGTH),
            duration: 0.38,
            ease: 'power1.inOut',
          },
          'write+=2.25'
        )
        .to(dotPath, { strokeDashoffset: 0, duration: 0.16, ease: 'power2.out' }, 'write+=2.65')
        .to(pooniaPath, { strokeDashoffset: 0, duration: 1.8, ease: 'power1.inOut' }, 'write+=2.9')
        .to(
          pooniaBristlePath,
          { strokeDashoffset: 0, duration: 1.8, ease: 'power1.inOut' },
          'write+=3.13'
        )
        .to(pooniaDotPath, { strokeDashoffset: 0, duration: 0.16, ease: 'power2.out' }, 'write+=4.78');
    };

    window.scrollTo({ top: 0, behavior: 'instant' });
    const introAlreadyPlayed =
      sessionStorage.getItem(SIGNATURE_INTRO_SESSION_KEY) === 'true';

    if (skipIntro || reducedMotion || introAlreadyPlayed) {
      sessionStorage.setItem(SIGNATURE_INTRO_SESSION_KEY, 'true');
      introDoneRef.current = true;
      signatureReady = true;
      setCompleteSignature();
      veil.style.opacity = '0';
      veil.style.pointerEvents = 'none';
      veil.style.visibility = 'hidden';
      setPhase('header');
      onIntroCompleteRef.current();
      requestAnimationFrame(syncHeaderPosition);
    } else {
      introDoneRef.current = false;
      document.documentElement.style.overflow = 'hidden';
      document.body.style.overflow = 'hidden';
      scrollLocked = true;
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
      gsap.set([introTailPath, introTailBristlePath], {
        opacity: 0,
      });
      gsap.set(introTailPath, {
        strokeDasharray: introTailLength + 2,
        strokeDashoffset: introTailLength + 2,
      });
      gsap.set(introTailBristlePath, {
        strokeDasharray: introTailBristleLength + 2,
        strokeDashoffset: introTailBristleLength + 2,
      });
      gsap.set([pooniaPath, pooniaBristlePath, pooniaDotPath], {
        opacity: 0,
      });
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
        visibility: 'visible',
        pointerEvents: 'auto',
      });
      wrapper.classList.add('pointer-events-none', 'cursor-default');

      const introRect = computeIntroRect(window.innerWidth, window.innerHeight);
      applyRectTransform(introRect);

      const proxy = { t: 0 };

      tl = gsap.timeline({
        onComplete: () => {
          sessionStorage.setItem(SIGNATURE_INTRO_SESSION_KEY, 'true');
          introDoneRef.current = true;
          unlockScroll();
          veil.style.visibility = 'hidden';
          veil.style.pointerEvents = 'none';
          tailTl = gsap
            .timeline()
            .to(
              introTailPath,
              {
                strokeDashoffset: Math.max(0, introTailLength - HERO_L_RETAINED_CURVE_LENGTH),
                duration: 0.38,
                ease: 'power2.inOut',
              },
              0
            )
            .to(
              introTailBristlePath,
              {
                strokeDashoffset: Math.max(0, introTailBristleLength - HERO_L_RETAINED_CURVE_LENGTH),
                duration: 0.38,
                ease: 'power2.inOut',
              },
              0
            );
          pooniaTl = gsap
            .timeline()
            .set([pooniaPath, pooniaBristlePath], { opacity: 1 })
            .to(pooniaPath, {
              strokeDashoffset: 0,
              duration: 1.8,
              ease: 'power1.inOut',
            })
            .to(
              pooniaBristlePath,
              {
                strokeDashoffset: 0,
                duration: 1.8,
                ease: 'power1.inOut',
              },
              0.23
            )
            .set(pooniaDotPath, { opacity: 1 }, '+=0.08')
            .to(pooniaDotPath, {
              strokeDashoffset: 0,
              duration: 0.16,
              ease: 'power2.out',
            });
          pooniaTl.eventCallback('onComplete', () => {
            signatureReady = true;
            unlockScroll();
            onIntroCompleteRef.current();
            syncHeaderPosition();
          });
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
        .set([introTailPath, introTailBristlePath], { opacity: 1 }, 2.3)
        .to(
          introTailPath,
          {
            strokeDashoffset: 0,
            duration: 0.4,
            ease: 'power1.inOut',
          },
          2.3
        )
        .to(
          introTailBristlePath,
          {
            strokeDashoffset: 0,
            duration: 0.4,
            ease: 'power1.inOut',
          },
          2.3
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
        // 3. Glide into the navbar brand slot while revealing the site
        .call(() => setPhase('transitioning'))
        .to(
          proxy,
          {
            t: 1,
            duration: 1.05,
            ease: 'power3.inOut',
            onUpdate: () => {
              const liveIntro = computeIntroRect(window.innerWidth, window.innerHeight);
              const liveHeader = getAnchorRect('signature-header-anchor', getHeaderFallback());
              applyRectTransform(interpolateRect(liveIntro, liveHeader, proxy.t));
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
    const onResize = () => {
      if (!introDoneRef.current) {
        if (phaseRef.current === 'drawing' || phaseRef.current === 'holding') {
          applyRectTransform(computeIntroRect(window.innerWidth, window.innerHeight));
        }
        return;
      }
      cancelAnimationFrame(rafResize);
      rafResize = requestAnimationFrame(syncHeaderPosition);
    };

    window.addEventListener('resize', onResize);

    return () => {
      tl?.kill();
      tailTl?.kill();
      pooniaTl?.kill();
      signatureLoopTl?.kill();
      unlockScroll();
      cancelAnimationFrame(rafResize);
      window.removeEventListener('resize', onResize);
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

      {/* ONE persistent SVG signature element shared continuously from Intro -> Header */}
      <div
        ref={wrapperRef}
        data-testid="sahil-signature"
        onClick={() => {
          if (phaseRef.current === 'header') {
            onScrollToTop();
          }
        }}
        role="img"
        aria-label="Sahil Poonia handwritten signature"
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
