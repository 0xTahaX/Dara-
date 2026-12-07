# Dara

Dara is a Persian-first, RTL personal finance web app. The repository currently contains the Phase 0 setup and Phase 1 design system; product workflows and financial features are not implemented yet.

## Stack

Next.js App Router, React, strict TypeScript, Tailwind CSS v4, shadcn/ui, Radix UI, next-themes, Vazirmatn, Zod, React Hook Form, date-fns-jalali, Vitest, Playwright, ESLint, and Prettier. Deployment is planned for Vercel; Supabase is out of scope for this phase.

## Run locally

```sh
pnpm install
pnpm dev
```

## Scripts

- `pnpm dev` — start the development server.
- `pnpm build` / `pnpm start` — create and serve a production build.
- `pnpm lint` — run ESLint.
- `pnpm typecheck` — run TypeScript without emitting files.
- `pnpm test` — run unit tests with Vitest.
- `pnpm test:e2e` — run Playwright browser tests (install a browser first with `pnpm exec playwright install chromium`).
- `pnpm format` — format repository files with Prettier.

## Design system

Design tokens live in `src/app/globals.css` as Tailwind v4 theme variables and CSS variables for both dark and light themes. `next-themes` persists the selected class-based theme; dark is the default. Base shadcn-style primitives live in `src/components/ui`, reusable Dara components live in `src/components/dara`, and display-only Persian/Jalali formatters live in `src/lib/format`. Visit `/design-system` to review the internal showcase; remove or protect this route before production.

## Structure

- `src/app` — App Router layout, styles, and the placeholder home page.
- `src/components/ui` — shadcn-style primitives (form controls, overlays, cards, tables, and more).
- `src/components/dara` — reusable Dara presentation components and the design-system showcase.
- `src/components/layout` — reserved for a later app-shell phase.
- `src/features` — future product domains.
- `src/lib/format` — Persian number, Toman, and Jalali date display helpers; `src/lib/money` is reserved for Phase 5.
- `tests/unit` and `tests/e2e` — Vitest and Playwright smoke tests.
- `docs/PRODUCT.md` — source product specification; `PROJECT_STATUS.md` tracks implementation status.
- `design/references` — the supplied brand board and eight UI reference screenshots.
