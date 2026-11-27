# How much of the frontend is Next.js?

Measured from the actual source (`frontend/`, 25 TypeScript/TSX files, ~97k characters; see method below).

| Measure | Result |
|---|---|
| Files that depend on Next.js (an App Router `page.tsx`/`layout.tsx`, or an import from `next/*`) | **13 of 25 files = 52%** |
| Share of frontend code (by size) in those files | **≈ 74%** |
| App Router `page.tsx`/`layout.tsx` files alone | 9 files ≈ 68% of code by size |
| Lines that directly call a Next.js API (`next/link`, `useRouter`, `useSearchParams`, `dynamic()`, `metadata`, `Suspense`) | ≈ 4% of lines |

**Plain reading:** Next.js provides the *structure* of the app (routing, layouts, bundling, static build), so about half the files and roughly three quarters of the code sit inside Next-managed files. But the *logic* inside is almost all ordinary React: only about 4% of lines use a Next-specific API. If you must quote one number: **Next.js is used in ~50% of files / ~74% of code by volume, and ~4% of lines call Next-specific APIs.**

## Features used
- **App Router** (`app/`): 8 routes (`/`, `/report`, `/track`, `/login`, `/about`, `/admin/dashboard`, `/inspector/dashboard`, `/ward/dashboard`).
- **Root layout** (`app/layout.tsx`): shared `<html>/<body>`, global CSS, `metadata` and `viewport` exports.
- **File-based routing** + nested route folders.
- **Client Components:** 15 of 22 UI files (68% of files, 93% of UI code by size) use `'use client'`. Dashboards, report wizard, maps, forms need browser state/APIs.
- **Server Components:** 7 UI files (`app/layout.tsx`, `app/about/page.tsx`, Footer, PublicShell, Badges, Timeline, Legend) = 7% of UI code.
- **`next/link`** (client-side navigation), **`next/navigation`** (`useRouter`, `useSearchParams`), **`next/dynamic`** with `ssr: false` (Leaflet maps, which need `window`), **`<Suspense>`** around `useSearchParams` on `/track`.
- **SSG:** all 9 routes are prerendered as static HTML at build time (`next build` shows ○ Static for every route).
- Next.js toolchain: SWC compile, code-splitting per route, TypeScript, Tailwind/PostCSS integration.

## Features NOT used
Server-side rendering per request (no route is dynamic) · server-side data fetching (all data is fetched in the browser from the Express API) · Middleware (`middleware.ts`) · Route Handlers / `app/api` (the API is the separate Express backend by design) · Server Actions · `next/image` (images are on the API origin; `<img>` is used) · `next/font` (Google Font via CSS) · ISR/revalidation · `loading.tsx` / `error.tsx` / `not-found.tsx` conventions · parallel/intercepting routes.

Consequence: dashboards render a loading state then fetch client-side, and route protection is enforced by the API (and a client redirect), not by Next middleware, because the JWT is held in browser storage with an httpOnly session cookie that belongs to the API origin.

## Method
Script counted non-whitespace characters per file. "Depends on Next" = file name is `page.tsx`/`layout.tsx` or it contains `from 'next…'`. Client/server = presence of `'use client'` as the first statement. Percentages exclude config files (`next.config.mjs`, Tailwind/PostCSS config) and CSS. "By size" is used instead of line counts because many lines in this codebase are very long.
