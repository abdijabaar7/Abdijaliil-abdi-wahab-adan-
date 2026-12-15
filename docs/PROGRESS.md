# Project Progress Log

## 2026-12-12 — Phases 0–9 Completed (Local & Test-Verified)
- Read `Dr_Abdijalil_Codex_Master_Development_Specification.docx` and extracted/inspected all 11 Stitch screens + `dr._abdijalil_design_system.md`.
- Bootstrapped `dr-abdijalil/` with Next.js `16.5.1`, React `19.3.1`, TypeScript strict mode, Tailwind CSS v4, ESLint, Vitest, and Playwright.
- Implemented complete Light/Dark theme tokens (`#0A8281`, `#1EA1A0`, `#EAF7F7`, `#C2EAED`, `#9CD8D9`, `#6BADB2`, `#061A1B`, `#0B292A`, `#F4FAFA`, `#FFFFFF`) and EN/SO bilingual routing (`/[locale]`, `src/proxy.ts`).
- Built all public pages (`/[locale]`, `/about`, `/expertise`, `/treatments`, `/anatomy`, `/testimonials`, `/booking`, `/contact`) and `/admin/login` + `/admin/dashboard`.
- Built Three.js / React Three Fiber `SkeletonCanvas` + `AnatomyExplorer` with Anterior/Posterior camera presets, OrbitControls, raycasting highlight, keyboard 8-region selector, and accessible fallback using extracted `skeleton-preview-fallback.png`.
- Replaced 4 unreachable Google-auth-gated `lh3.googleusercontent.com` placeholder URLs with crisp local SVG placeholders (`doctor-portrait-placeholder.svg`, `clinic-environment-placeholder.svg`, `consultation-room-placeholder.svg`, `biomechanics-placeholder.svg`).
- Authored PostgreSQL migration `supabase/migrations/202612120001_initial_schema.sql` with `btree_gist` overlap exclusion constraint, 11 RLS-enabled tables, `private.is_active_admin()` helper, and demo-only `supabase/seed/seed.sql`.
- Verified `npm run lint`, `npx tsc --noEmit`, `npm run test` (12/12 unit tests), `npm run build` (31 routes), and running Playwright E2E suite on `localhost:3000`.

## 2026-12-15 — Code Audit & Fixes
- **Booking form date**: default date was hard-coded to `2026-12-15`; now defaults to the next open clinic day (Mogadishu time) and the date picker blocks past days (`min`).
- **Server-side booking guard** (`getBookingWindowError` in `src/features/appointments/slots.ts`): `/api/appointments` now rejects past slots (`PAST_SLOT`), Fridays (`CLOSED_DAY`, clinic is Sat–Thu) and times outside the clinic slot list (`INVALID_SLOT`). `/api/appointments/slots` marks those slots unavailable.
- **Service validation**: `serviceId` must be one of the 4 bookable services.
- **Admin login rate limit**: 8 attempts / 5 min per IP (`429`).
- **Error handling**: slot lookup and site-settings save no longer silently ignore Supabase errors.
- **Hydration error (React #418) on every page in dark mode**: `ThemeProvider` now reads the theme via `useSyncExternalStore`.
- Tests: 16/16 unit tests (new `tests/unit/booking-window.test.ts`); e2e booking test now avoids Friday dates.
