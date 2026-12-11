# Implementation Plan — Dr. Abdijalil Portfolio & Clinical Portal

Governing specification: `Dr_Abdijalil_Codex_Master_Development_Specification.docx` (Design Baseline v1.0 — Approved Teal / Hybrid Premium 3D Direction).  
Visual source of truth: `stitch_reference/stitch_orthopaedic_portfolio_patient_portal/` (`dr._abdijalil_design_system.md` + 11 HTML screens).

## Phase Checklist

- [x] **Phase 0: Discovery & Documentation**
- [x] **Phase 1: Foundation** (`dr-abdijalil/`, Next.js 16.5.1, TypeScript strict, Tailwind v4, ESLint, Vitest, Playwright, `.env.example`, `README.md`)
- [x] **Phase 2: Design System & Themes** (`globals.css` tokens, `Plus Jakarta Sans` + `Inter` + `JetBrains Mono`, zero-flash `ThemeProvider`, UI primitives)
- [x] **Phase 3: Public Shell & Bilingual i18n (EN / SO)** (`src/proxy.ts`, `/[locale]` layout, `en.ts` / `so.ts` dictionaries, `PublicHeader`, `PublicFooter`, `ScrollProgress`)
- [x] **Phase 4: Public Pages** (Homepage, About, Expertise, Treatments/3D Anatomy, Testimonials, Contact + GSAP Motion)
- [x] **Phase 5: Appointment Booking Workflow** (`BookingForm`, `/api/appointments/slots`, `/api/appointments` Zod + overlap conflict `409`)
- [~] **Phase 6: 3D Anatomy Integration** (R3F/Three.js `SkeletonCanvas`, `OrbitControls`, Anterior/Posterior presets, raycast highlighting, keyboard 8-region selector, and accessible fallback implemented; **real GLB model `/models/human-skeleton-v1.glb` blocked pending owner-approved licensed asset**)
- [x] **Phase 7: Admin Dashboard & Auth** (`/admin/login`, server-guarded `/admin/dashboard`, `AdminWorkspace` with KPIs, appointments search/filter/status actions, patients, services, testimonials, gallery, messages, settings, audit trail)
- [x] **Phase 8: Supabase Schema, Migrations & RLS Hardening** (`supabase/migrations/202612120001_initial_schema.sql` with `EXCLUDE USING gist` double-booking lock + RLS on all 11 tables + `supabase/seed/seed.sql` demo-only seed)
- [x] **Phase 9: QA, Testing, Accessibility & Security** (Vitest unit/component tests, Playwright E2E desktop & mobile, security headers)
- [~] **Phase 10: Deployment & Handover** (`docs/ARCHITECTURE_AND_HANDOVER.md` complete; **production Supabase migration & Vercel deployment pending owner credentials & approval**)
