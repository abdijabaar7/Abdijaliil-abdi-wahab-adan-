# Architecture & Engineering Decisions

## ADR-001: Next.js 16 App Router + Tailwind CSS v4 Token Mapping
- **Context:** `create-next-app@latest` installed Next.js `16.5.1`, React `19.3.1`, and Tailwind CSS `4.3.3`.
- **Decision:** Use Tailwind v4 `@theme` in `src/app/globals.css` backed by semantic CSS custom properties (`--color-surface`, `--color-on-surface`, etc.) toggled via `.dark` on `<html>`, mirroring every color, font-size, radius, spacing, and transition token from `dr._abdijalil_design_system.md` and the Stitch HTML `tailwind.config`.
- **Consequence:** Zero runtime Tailwind CDN dependency; full Light/Dark parity via `.dark` class and CSS variables without duplicating colors.

## ADR-002: Next.js `cacheComponents` Disabled for Dynamic SSR Auth & Locale Routing
- **Context:** `create-next-app` enabled `cacheComponents: true` and `partialPrefetching: true` by default in Next 16.5.1.
- **Decision:** Keep `cacheComponents` disabled in `next.config.ts` until all Supabase SSR cookie-reading routes and middleware locale handling are stabilized, avoiding PPR prerender bailouts on authenticated `/admin` and dynamic booking availability checks.
- **Consequence:** Standard predictable Next.js App Router SSR/ISR behavior across public and protected routes.

## ADR-003: Locale Routing Strategy (`/[locale]` with `en` Default and `so` Parity)
- **Context:** English (`en`) and Somali (`so`) parity is required across all public and admin routes while preserving current route on switch.
- **Decision:** Use `src/app/[locale]/...` for all public pages with middleware redirecting `/` -> `/en` (or saved cookie preference), and shared typed dictionaries in `src/messages/en.ts` and `src/messages/so.ts`. Admin routes under `/admin` also support the same bilingual dictionary hook (`useLocale` / cookie-backed locale switcher) so switching EN/SO works everywhere.
- **Consequence:** Clean SEO-friendly localized URLs (`/en/...`, `/so/...`), `hreflang`/canonical support, and zero hardcoded UI copy.

## ADR-004: Honest Placeholder & Data Integrity Policy
- **Context:** Owner has not yet finalized biography details, university/hospital names, clinic address, phone/WhatsApp, working hours, or consented patient testimonials.
- **Decision:** Use only owner-provided profile details (`Dr. Abdijalil Abdiwahab Adan`, `Orthopaedics & Trauma Care`, `Mogadishu, Somalia`, and owner-claimed metrics `1,000+`, `2+`, `4.5/5` flagged for launch verification). All unconfirmed fields display explicit `[Editable Placeholder]` or `Sample Placeholder` labels and remain editable via Admin CMS / database tables.

## ADR-005: Genuine 3D Anatomy Architecture & Honest GLB Asset Handling
- **Context:** Stitch screens include a static holographic skeleton PNG placeholder (`skeleton-preview-fallback.png`) and specify `/models/human-skeleton-v1.glb` with React Three Fiber.
- **Decision:** Build the full Three.js / React Three Fiber (`@react-three/fiber` + `@react-three/drei`) interactive viewer with dynamic client-only import, Anterior/Posterior camera presets, 360° orbit controls with damping, zoom, raycast mesh selection + highlight, smooth focus transitions, and a keyboard-accessible region selector. Check for `/public/models/human-skeleton-v1.glb` at runtime/build time; if the licensed GLB asset is not yet supplied by the owner, render an explicit, honest interactive fallback stage using the extracted Stitch visual preview + interactive 3D-ready hotspot rig and mark the real GLB asset requirement as blocked pending owner-approved model/license.

## ADR-006: Supabase + Local Resilient Storage Adapter for Unconfigured Environments
- **Context:** No Supabase URL/anon/service-role credentials are present in the workspace yet.
- **Decision:** Implement full Supabase SSR (`@supabase/ssr`, `@supabase/supabase-js`) clients, SQL migrations, RLS policies, and API/server actions, while cleanly guarding missing env vars with a clearly labeled local/demo fallback mode for development & automated E2E tests (and never leaking secrets or faking remote database persistence).
