# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

@AGENTS.md

## Project

Arcade Vault: platform to play games online and compete for the highest score. Docs/README are in Spanish.

Current state: untouched Create Next App scaffold (`app/layout.tsx`, `app/page.tsx`); no game, score or persistence code yet.

## Workflow: Spec Driven Design

The README mandates spec-first development using the `/spec` and `/spec-impl` skills from https://github.com/Klerith/fernando-skills (install: `npx skills@latest add Klerith/fernando-skills`). Write the spec before implementing a feature.

## Commands

```bash
npm run dev      # dev server, http://localhost:3000
npm run build    # production build
npm run start    # serve the build
npm run lint     # ESLint (flat config); single file: npm run lint -- app/page.tsx
npx next typegen && npx tsc --noEmit   # typecheck; typegen creates route types such as LayoutProps
```

No test runner is configured.

## Architecture notes

- Next.js 16 App Router, React 19, TypeScript strict. `@/*` maps to the repo root.
- `next.config.ts` enables `cacheComponents` and `partialPrefetching`. This changes the rendering model: data fetching is dynamic by default, caching is opt-in with `use cache` / `cacheLife` / `cacheTag`, pages are partially prerendered, the `runtime` segment config is unsupported, and `<Activity>` preserves component state across client navigations (relevant for game loops, timers and listeners). Docs: `node_modules/next/dist/docs/app/api-reference/config/next-config-js/`.
- Tailwind CSS v4 runs through `@tailwindcss/turbopack` as a Turbopack loader rule in `next.config.ts`, not through PostCSS. There is no `tailwind.config.*`; theme tokens live in `@theme` in `app/globals.css`.
