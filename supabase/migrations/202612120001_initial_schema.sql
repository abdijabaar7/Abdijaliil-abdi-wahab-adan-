-- Dr. Abdijalil Clinical Portfolio & Appointment Portal
-- Migration 0001: Core Schema, Constraints, Exclusion Locking & RLS Policies
-- IMPORTANT: Review carefully before executing against any remote Supabase project.

CREATE EXTENSION IF NOT EXISTS pgcrypto;
CREATE EXTENSION IF NOT EXISTS btree_gist;

-- Non-exposed schema for privileged RLS helper functions
CREATE SCHEMA IF NOT EXISTS private;
REVOKE ALL ON SCHEMA private FROM PUBLIC;
GRANT USAGE ON SCHEMA private TO authenticated;

-- 1. Domain Enums
DO $$ BEGIN
  CREATE TYPE public.consultation_type AS ENUM ('in_person', 'online');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE public.online_method AS ENUM ('video', 'voice', 'whatsapp');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE public.booking_channel AS ENUM ('web', 'admin', 'whatsapp');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE public.appointment_status AS ENUM ('pending', 'confirmed', 'cancelled', 'completed');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE public.message_status AS ENUM ('new', 'reviewed', 'archived');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- 2. Updated-at Trigger Helper
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

-- 3. Core Tables
CREATE TABLE IF NOT EXISTS public.admin_users (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  auth_user_id uuid NOT NULL UNIQUE,
  email text NOT NULL UNIQUE,
  full_name text NOT NULL,
  role text NOT NULL DEFAULT 'admin' CHECK (role IN ('admin', 'coordinator')),
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.patients (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  full_name text NOT NULL CHECK (char_length(full_name) BETWEEN 2 AND 120),
  phone text NOT NULL UNIQUE CHECK (char_length(phone) BETWEEN 7 AND 20),
  email text,
  preferred_locale text NOT NULL DEFAULT 'en' CHECK (preferred_locale IN ('en', 'so')),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.schedules (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  day_of_week smallint NOT NULL CHECK (day_of_week BETWEEN 0 AND 6),
  start_time time NOT NULL,
  end_time time NOT NULL,
  slot_duration_minutes integer NOT NULL DEFAULT 30 CHECK (slot_duration_minutes IN (30, 45)),
  timezone text NOT NULL DEFAULT 'Africa/Mogadishu',
  is_active boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT schedules_valid_window CHECK (end_time > start_time)
);

CREATE TABLE IF NOT EXISTS public.appointments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  reference_code text NOT NULL UNIQUE,
  patient_id uuid NOT NULL REFERENCES public.patients(id) ON DELETE RESTRICT,
  consultation_type public.consultation_type NOT NULL,
  online_method public.online_method,
  channel public.booking_channel NOT NULL DEFAULT 'web',
  service_slug text NOT NULL,
  service_name text NOT NULL,
  duration_minutes integer NOT NULL CHECK (duration_minutes IN (30, 45)),
  appointment_date date NOT NULL,
  start_time text NOT NULL,
  starts_at timestamptz NOT NULL,
  ends_at timestamptz NOT NULL,
  period tstzrange NOT NULL,
  notes text,
  status public.appointment_status NOT NULL DEFAULT 'pending',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT appointments_online_method_check CHECK (
    (consultation_type = 'online' AND online_method IS NOT NULL)
    OR (consultation_type = 'in_person' AND online_method IS NULL)
  ),
  CONSTRAINT appointments_no_active_overlap EXCLUDE USING gist (
    period WITH &&
  ) WHERE (status IN ('pending', 'confirmed'))
);

CREATE TABLE IF NOT EXISTS public.doctor_profiles (
  id integer PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  full_name text NOT NULL DEFAULT 'Dr. Abdijalil Abdiwahab Adan',
  specialty_en text NOT NULL DEFAULT 'Orthopaedics & Trauma Care',
  specialty_so text NOT NULL DEFAULT 'Lafaha & Dhaawacyada',
  location text NOT NULL DEFAULT 'Mogadishu, Somalia',
  bio_en text NOT NULL,
  bio_so text NOT NULL,
  patients_assisted integer NOT NULL DEFAULT 1000 CHECK (patients_assisted >= 0),
  experience_years numeric(4,1) NOT NULL DEFAULT 2.0 CHECK (experience_years >= 0),
  patient_rating numeric(2,1) NOT NULL DEFAULT 4.5 CHECK (patient_rating BETWEEN 0.0 AND 5.0),
  metrics_verified boolean NOT NULL DEFAULT false,
  portrait_storage_path text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.services (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text NOT NULL UNIQUE,
  title_en text NOT NULL,
  title_so text NOT NULL,
  description_en text NOT NULL,
  description_so text NOT NULL,
  anatomy_region text,
  sort_order integer NOT NULL DEFAULT 0,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.testimonials (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  quote_en text NOT NULL,
  quote_so text NOT NULL,
  author_label text NOT NULL,
  rating numeric(2,1) CHECK (rating BETWEEN 1.0 AND 5.0),
  consent_verified boolean NOT NULL DEFAULT false,
  is_published boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT testimonials_publish_requires_consent CHECK (
    (is_published = false) OR (consent_verified = true)
  )
);

CREATE TABLE IF NOT EXISTS public.gallery (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title_en text NOT NULL,
  title_so text NOT NULL,
  alt_text_en text NOT NULL,
  alt_text_so text NOT NULL,
  storage_path text NOT NULL,
  asset_kind text NOT NULL DEFAULT 'clinic_photo' CHECK (asset_kind IN ('portrait', 'clinic_photo', 'anatomy_model')),
  license_source text NOT NULL,
  is_published boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.contact_messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  sender_name text NOT NULL CHECK (char_length(sender_name) BETWEEN 2 AND 120),
  contact_info text NOT NULL CHECK (char_length(contact_info) BETWEEN 5 AND 120),
  subject text,
  message text NOT NULL CHECK (char_length(message) BETWEEN 5 AND 2000),
  status public.message_status NOT NULL DEFAULT 'new',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.site_settings (
  id integer PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  clinic_phone text NOT NULL DEFAULT '+252 [Phone Placeholder]',
  clinic_whatsapp text NOT NULL DEFAULT '+252 [WhatsApp Placeholder]',
  clinic_address text NOT NULL DEFAULT '[Editable Placeholder — Mogadishu Clinic Location]',
  clinic_hours text NOT NULL DEFAULT '[Editable Placeholder — Pending Owner Confirmation]',
  timezone text NOT NULL DEFAULT 'Africa/Mogadishu',
  patients_assisted_label text NOT NULL DEFAULT '1,000+',
  experience_years_label text NOT NULL DEFAULT '2+',
  patient_rating_label text NOT NULL DEFAULT '4.5/5',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.audit_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  actor_email text NOT NULL,
  action text NOT NULL,
  target_ref text NOT NULL,
  metadata jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- 4. Indexes for common query paths
CREATE INDEX IF NOT EXISTS idx_appointments_date_status ON public.appointments (appointment_date, status);
CREATE INDEX IF NOT EXISTS idx_appointments_patient_id ON public.appointments (patient_id);
CREATE INDEX IF NOT EXISTS idx_contact_messages_status_created ON public.contact_messages (status, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_services_active_sort ON public.services (is_active, sort_order);

CREATE OR REPLACE FUNCTION public.compute_appointment_period()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.ends_at := NEW.starts_at + (NEW.duration_minutes * interval '1 minute');
  NEW.period := tstzrange(NEW.starts_at, NEW.ends_at, '[)');
  RETURN NEW;
END;
$$;

CREATE TRIGGER trg_appointments_period
  BEFORE INSERT OR UPDATE OF starts_at, duration_minutes
  ON public.appointments
  FOR EACH ROW
  EXECUTE FUNCTION public.compute_appointment_period();

-- 5. Updated-at Triggers
CREATE TRIGGER trg_admin_users_updated_at BEFORE UPDATE ON public.admin_users FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER trg_patients_updated_at BEFORE UPDATE ON public.patients FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER trg_schedules_updated_at BEFORE UPDATE ON public.schedules FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER trg_appointments_updated_at BEFORE UPDATE ON public.appointments FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER trg_doctor_profiles_updated_at BEFORE UPDATE ON public.doctor_profiles FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER trg_services_updated_at BEFORE UPDATE ON public.services FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER trg_testimonials_updated_at BEFORE UPDATE ON public.testimonials FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER trg_gallery_updated_at BEFORE UPDATE ON public.gallery FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER trg_contact_messages_updated_at BEFORE UPDATE ON public.contact_messages FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER trg_site_settings_updated_at BEFORE UPDATE ON public.site_settings FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- 6. Private Admin Verification Function (Non-exposed schema, checks auth.uid())
CREATE OR REPLACE FUNCTION private.is_active_admin()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.admin_users au
    WHERE au.auth_user_id = (SELECT auth.uid())
      AND au.is_active = true
  );
$$;

REVOKE ALL ON FUNCTION private.is_active_admin() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION private.is_active_admin() TO authenticated;

-- 7. Enable Row Level Security on EVERY table
ALTER TABLE public.admin_users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.patients ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.appointments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.schedules ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.doctor_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.services ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.testimonials ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.gallery ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.contact_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.site_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;

-- 8. Least-Privilege RLS Policies

-- Public read-only tables (published/active rows only)
CREATE POLICY "Public read doctor profile"
  ON public.doctor_profiles FOR SELECT
  TO anon, authenticated
  USING (true);

CREATE POLICY "Public read active services"
  ON public.services FOR SELECT
  TO anon, authenticated
  USING (is_active = true OR private.is_active_admin());

CREATE POLICY "Public read consented published testimonials"
  ON public.testimonials FOR SELECT
  TO anon, authenticated
  USING ((is_published = true AND consent_verified = true) OR private.is_active_admin());

CREATE POLICY "Public read published gallery"
  ON public.gallery FOR SELECT
  TO anon, authenticated
  USING (is_published = true OR private.is_active_admin());

CREATE POLICY "Public read site settings"
  ON public.site_settings FOR SELECT
  TO anon, authenticated
  USING (true);

CREATE POLICY "Public read active schedules"
  ON public.schedules FOR SELECT
  TO anon, authenticated
  USING (is_active = true OR private.is_active_admin());

-- Admin-only management policies
CREATE POLICY "Admins manage admin_users"
  ON public.admin_users FOR SELECT
  TO authenticated
  USING (private.is_active_admin());

CREATE POLICY "Admins manage patients"
  ON public.patients FOR ALL
  TO authenticated
  USING (private.is_active_admin())
  WITH CHECK (private.is_active_admin());

CREATE POLICY "Admins manage appointments"
  ON public.appointments FOR ALL
  TO authenticated
  USING (private.is_active_admin())
  WITH CHECK (private.is_active_admin());

CREATE POLICY "Admins manage schedules"
  ON public.schedules FOR ALL
  TO authenticated
  USING (private.is_active_admin())
  WITH CHECK (private.is_active_admin());

CREATE POLICY "Admins update doctor profile"
  ON public.doctor_profiles FOR ALL
  TO authenticated
  USING (private.is_active_admin())
  WITH CHECK (private.is_active_admin());

CREATE POLICY "Admins manage services"
  ON public.services FOR ALL
  TO authenticated
  USING (private.is_active_admin())
  WITH CHECK (private.is_active_admin());

CREATE POLICY "Admins manage testimonials"
  ON public.testimonials FOR ALL
  TO authenticated
  USING (private.is_active_admin())
  WITH CHECK (private.is_active_admin());

CREATE POLICY "Admins manage gallery"
  ON public.gallery FOR ALL
  TO authenticated
  USING (private.is_active_admin())
  WITH CHECK (private.is_active_admin());

CREATE POLICY "Admins manage contact messages"
  ON public.contact_messages FOR ALL
  TO authenticated
  USING (private.is_active_admin())
  WITH CHECK (private.is_active_admin());

CREATE POLICY "Admins update site settings"
  ON public.site_settings FOR ALL
  TO authenticated
  USING (private.is_active_admin())
  WITH CHECK (private.is_active_admin());

CREATE POLICY "Admins read audit logs"
  ON public.audit_logs FOR SELECT
  TO authenticated
  USING (private.is_active_admin());

CREATE POLICY "Admins insert audit logs"
  ON public.audit_logs FOR INSERT
  TO authenticated
  WITH CHECK (private.is_active_admin());

-- 9. Explicit Role Grants for Supabase Data API (RLS still governs row access)
GRANT USAGE ON SCHEMA public TO anon, authenticated, service_role;
GRANT ALL ON ALL TABLES IN SCHEMA public TO service_role;
GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO service_role;
GRANT SELECT ON public.doctor_profiles, public.services, public.testimonials, public.gallery, public.site_settings, public.schedules TO anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.admin_users, public.patients, public.appointments, public.schedules, public.doctor_profiles, public.services, public.testimonials, public.gallery, public.contact_messages, public.site_settings, public.audit_logs TO authenticated;
