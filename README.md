# Sahil Poonia — Portfolio

A single-page portfolio for a full-stack developer seeking a software engineering role. The experience is intentionally monochrome, motion-led, and responsive.

## Run locally

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). Useful checks:

```bash
npm run lint
npm run build
```

There is no test script configured in `package.json`.

## Homepage guide

See [docs/homepage-context.md](docs/homepage-context.md) before making substantial homepage changes. It describes the section structure, visual system, component responsibilities, accessibility behavior, and current content placeholders.

The route is implemented in [src/app/page.tsx](src/app/page.tsx). Shared providers and global effects are set up in [src/app/layout.tsx](src/app/layout.tsx).
