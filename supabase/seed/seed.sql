-- DEVELOPMENT / DEMO SEED ONLY
-- Do NOT load sample patient placeholders into production as verified reviews.

INSERT INTO public.doctor_profiles (
  id,
  full_name,
  specialty_en,
  specialty_so,
  location,
  bio_en,
  bio_so,
  patients_assisted,
  experience_years,
  patient_rating,
  metrics_verified
)
VALUES (
  1,
  'Dr. Abdijalil Abdiwahab Adan',
  'Orthopaedics & Trauma Care',
  'Lafaha & Dhaawacyada',
  'Mogadishu, Somalia',
  'Committed to evidence-based orthopaedic and trauma care in Mogadishu. [Editable Placeholder for full biography]',
  'Wuxuu u heellan yahay daryeelka lafaha iyo dhaawacyada ee Muqdisho. [Meel la beddeli karo oo taariikhda buuxda ah]',
  1000,
  2.0,
  4.5,
  false
)
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.site_settings (
  id,
  clinic_phone,
  clinic_whatsapp,
  clinic_address,
  clinic_hours,
  timezone,
  patients_assisted_label,
  experience_years_label,
  patient_rating_label
)
VALUES (
  1,
  '+252 [Phone Placeholder]',
  '+252 [WhatsApp Placeholder]',
  '[Editable Placeholder — Mogadishu Clinic Location]',
  '[Editable Placeholder — Pending Owner Confirmation]',
  'Africa/Mogadishu',
  '1,000+',
  '2+',
  '4.5/5'
)
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.services (slug, title_en, title_so, description_en, description_so, anatomy_region, sort_order, is_active)
VALUES
  ('ortho-eval', 'Orthopaedic Evaluation', 'Qiimeynta Lafaha', 'Comprehensive bone, joint, and musculoskeletal assessment.', 'Qiimeyn buuxda oo lafaha, kala-goysyada, iyo murqaha ah.', 'Knee', 1, true),
  ('trauma-care', 'Trauma & Fracture Care', 'Daryeelka Dhaawaca & Jabka', 'Acute injury stabilization, alignment, and fracture healing follow-up.', 'Xasilinta dhaawacyada degdegga ah, toosinta jabka, iyo la-socoshada bogsashada.', 'Hip', 2, true),
  ('knee-joint', 'Knee & Joint Care', 'Daryeelka Jilibka & Kala-goysyada', 'Meniscus, ligament stability, and osteoarthritis guidance.', 'Daryeelka seedaha jilibka iyo xanuunka kala-goysyada.', 'Knee', 3, true),
  ('shoulder-hip', 'Shoulder & Hip Care', 'Daryeelka Garabka & Miskaha', 'Rotator cuff, clavicle, hip pain, and mobility rehabilitation.', 'Daryeelka garabka, miskaha, iyo baxnaaninta dhaqdhaqaaqa.', 'Shoulder', 4, true)
ON CONFLICT (slug) DO NOTHING;
