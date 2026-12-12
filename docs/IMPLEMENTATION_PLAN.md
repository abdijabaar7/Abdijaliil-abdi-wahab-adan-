# Implementation Plan — Dr. Abdijalil Portfolio & Clinical Portal

Governing specification: `Dr_Abdijalil_Codex_Master_Development_Specification.docx` (Design Baseline v1.0 — Approved Teal / Hybrid Premium 3D Direction).  
Visual source of truth: `stitch_reference/stitch_orthopaedic_portfolio_patient_portal/` (`dr._abdijalil_design_system.md` + 11 HTML screens).

## Phase Checklist

- [x] **Phase 0: Discovery & Documentation**
- [x] **Phase 1: Foundation** (`dr-abdijalil/`, Next.js 16.5.1, TypeScript strict, Tailwind v4, ESLint, Vitest, Playwright, `.env.example`, `README.md`)
- [x] **Phase 2: Design System & Themes** (`globals.css` tokens, `Plus Jakarta Sans` + `Inter` + `JetBrains Mono`, zero-flash `ThemeProvider`, UI primitives)
- [x] **Phase 3: Public Shell & Bilingual i18n (EN / SO)** (`src/proxy.ts`, `/[locale]` layout, `en.ts` / `so.ts` dictionaries, `PublicHeader`, `PublicFooter`, `ScrollProgress`)
- [x] **Phase 4: Public Pages** (Homepage, About with Al Hayat / Demartino / Mogadishu Specialist Hospital / MOH license & 3 workshop photos, Expertise, Treatments/3D Anatomy, 5 Verified Testimonials, Contact with `+252 61 9515497` & `drabdijaliil@gmail.com`)
- [x] **Phase 5: Appointment Booking Workflow** (`BookingForm`, `/api/appointments/slots`, `/api/appointments` Zod + PostgreSQL overlap exclusion `409`)
- [x] **Phase 6: 3D Anatomy Integration** (R3F/Three.js `SkeletonCanvas`, real `/models/human-skeleton-v1.glb` inspected & calibrated to `Y: -0.94..+0.95`, `OrbitControls`, Anterior/Posterior presets, raycast selection, keyboard 8-region selector, and accessible fallback)
- [x] **Phase 7: Admin Dashboard & Auth** (`/admin/login`, server-guarded `/admin/dashboard`, `AdminWorkspace` with Supabase Auth + `public.admin_users` verification)
- [x] **Phase 8: Supabase Schema, Migrations & RLS Hardening** (Applied `supabase/migrations/202612120001_initial_schema.sql` and `seed.sql` to `hxandavzedwrkgcqqdao.supabase.co`, 11 RLS-enabled tables, `EXCLUDE USING gist` double-booking lock, `cabdijanaar@gmail.com` linked in `admin_users`)
- [x] **Phase 9: QA, Testing, Accessibility & Security** (Vitest unit/component tests, Playwright E2E desktop & mobile, security headers)
- [~] **Phase 10: Deployment & Handover** (`docs/ARCHITECTURE_AND_HANDOVER.md` complete; **Vercel production deployment pending owner launch trigger**)
