# Dara

Dara is a Persian-first, RTL personal finance web app. The repository contains the Phase 0 setup, Phase 1 design system, and Phase 2 app shell; real product workflows and financial features are not implemented yet.

## Stack

Next.js App Router, React, strict TypeScript, Tailwind CSS v4, shadcn/ui, Radix UI, next-themes, Vazirmatn, Zod, React Hook Form, date-fns-jalali, Vitest, Playwright, ESLint, and Prettier. Deployment is planned for Vercel; Supabase is out of scope for the app shell.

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

## App shell

The app shell wraps the 11 placeholder routes in the `(app)` route group. `/` redirects to `/dashboard` until authentication gates it in Phase 7. The mobile menu, active navigation state, topbar, and page states are part of the shell; page-specific product UI is deferred to Phases 3 and 4.

- `src/app/(app)/layout.tsx` — shared app shell layout and route-group boundary.
- `src/components/layout` — sidebar, topbar, responsive shell, and shared placeholder page.
- `src/config/navigation.ts` — single source for sidebar labels, URLs, icons, and order.
- `src/lib/mock/current-user.ts` — clearly marked placeholder user identity, to be replaced in Phase 7.
- `src/app/(app)/loading.tsx` and `error.tsx` — shell loading and recovery states; `src/app/not-found.tsx` — Persian 404.

Search, notifications, and logout are visual placeholders only. No authentication or financial behavior is implemented.

## Structure

- `src/app` — App Router layouts, styles, and routes.
- `src/components/ui` — shadcn-style primitives (form controls, overlays, cards, and more).
- `src/components/dara` — reusable Dara presentation components and the design-system showcase.
- `src/components/layout` — shared app shell and placeholder page components.
- `src/features` — future product domains.
- `src/lib/format` — Persian number, Toman, and Jalali date display helpers; `src/lib/money` is reserved for Phase 5.
- `tests/unit` and `tests/e2e` — Vitest and Playwright tests.
- `docs/PRODUCT.md` — source product specification; `PROJECT_STATUS.md` tracks implementation status.
- `design/references` — supplied brand board and UI reference screenshots.
