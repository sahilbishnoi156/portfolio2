# Sahil Poonia — Personal Portfolio

Personal portfolio of **Sahil Poonia**, a full-stack software developer based in Rajasthan, India, built with **Next.js 16 (App Router)**, **React 19**, **TypeScript**, **Tailwind CSS v4**, **GSAP**, **Lenis**, **Motion**, and **custom WebGL / 2D Canvas**.

Designed with a strict monochrome editorial aesthetic, the site pairs server-rendered semantic content with a continuous handwritten SVG signature intro, WebGL dither artwork, audio-reactive ribbon cursor physics, pinned horizontal project storytelling, and WCAG 2.2 AA accessibility support.

---

## About Me

I am Sahil Poonia, a full-stack developer from India pursuing a **B.E. in Computer Science & Engineering** at **Chitkara University** (2022–2026) and seeking a full-time software engineering role.

- **Recent Experience:**
  - **Amazon** — *Software Development Engineer Intern* (Jan 2026 – Jun 2026, Bengaluru, India): Designed LLDs and BRDs for Media Detail Pages across Android Auto (Kotlin) and Apple CarPlay (Swift); reduced playback latency by 25% through local database caching optimization, multithreaded playback analysis, and GraphQL payload tuning; increased automated integration test coverage by 10% and authored automotive platform architecture documentation.
  - **Wissen Technology** — *Trainee Analyst Intern* (Oct 2025 – Dec 2025, Bengaluru, India): Built an internal recruitment platform using Spring Boot and React; owned the client request management module with 10+ REST APIs and 4+ React screens.
- **Selected Projects:** `CSTR` (offline-first Linux command manager), `NRI Public School` (school management platform), and `Socialise` (social media platform).
- **Outside Engineering:** Guitar, skateboarding, electronics, running, and research.

---

## Features

- **Continuous Handwritten Signature Intro & Header Transition (`SignatureStage`)**
  - Renders a single persistent SVG node (`560×180` viewBox) with primary calligraphy strokes and offset bristle echoes.
  - Draws `"sahil"` on a full-viewport black veil, coordinates with hero WebGL readiness (`heroReady` + graceful holding breath pulse + safety timeout), glides via compositor-only `translate3d` + `scale` into the fixed header anchor, and writes `"poonia"`.
  - Plays once per browser tab session (`sessionStorage`) and is skipped cleanly under `prefers-reduced-motion: reduce`.
  - Supports keyboard activation (`Enter` / `Space` / click) in header mode to scroll smoothly to the top (or return home on secondary routes).
- **Interactive WebGL Dither Artwork (`DitherReveal`)**
  - Custom GLSL Bayer-8 ordered dithering shader on WebGL with pointer ripple/reveal, automatic pause when scrolled off-screen or tab-hidden, reduced-motion static draw mode, and `<img>` fallback if WebGL is unavailable or context is lost.
- **Physics Ribbon Cursor & Audio-Reactive Waveform (`LineCursor` + `MusicExperience`)**
  - Fine-pointer-only `Float32Array` spring-chain canvas (`28` trails / `18` on `<= 4` CPU cores) with dirty-rectangle clearing and zero per-frame object allocations.
  - Root-layout `MusicProvider` with Web Audio API `AnalyserNode` (`fftSize: 1024`), gain fade-in/out, OS `MediaSession` controls, and audio-reactive cursor waveform when playing `/song_compressed_128k.mp3`.
- **Smooth Scrolling & Pinned Project Sequence (`HomeExperience`)**
  - Synchronizes `Lenis` smooth scrolling with `GSAP ScrollTrigger` via `gsap.ticker` and `gsap.matchMedia()` so desktop viewports (`>= 50rem`) pin and horizontally scrub the Projects track while narrower screens fall back seamlessly to a vertical stack.
- **Kinetic Micro-Interactions**
  - `FlickerText`: per-character GSAP opacity timelines automatically paused when off-screen or tab-hidden.
  - `Magnetic`: spring-driven pointer attraction using `motion/react` `useMotionValue` + `useSpring` (zero React re-renders on `pointermove`).
  - `TechGrid`: 36-tile periodic-element technology grid with category filtering, pointer spotlight, click-to-pin, and `aria-live` detail announcements.
  - `OutsideWork`: pointer-velocity-tilted floating preview on mouse devices and inline expandable cards for keyboard and touch users.
  - `ContactSection`: India-local IST clock, clipboard email copy with live status, dynamically loaded `RisingLines` particle horizon canvas (`ssr: false`), and footer links.
- **Technical SEO & Accessibility**
  - Server-rendered semantic HTML across Hero, About (including all Experience highlights), Projects, Stack, and Contact.
  - Next.js Metadata API, build-time Open Graph & Twitter card images (`next/og`), verified JSON-LD (`Person`, `WebSite`, `ProfilePage`, `CreativeWork`), `sitemap.ts`, `robots.ts`, skip-to-content link, `<noscript>` intro veil bypass, and WCAG 2.2 AA contrast and target sizing.

---

## Technology Stack

| Technology | Role | Why Chosen |
| --- | --- | --- |
| **Next.js 16.4.6** (App Router + Turbopack) | Framework, RSC, routing, metadata, OG images | Enables Server Component HTML delivery, static prerendering, `cacheComponents`, and built-in Metadata/OG generation. |
| **React 19.3.0** | UI runtime & RSC composition | Supports Server/Client boundary composition, `useSyncExternalStore` media subscriptions, and `react-dom` resource `preload`. |
| **TypeScript 5** | Static typing | Strict type safety across portfolio data, WebGL props, GSAP lifecycle refs, and geometry utilities. |
| **Tailwind CSS 4.3.3** | Styling | Utility-first styling with fluid `clamp()` sizing and responsive `@media` variants with minimal CSS output. |
| **GSAP 3.15.1** (`ScrollTrigger`) | Timelines & pinned horizontal scroll | Precise SVG `strokeDashoffset` sequencing (`SignatureStage`), character flicker, and responsive `gsap.matchMedia()` pinning. |
| **Lenis 1.3.28** | Smooth wheel scrolling | Integrates directly into `gsap.ticker` for synchronized scroll-driven animations. |
| **Motion 14.14.0** (`motion/react`) | Declarative gestures, springs & scroll parallax | Ergonomic `useScroll`, `useTransform`, `useSpring`, and `AnimatePresence` transitions without extra boilerplate. |
| **WebGL / 2D Canvas** | Custom shaders & particle/cursor effects | Lightweight raw GLSL (`DitherReveal`) and typed-array canvas loops (`LineCursor`, `RisingLines`) without heavy WebGL framework overhead. |

> **Note on unused dependencies:** `three`, `@react-three/fiber`, `@react-three/drei`, and `@types/three` remain in `package.json` from a retired 3D tech sphere iteration (`RubberSpheres.tsx`). They are not imported in `src/` and add **0 KB** to the production client bundle.

---

## Architecture

### Directory Structure

```text
├── public/                     # Static public assets served from / (hero-image.avif, eye.webp, song_compressed_128k.mp3, etc.)
├── src/
│   ├── types/
│   │   └── portfolio.ts        # Shared TypeScript interfaces (Project, Education, Experience, TechTool, etc.)
│   ├── data/
│   │   ├── site.ts             # Canonical SITE_URL, metadata copy, email, resume URL, nav & social links
│   │   ├── projects.ts         # Portfolio projects array
│   │   ├── about.ts            # Summary, education, and work experience data
│   │   ├── tech.ts             # 36 categorized technologies and notes
│   │   └── outside-work.ts     # Personal activities data
│   ├── hooks/
│   │   └── useMediaQuery.ts    # SSR-safe matchMedia & prefers-reduced-motion hook via useSyncExternalStore
│   ├── lib/
│   │   ├── signatureMath.ts    # Pure geometry, clamping, easing, and compositor transform math
│   │   └── seo.ts              # JSON-LD graph builder & XSS-safe serializer
│   ├── components/originkit/ui/
│   │   ├── dither-reveal.tsx   # WebGL Bayer-8 dither shader with visibility/hidden pause & fallback
│   │   └── rising-lines.tsx    # 2D Canvas horizon spark simulation (dynamically imported)
│   └── app/
│       ├── layout.tsx          # Root layout: Viewport, Metadata, StructuredData, MusicProvider, LineCursor
│       ├── page.tsx            # Homepage Server Component composing RSC sections inside HomeExperience
│       ├── globals.css         # Tailwind import & cursor/waveform styles
│       ├── opengraph-image.tsx # Build-time 1200x630 monochrome Open Graph PNG
│       ├── twitter-image.tsx   # Build-time 1200x630 monochrome Twitter card PNG
│       ├── robots.ts           # Dynamic robots.txt generation
│       ├── sitemap.ts          # Dynamic sitemap.xml generation
│       ├── error.tsx           # Route segment error boundary
│       ├── global-error.tsx    # Root layout error boundary
│       ├── not-found.tsx       # Custom 404 page
│       ├── blueprints/page.tsx # Secondary route (noindex while content is in progress)
│       ├── articles/           # Secondary routes (/articles & /articles/[slug], noindex while in progress)
│       └── components/
│           ├── home/           # HomeExperience orchestrator & readiness/scroll contexts
│           ├── layout/         # SubpageShell for secondary routes
│           ├── signature/      # signaturePaths.ts
│           ├── hero/           # HeroSection (RSC) + HeroArt (Client WebGL wrapper)
│           ├── about/          # AboutSection (RSC) + AboutMotion (Client accordion & parallax)
│           ├── projects/       # ProjectsSection (RSC)
│           ├── stack/          # StackSection (RSC) + TechGrid (Client interactive grid)
│           ├── outside-work/   # OutsideWork (Client pointer/keyboard activity list)
│           ├── contact/        # ContactSection (Client contact + lazy RisingLines)
│           ├── ui/             # ErrorBoundary
│           ├── FlickerText.tsx
│           ├── LineCursor.tsx
│           ├── Magnetic.tsx
│           ├── MusicExperience.tsx
│           ├── SignatureStage.tsx
│           ├── SiteHeader.tsx
│           ├── SocialLinks.tsx
│           └── StructuredData.tsx
└── tests/
    ├── signatureMath.test.mts  # Unit tests for signature geometry & transform math
    ├── dataIntegrity.test.mts  # Validation tests for centralized portfolio datasets
    └── portfolioBuild.test.mjs # SSR HTML, JSON-LD, route & SEO artifact verification tests
```

### Server vs. Client Architecture

```mermaid
flowchart TD
    L["RootLayout (Server Component)"] --> SD["StructuredData JSON-LD"]
    L --> MP["MusicProvider (Client)"]
    MP --> P["Home Page (Server Component)"]
    MP --> LC["LineCursor Canvas (Client)"]

    P --> HE["HomeExperience Shell (Client: GSAP, Lenis, SignatureStage, SiteHeader)"]
    HE -->|"children (Server-Rendered HTML)"| HERO["HeroSection (RSC)"]
    HE -->|"children (Server-Rendered HTML)"| ABOUT["AboutSection (RSC)"]
    HE -->|"children (Server-Rendered HTML)"| PROJ["ProjectsSection (RSC)"]
    HE -->|"children (Server-Rendered HTML)"| STACK["StackSection (RSC)"]
    HE -->|"children (Client Island)"| OUT["OutsideWork (Client)"]
    HE -->|"children (Client Island)"| CON["ContactSection (Client)"]

    HERO --> FT["FlickerText (Client)"]
    HERO --> SL["SocialLinks / Magnetic (Client)"]
    HERO --> HA["HeroArt / DitherReveal WebGL (Client)"]
    HA -->|"onReady signal"| HE

    ABOUT --> AM["AboutMotion: Parallax & Accordion (Client)"]
    STACK --> TG["TechGrid (Client)"]
    CON -->|"next/dynamic ssr:false when in view"| RL["RisingLines Canvas (Client)"]
```

- **Server/Client boundary:** `src/app/page.tsx` renders static sections (`HeroSection`, `AboutSection`, `ProjectsSection`, `StackSection`) as React Server Components and passes them as `children` to `HomeExperience` (`"use client"`). Only interactive leaves ship client JavaScript.
- **Loading & Readiness Strategy:** `HeroSection` calls `ReactDOM.preload("/hero-image.avif", { as: "image" })` so the browser begins fetching the WebGL texture immediately while `SignatureStage` draws `"sahil"`. If `heroReady` is still `false` after the stroke draw and `0.48s` hold, `SignatureStage` keeps the completed signature visible with a subtle breathing pulse until `HeroArt` signals readiness (or a `4.5s` safety timeout expires).
- **Dynamic Imports:** `RisingLines` in `ContactSection` is loaded via `next/dynamic(..., { ssr: false })` and mounted only when the IntersectionObserver approaches the Contact section and reduced motion is off.

---

## Component Documentation

| Component | Path | Responsibility & Lifecycle Notes |
| --- | --- | --- |
| **`SignatureStage`** | `src/app/components/SignatureStage.tsx` | Controls the single persistent signature SVG across `drawing` → `holding` → `transitioning` → `header` phases. Syncs callbacks via refs in `useEffect`, locks scroll only during active intro, switches to `role="button"` + `tabIndex={0}` in header mode, and cleans up GSAP timelines/scroll locks on unmount. |
| **`HomeExperience`** | `src/app/components/home/HomeExperience.tsx` | Provides `HeroReadinessContext` and `ScrollToTopContext`, initializes `Lenis` + `GSAP ScrollTrigger` (`gsap.context` + `gsap.matchMedia`) after `introComplete`, and manages `inert` state on client hydration only while the veil is active. |
| **`DitherReveal`** | `src/components/originkit/ui/dither-reveal.tsx` | Raw WebGL shader canvas. Supports `onReady`, pauses `rAF` via `IntersectionObserver` + `visibilitychange`, halts continuous rendering when `waveSpeed === 0`, and falls back to a monochrome `<img>` on WebGL unavailability or context loss. |
| **`AboutSection` / `AboutMotion`** | `src/app/components/about/` | Server wrapper renders section metadata and passes `hasPhoto` (checked via `fs.existsSync` on `public/about-photo.jpg`). `AboutMotion` handles scroll parallax and accordion toggling while keeping all experience bullet points in SSR HTML (`aria-hidden` + `inert` when collapsed). |
| **`TechGrid`** | `src/app/components/stack/TechGrid.tsx` | Interactive 12×3 grid (4-col on `< 50rem`) with category filtering, cached bounding rect spotlight, `aria-pressed` tile states, and `aria-live="polite"` announcement panel. |
| **`LineCursor`** | `src/app/components/LineCursor.tsx` | Active only on `(any-pointer: fine)` devices. Renders spring-trail physics on 2D canvas and swaps pointer cursor for `AudioWaveform` while music plays. |
| **`MusicExperience`** | `src/app/components/MusicExperience.tsx` | Root-level audio state + lazy Web Audio `AnalyserNode` graph (`createMediaElementSource` only after context resumes), prewarming on button hover/focus (skipped when `navigator.connection.saveData` is set). |

---

## Getting Started

This project uses **npm** (`package-lock.json`).

### Prerequisites

- Node.js `>= 20` (tested on Node `v22.23.1`)
- npm `>= 10`

### Commands

```bash
# Install dependencies
npm install

# Run local development server (Turbopack)
npm run dev

# Run ESLint
npm run lint

# Run TypeScript type check
npm run typecheck

# Build for production
npm run build

# Run production server locally
npm run start

# Run automated unit & SSR build verification tests (run after npm run build)
npm test
```

---

## Configuration

### Environment Variables

No secrets or external API keys are required. You can optionally configure the canonical deployment origin:

```bash
# Used for canonical links, Open Graph URLs, sitemap.xml, robots.txt, and JSON-LD
NEXT_PUBLIC_SITE_URL=https://sahilpoonia.dev
```

If omitted, `src/data/site.ts` defaults to `https://sahilpoonia.dev`.

### `next.config.ts`

- `cacheComponents: true` & `partialPrefetching: true` (Next.js 16 Cache Components / Partial Prerendering)
- `images.formats: ["image/avif", "image/webp"]`
- `poweredByHeader: false`
- `turbopack.rules` for `@tailwindcss/turbopack`

---

## Customization

- **Personal info, email, resume & social links:** Edit `src/data/site.ts` and `src/data/about.ts`.
- **Portrait image:** Place `about-photo.jpg` inside `/public` (`public/about-photo.jpg`). `src/app/page.tsx` detects the file automatically and replaces the `"Portrait coming soon"` frame with an optimized `next/image`.
- **Projects:** Edit `PROJECTS` in `src/data/projects.ts`.
- **Tools / Tech Stack:** Edit `TECH_TOOLS` and `TECH_CATEGORIES` in `src/data/tech.ts`.
- **Outside Work:** Add items or `image` paths in `src/data/outside-work.ts`.
- **Hero artwork / WebGL parameters:** Pass props (`ditherStyle`, `dotSize`, `revealRadius`, `waveSpeed`, `image`) to `<DitherReveal />` in `src/app/components/hero/HeroArt.tsx`.
- **Handwritten signature SVG paths:** Adjust Bezier path strings in `src/app/components/signaturePaths.ts` and geometry ratios in `src/lib/signatureMath.ts`.
- **Background music:** Replace `public/song_compressed_128k.mp3` and update `TRACK` metadata in `src/app/components/MusicExperience.tsx`.
- **SEO & JSON-LD:** Edit `SITE_DESCRIPTION`, `SITE_TITLE`, and `SITE_URL` in `src/data/site.ts`, page metadata in `src/app/layout.tsx` / `src/app/page.tsx`, and schema graph mapping in `src/lib/seo.ts`.

---

## Performance

- **Server-first HTML:** Moving static hero, about, projects, and stack markup out of a root `"use client"` page ensures content renders directly in SSR HTML without waiting for client hydration.
- **Lazy Canvas Loading:** `RisingLines` (`ContactSection`) is dynamically imported with `{ ssr: false }` and mounted only when near the viewport and reduced motion is off.
- **Idle & Off-Screen Loop Pausing:** `DitherReveal`, `RisingLines`, and `FlickerText` pause their `requestAnimationFrame` / GSAP loops via `IntersectionObserver` and `visibilitychange`, preventing off-screen CPU/GPU burn.
- **Zero-Reflow Pointer Effects:** `Magnetic`, `TechGrid`, and `OutsideWork` cache bounding boxes on `pointerenter` and update via `MotionValue` / CSS custom properties instead of triggering React re-renders or layout reflows on every `pointermove`.
- **Zero Font CLS:** Preserves system `Arial, Helvetica, sans-serif` typography with zero webfont network latency or layout shift.

---

## Accessibility

- Targets **WCAG 2.2 AA** across keyboard navigation, contrast, semantics, and motion sensitivity:
  - Skip-to-main-content link (`#main-content`) in `SiteHeader`.
  - Header signature switches to `role="button"` with `tabIndex={0}`, `Enter`/`Space` handling, and visible focus outlines once settled in the navbar.
  - Background `inert` is applied strictly client-side while the intro veil is active (never in SSR HTML), paired with a `<noscript>` fallback so no visitor or crawler is ever trapped.
  - Muted monochrome grays (`#8a8a8a` / `#999` / `#aaa`) meet contrast requirements against `#000` / `#050505` / `#111`, and compact footer/copy buttons expand hit areas to `>= 24px`.
  - Respects `prefers-reduced-motion: reduce` across `SignatureStage`, `DitherReveal`, `FlickerText`, `Magnetic`, `LineCursor`, `AboutMotion`, `TechGrid`, `OutsideWork`, `ContactSection`, and `Lenis`.

---

## SEO

- **Metadata API:** Configured in `src/app/layout.tsx` and `src/app/page.tsx` with canonical URL, Open Graph, Twitter cards, and robots directives.
- **Generated Social Cards:** `src/app/opengraph-image.tsx` and `src/app/twitter-image.tsx` render static `1200×630` PNG cards at build time via `next/og`.
- **Structured Data:** `src/app/components/StructuredData.tsx` emits XSS-safe JSON-LD covering `Person`, `WebSite`, `ProfilePage`, and `CreativeWork` project items built from verified data in `src/data/`.
- **Crawlability:** `src/app/robots.ts` and `src/app/sitemap.ts` generate `/robots.txt` and `/sitemap.xml`. Placeholder routes (`/blueprints`, `/articles`, `/articles/[slug]`) explicitly set `robots: { index: false, follow: true }` while returning HTTP `200`.

---

## Deployment

Deploy directly on **Vercel** or any Node.js host supporting Next.js 16 App Router (`npm run build && npm run start`).

1. Set `NEXT_PUBLIC_SITE_URL` to your production domain in deployment environment settings.
2. Verify external asset availability (such as the Google Drive resume link in `src/data/site.ts`).
3. Ensure `public/about-photo.jpg` is committed before building when ready to display the portrait.

---

## Credits

- [Next.js](https://nextjs.org/) & [React](https://react.dev/)
- [Tailwind CSS](https://tailwindcss.com/)
- [GSAP](https://gsap.com/)
- [Lenis](https://lenis.darkroom.engineering/)
- [Motion](https://motion.dev/)
- Originkit UI primitives (`DitherReveal`, `RisingLines`) adapted locally in `src/components/originkit/ui/`
