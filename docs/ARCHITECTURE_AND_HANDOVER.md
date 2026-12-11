# Architecture, Security, Deployment & Handover Guide

## 1. Architecture Overview

- **Public Website (`src/app/[locale]/...`):** Server-rendered Next.js App Router pages supporting English (`en`) and Somali (`so`), Light and Dark themes, and responsive desktop/tablet/mobile layouts derived directly from the approved Stitch screens (`stitch_reference/`).
- **3D Anatomy Engine (`src/components/anatomy/`):** Dynamically imported (`ssr: false`) React Three Fiber (`@react-three/fiber` + `@react-three/drei`) viewport targeting `/models/human-skeleton-v1.glb` with OrbitControls, Anterior/Posterior camera presets, mesh raycasting/highlighting (`#1EA1A0`), keyboard-accessible 8-region buttons, and an accessible interactive fallback preview when WebGL or the licensed GLB asset is unavailable.
- **Appointment Booking & Contact (`src/app/api/appointments/`, `src/app/api/contact/`):** Zod-validated REST handlers backed by `src/lib/data/clinical-repository.ts`, enforcing server-side interval overlap checks and rate limiting.
- **Admin Portal (`src/app/admin/`):** Server-guarded by `requireAdminSession()` (`src/lib/auth/admin-session.ts`), checking active rows in `public.admin_users` when Supabase is configured (or signed `httpOnly` local demo sessions when `ENABLE_LOCAL_DEMO_MODE=true` and Supabase is unconfigured).

## 2. Database Schema & ERD Summary

Migrations live in `supabase/migrations/202612120001_initial_schema.sql`:
- `admin_users` — links `auth.users(id)` via `auth_user_id` to active clinical administrators
- `patients` — private patient identities (`full_name`, unique `phone`, optional `email`)
- `appointments` — linked to `patients(id)` (`ON DELETE RESTRICT`), `duration_minutes IN (30, 45)`, generated `ends_at` & `period` (`tstzrange`), and `EXCLUDE USING gist (period WITH &&) WHERE (status IN ('pending', 'confirmed'))` preventing concurrent double-booking at the PostgreSQL level
- `schedules`, `doctor_profiles`, `services`, `testimonials`, `gallery`, `contact_messages`, `site_settings`, `audit_logs`

### Row Level Security (RLS)
- RLS is enabled on **all 11 tables**.
- Public (`anon`, `authenticated`) `SELECT` access is strictly limited to `doctor_profiles`, active `services`, `consent_verified AND is_published` `testimonials`, `is_published` `gallery`, `site_settings`, and active `schedules`.
- `patients`, `appointments`, `contact_messages`, `admin_users`, and `audit_logs` have **zero public read access** and require `private.is_active_admin()`.

## 3. Migration & Backup / Restore Guide

1. **Before running migrations in production:**
   - Create a database backup/snapshot via the Supabase Dashboard (`Database -> Backups`) or `pg_dump`.
2. **Apply migration:**
   ```bash
   supabase db push
   ```
   *(Review `supabase/migrations/202612120001_initial_schema.sql` with the project owner before pushing to production.)*
3. **Bootstrap first admin user:**
   - Create the user in Supabase Auth, then insert their `auth_user_id` and `email` into `public.admin_users`.
4. **Demo seed (development only):**
   - `supabase/seed/seed.sql` contains placeholder content and should only be used in local/staging environments until owner-confirmed data is supplied.

## 4. Production Deployment (Vercel)

1. Connect the `dr-abdijalil` directory to a Vercel project.
2. Configure environment variables in Vercel (never commit `.env.local`):
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY` (Server-only)
   - `NEXT_PUBLIC_SITE_URL` (e.g., `https://drabdijalil.so`)
   - `ENABLE_LOCAL_DEMO_MODE=false`
3. Deploy preview first, run smoke tests, and obtain owner approval before promoting to production.

## 5. Pending Owner Approvals & Assets

1. Confirm final biography, university/education, medical council registration, and hospital affiliations.
2. Verify launch metrics (`1,000+` patients assisted, `2+` years experience, `4.5/5` rating).
3. Confirm clinic address, phone, WhatsApp, working days/hours, and `Africa/Mogadishu` time zone.
4. Supply approved doctor portrait, clinic photos, and consented patient testimonials.
5. Supply or approve the licensed 3D skeleton GLB/GLTF model (`/public/models/human-skeleton-v1.glb`).
6. Provide Supabase project credentials and approve production migration/deployment.
