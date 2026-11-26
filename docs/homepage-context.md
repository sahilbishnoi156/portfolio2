# Homepage context for future sessions

Read this alongside the current source before making homepage changes. The source is authoritative if this document and the implementation differ.

## Purpose and design direction

This is Sahil Poonia's personal portfolio, aimed at software engineering hiring teams. The copy should describe a full-stack developer looking for a company role, not pitch freelance services.

The visual language is strictly monochrome: near-black surfaces, white primary text, muted gray secondary text, fine borders, generous negative space, oversized uppercase typography, and subtle grids or gradients. The signature is cursive and hand-drawn, providing the main contrast to the geometric layout. Keep the visual hierarchy simple and avoid adding unrelated color or decorative UI.

Sizing is primarily responsive, using Tailwind utilities and CSS `clamp()` values. Existing breakpoints at `50rem` and `36rem` drive the tablet/mobile layouts. Prefer those patterns when adjusting the homepage.

## Stack and route architecture

- Next.js **16.4.6** App Router, React **19.3.0**, TypeScript, and Tailwind CSS **4.3.3**.
- The homepage is a single client component in [`src/app/page.tsx`](../src/app/page.tsx). It owns the sections, navigation, scroll behavior, reduced-motion preference, and client-side animation setup.
- [`src/app/layout.tsx`](../src/app/layout.tsx) supplies document metadata, global styles, the persistent music provider, and the global cursor effect.
- [`src/app/data.ts`](../src/app/data.ts) contains the project-card data. The rendered technology list is maintained in `TechGrid.tsx`; an older `tech` array remains in `data.ts` but is not used by the current page.
- [`src/app/globals.css`](../src/app/globals.css) imports Tailwind and holds global scrolling, waveform animation, and custom-cursor styles. Most page layout and appearance live in Tailwind classes in the TSX files.
- [`src/components/originkit/ui/`](../src/components/originkit/ui/) contains local motion components, including the page's `dither-reveal` and `rising-lines` effects.
- [`src/app/components/`](../src/app/components/) contains the page's section and interaction components, including `AboutSection`, `TechGrid`, `OutsideWork`, and `ContactSection`.
- [`public/`](../public/) stores browser-served assets. The hero currently uses `/hero-image.png`; `/song.mp3` is the local music source. `creation-hands.png` is also present but is not the current hero source.

The project is intentionally client-heavy because its main experience depends on browser APIs, GSAP, Lenis, canvas, and pointer input. Three.js and React Three Fiber remain dependencies, and `RubberSpheres.tsx` remains in the source tree, but the current page renders `TechGrid` instead and does not load the old 3D component. React Three Fiber 9.8.2 internally constructs the deprecated `THREE.Clock`; avoid reintroducing that component until the dependency has migrated to `THREE.Timer`.

## Homepage structure

The page is one scrolling route with these sections:

1. **Hero** — location eyebrow, accessible hidden name heading, animated “I'm a full-stack developer.” heading, short role-focused description, resume download link, four social icons, and a full-height monochrome image reveal. The image is absolutely positioned so it does not determine the copy column's layout; on narrow screens a dark gradient keeps text legible.
2. **About** — biography lines animate in from alternating sides, with reduced-motion text fallback; a facts grid sits beside a sticky grayscale portrait.
3. **Projects** — one overview panel plus four data-driven project cards. Card previews are CSS mockups, not screenshots or live project embeds.
4. **Tools I use** — a 36-entry interactive grid with category filters, a live detail panel, hover/focus previews, and click-to-pin behavior.
5. **Outside work** — a keyboard- and touch-accessible list of five activities, with a pointer-following photo on hover-capable devices and inline expandable photos otherwise.
6. **Contact** — hiring-oriented email CTA, copy-email action, India-local time indicator, rising-lines background, and footer links.

The header is fixed. It contains the signature brand anchor, a music control, and in-page links to About, Work, and Contact. Its glass background, border, and shadow are enabled after the page scrolls more than 24px.

On wider screens, the project cards form a pinned horizontal sequence controlled by GSAP ScrollTrigger. At `50rem` and below, the section returns to a normal vertical list. Scroll-triggered reveal animations also start after the signature intro completes.

## Key components and interactions

### Signature — `src/app/components/SignatureStage.tsx`

- Renders one persistent SVG signature; it is not duplicated to fake the transition.
- On the first visit in a browser tab session, it writes “Sahil” on the black intro screen, glides directly into `#signature-header-anchor`, then writes “Poonia”.
- The intro uses `sessionStorage` key `portfolio-signature-intro-played`. Later loads in that session show the completed signature in the navbar instead of replaying the intro. Reduced-motion preference also skips the intro.
- Scrolling is locked during the intro. The page and header remain `inert` until it completes; Lenis and section animations are then initialized.
- The completed signature loops in the navbar, with a three-second initial delay and repeat delay. Clicking it returns the page to the top.
- Keep the header anchor in `page.tsx` in sync with navbar layout. It is the target rectangle used to position and scale the SVG.

### Audio and cursor

- [`MusicExperience.tsx`](../src/app/components/MusicExperience.tsx) owns a React context and one root-layout audio element using `/song.mp3`. Playback only starts after the user activates the control; pausing does not reset playback position.
- The provider is mounted in the root layout so audio state survives internal App Router navigation.
- The five-bar waveform appears immediately before About in the navbar. It follows actual audio playback events, displays loading/error status accessibly, and respects reduced motion.
- [`LineCursor.tsx`](../src/app/components/LineCursor.tsx) owns the canvas cursor trail and the playback-only waveform cursor. On fine pointers the ordinary cursor is hidden while music plays and replaced by the waveform; the existing trail remains active and becomes a continuous wave while playing. Coarse/touch pointers do not get the custom cursor.
- Global cursor and waveform animation styles are in `globals.css`.

### Other motion components

- [`FlickerText.tsx`](../src/app/components/FlickerText.tsx) flickers individual heading characters on independent, repeating GSAP timelines. It provides a single screen-reader text alternative and stops the decorative animation for reduced motion.
- [`SocialLinks.tsx`](../src/app/components/SocialLinks.tsx) renders GitHub, LinkedIn, X, and LeetCode links. Each icon is wrapped in [`Magnetic.tsx`](../src/app/components/Magnetic.tsx), which only responds to mouse pointers and respects reduced motion.
- [`TechGrid.tsx`](../src/app/components/TechGrid.tsx) owns the current categorized technology list; its detail panel announces changes with `aria-live`.
- [`OutsideWork.tsx`](../src/app/components/OutsideWork.tsx) adapts its activity previews for mouse, keyboard, and touch.
- [`ContactSection.tsx`](../src/app/components/ContactSection.tsx) owns the contact footer and renders `rising-lines` only while the section is visible (and motion is allowed).
- `dither-reveal.tsx` renders the hero artwork with a local WebGL shader and pointer reveal.

## Content to verify before publishing

- Social profile URLs are configured in `SocialLinks.tsx` and repeated in `ContactSection.tsx`; keep both lists in sync when changing profiles.
- The hero and contact resume links download the Google Drive file with ID `1S0CW7B-gdtEskTtUwHtRT_-R2OBvfCh7`. Ensure its sharing permissions allow visitors to access it.
- The public contact address is `sahilpooniacorp@gmail.com`.
- Project names, descriptions, and years are local data in `data.ts`; technology entries are in `TechGrid.tsx`.
- `AboutSection.tsx` expects `/about-photo.jpg`, which is not currently present in `public/`.
- The five activity rows in `OutsideWork.tsx` use placeholders until their `image` paths are supplied.

## Accessibility and responsive behavior

- Keep semantic section headings, visible focus styles, accessible labels for icon-only links and controls, and the screen-reader-only text/list alternatives.
- Preserve `prefers-reduced-motion` behavior. The preference is subscribed to in `page.tsx`; related components either use static alternatives or disable decorative animation.
- Keep category filters, tool tiles, and activity rows keyboard-operable; retain the detail panel's live announcement and inline touch/keyboard image behavior.
- The custom cursor is decorative and pointer-events-none; never use it as the only way to interact with controls. Touch input keeps native touch behavior.
- Keep the mobile layouts in mind when changing hero image layering, header spacing, project cards, or typography. Prefer the existing `clamp()` sizing and `max-[50rem]` / `max-[36rem]` variants over fixed viewport-specific dimensions.

## Editing guidance for AI agents

- Read the current component and inspect `git status` before editing. The worktree can contain in-progress changes; preserve unrelated user edits.
- Keep the homepage in its existing App Router structure and use the local data arrays for portfolio content.
- Before changing Next.js APIs or conventions, read the matching guide under `node_modules/next/dist/docs/`. The version in this repo may differ from general Next.js examples.
- `AGENTS.md` contains a Next.js-generated instruction block. Do not remove or rewrite that generated block.
- Keep changes focused, preserve the monochrome theme and reduced-motion behavior, and verify with `npm run lint` and `npm run build` when code changes warrant it.
