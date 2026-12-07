# Dara

Dara is a Persian-first, RTL personal finance web app. This repository is at Phase 0: project setup only; product capabilities are not implemented yet.

## Stack

Next.js App Router, React, strict TypeScript, Tailwind CSS v4, shadcn/ui, Vazirmatn, Zod, React Hook Form, Vitest, Playwright, ESLint, and Prettier. Deployment is planned for Vercel; Supabase is out of scope for this phase.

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

## Structure

- `src/app` — App Router layout, styles, and the placeholder home page.
- `src/components/ui` — shadcn-style UI primitives; currently only Button.
- `src/components/layout` — future layout components.
- `src/features` — future product domains.
- `src/lib` — shared utilities; `src/lib/money` is reserved for a later phase.
- `tests/unit` and `tests/e2e` — Vitest and Playwright smoke tests.
- `docs/PRODUCT.md` — source product specification; `PROJECT_STATUS.md` tracks implementation status.
- `design/references` — future visual references.
