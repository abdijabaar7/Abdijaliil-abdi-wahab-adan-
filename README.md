# Dr. Abdijalil Abdiwahab Adan — Orthopaedic & Trauma Care Portfolio and Clinical Portal

Bilingual (**English** / **Somali**) personal medical portfolio, interactive 3D anatomy viewer, patient appointment booking workflow, and secure clinical administration portal for **Dr. Abdijalil Abdiwahab Adan** (Medical Doctor | Orthopaedics & Trauma Care, Mogadishu, Somalia).

> **Design Baseline:** Approved Teal / Hybrid Premium 3D Direction (`dr._abdijalil_design_system.md` & 11 Stitch reference screens).

## Tech Stack

- **Framework:** Next.js (App Router, TypeScript strict mode, `src/` directory)
- **Styling:** Tailwind CSS v4 mapped to Stitch Design System tokens (Light & Dark themes)
- **Localization:** Bilingual `en` / `so` (`/[locale]/...` routing + shared typed dictionaries across public & admin routes)
- **3D Anatomy:** Three.js + React Three Fiber + Drei (client-only dynamic import) with `/models/human-skeleton-v1.glb` support & accessible static fallback
- **Motion:** GSAP + ScrollTrigger with `prefers-reduced-motion` compliance
- **Validation:** Zod + React Hook Form (client & server validation)
- **Database / Auth / Storage:** Supabase (PostgreSQL + RLS + SSR Auth + Storage)
- **Testing:** Vitest + React Testing Library (unit/component) & Playwright (E2E)

## Getting Started

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Configure environment variables:**
   Copy `.env.example` to `.env.local` and fill in your credentials when ready:
   ```bash
   cp .env.example .env.local
   ```
   Never commit `.env.local` or expose `SUPABASE_SERVICE_ROLE_KEY` to the browser.

3. **Run development server:**
   ```bash
   npm run dev
   ```

4. **Quality & test commands:**
   ```bash
   npm run lint
   npx tsc --noEmit
   npm run test
   npm run test:e2e
   npm run build
   ```

## Environment Variables

| Variable | Exposure | Purpose |
| --- | --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Public | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Public | Supabase anon/publishable key |
| `SUPABASE_SERVICE_ROLE_KEY` | Server-only | Elevated server operations (never exposed to browser) |
| `NEXT_PUBLIC_SITE_URL` | Public | Canonical site URL for metadata, Open Graph, and sitemap |
| `NEXT_PUBLIC_SKELETON_MODEL_URL` | Public | Path or approved host URL for `human-skeleton-v1.glb` |
| `ENABLE_LOCAL_DEMO_MODE` | Server/Dev | Enables local demo store when Supabase credentials are not yet configured |

## Database & Migrations

SQL migrations live in `supabase/migrations/` and demo-only seeds live in `supabase/seed/`.
Review migrations carefully before applying to any remote Supabase project.

## Documentation

- `docs/IMPLEMENTATION_PLAN.md` — Phase-by-phase build plan and checklist
- `docs/DECISIONS.md` — Architecture decision records
- `docs/PROGRESS.md` — Continuous milestone log
- `docs/ARCHITECTURE_AND_HANDOVER.md` — Architecture, ERD, deployment, backup/restore, and acceptance matrix
