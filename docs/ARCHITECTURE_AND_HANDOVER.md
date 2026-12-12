# Architecture, Security, Deployment & Handover Guide

## 1. Architecture Overview

- **Public Website (`src/app/[locale]/...`):** Server-rendered Next.js App Router pages supporting English (`en`) and Somali (`so`), Light and Dark themes, and responsive desktop/tablet/mobile layouts derived from the approved Stitch screens (`stitch_reference/`).
- **3D Anatomy Engine (`src/components/anatomy/`):** Dynamically imported (`ssr: false`) React Three Fiber (`@react-three/fiber` + `@react-three/drei`) viewport loading `/models/human-skeleton-v1.glb` (2.71 MB glTF v2, bounds `Y: -0.94..+0.95`) with OrbitControls, Anterior/Posterior camera presets, 3D raycasting + calibrated joint markers, keyboard-accessible 8-region buttons, and an accessible fallback when WebGL is unavailable.
- **Appointment Booking & Contact (`src/app/api/appointments/`, `src/app/api/contact/`):** Zod-validated REST handlers backed by `src/lib/data/clinical-repository.ts`, enforcing server-side interval overlap checks, database-level exclusion constraints, and rate limiting.
- **Admin Portal (`src/app/admin/`):** Server-guarded by `requireAdminSession()` (`src/lib/auth/admin-session.ts`), checking active rows in `public.admin_users` via Supabase Auth SSR.

## 2. Database Schema & ERD Summary

Migrations live in `supabase/migrations/202612120001_initial_schema.sql` and are applied to `hxandavzedwrkgcqqdao.supabase.co`:
- `admin_users` — links `auth.users(id)` via `auth_user_id` to active clinical administrators (`cabdijanaar@gmail.com` active)
- `patients` — private patient identities (`full_name`, unique `phone`, optional `email`)
- `appointments` — linked to `patients(id)` (`ON DELETE RESTRICT`), `duration_minutes IN (30, 45)`, `ends_at` & `period` (`tstzrange`) maintained by `compute_appointment_period()` trigger, and `EXCLUDE USING gist (period WITH &&) WHERE (status IN ('pending', 'confirmed'))` preventing concurrent double-booking at the PostgreSQL level
- `schedules`, `doctor_profiles`, `services`, `testimonials`, `gallery`, `contact_messages`, `site_settings`, `audit_logs`

### Row Level Security (RLS)
- RLS is enabled on **all 11 tables**.
- Public (`anon`, `authenticated`) `SELECT` access is strictly limited to `doctor_profiles`, active `services`, `consent_verified AND is_published` `testimonials`, `is_published` `gallery`, `site_settings`, and active `schedules`.
- `patients`, `appointments`, `contact_messages`, `admin_users`, and `audit_logs` have **zero public read access** and require `private.is_active_admin()`.

## 3. Migration & Backup / Restore Guide

1. **Before running future migrations in production:**
   - Create a database backup/snapshot via the Supabase Dashboard (`Database -> Backups`) or `pg_dump`.
2. **Apply new migrations:**
   ```bash
   supabase db push
   ```
3. **Bootstrap additional admin users:**
   - Create the user in Supabase Auth, then insert their `auth_user_id` and `email` into `public.admin_users`.

## 4. Production Deployment (Vercel)

1. Connect the `dr-abdijalil` directory to a Vercel project.
2. Configure environment variables in Vercel (never commit `.env.local`):
   - `NEXT_PUBLIC_SUPABASE_URL` (`https://hxandavzedwrkgcqqdao.supabase.co`)
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY` (Server-only)
   - `NEXT_PUBLIC_SITE_URL` (your production domain, e.g. `https://drabdijalil.so`)
   - `NEXT_PUBLIC_SKELETON_MODEL_URL` (`/models/human-skeleton-v1.glb`)
   - `ENABLE_LOCAL_DEMO_MODE=false`
3. Deploy preview first, run smoke tests, and promote to production.

## 5. Remaining Optional Enhancements

1. Add exact Google Maps coordinates / embed URL for Yaqshid / Towfiiq clinic if desired on `/contact`.
2. Deploy to Vercel and attach custom domain.
