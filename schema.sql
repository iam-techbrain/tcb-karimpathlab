-- ==============================================================================
-- KARIM PATH LAB — CLOUDFLARE D1 (SQLite) SCHEMA & COMPLETE SEED DATA
-- Run: npx wrangler d1 execute karim-path-lab-db --remote --file=schema.sql
-- ==============================================================================

-- 1. Services (Pathology Tests & Health Checkup Packages)
CREATE TABLE IF NOT EXISTS services (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT DEFAULT '',
  price INTEGER NOT NULL,
  original_price INTEGER NOT NULL,
  discount_percentage INTEGER DEFAULT 20,
  icon TEXT DEFAULT 'Activity',
  badge TEXT DEFAULT '20% OFF',
  featured INTEGER DEFAULT 0,
  updated_at TEXT DEFAULT (datetime('now'))
);

INSERT OR IGNORE INTO services (id, name, description, price, original_price, discount_percentage, icon, badge, featured) VALUES
  ('cbc', 'Complete Blood Count (CBC)', 'Hemoglobin, Platelets, WBC, RBC & 24 essential parameters.', 320, 400, 20, 'Activity', '20% OFF', 0),
  ('thyroid', 'Thyroid Profile (T3 T4 TSH)', 'Complete thyroid hormone assessment for metabolism & weight control.', 480, 600, 20, 'FlaskConical', '20% OFF', 0),
  ('lft', 'Liver Function Test (LFT)', 'Bilirubin, SGOT, SGPT, Alkaline Phosphatase & Protein Profile.', 480, 600, 20, 'TestTube2', '20% OFF', 0),
  ('kft', 'Kidney Function Test (KFT)', 'Urea, Uric Acid, Serum Creatinine, Sodium, Potassium & Electrolytes.', 680, 850, 20, 'Dna', '20% OFF', 0),
  ('lipid', 'Lipid Profile', 'Total Cholesterol, HDL, LDL, VLDL & Triglycerides heart assessment.', 320, 400, 20, 'HeartPulse', '20% OFF', 0),
  ('dengue', 'Dengue & Fever Panel', 'NS1 Antigen, IgG/IgM Antibodies, Malaria & Complete Platelet check.', 800, 1000, 20, 'Thermometer', '20% OFF', 0),
  ('full-body', 'Complete Health Checkup', '60+ Vital Tests: CBC + Thyroid Profile + Liver Function Test (LFT) + Kidney Function Test (KFT) + Lipid Profile & Urine Examination.', 2000, 2500, 20, 'Award', '★ MOST POPULAR PACKAGE', 1);

-- 2. Hospitals (Connected Patna Hospitals Network)
CREATE TABLE IF NOT EXISTS hospitals (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  location TEXT NOT NULL,
  type TEXT NOT NULL,
  specialities TEXT NOT NULL DEFAULT '[]',
  doctor_network_count INTEGER DEFAULT 15,
  badge TEXT DEFAULT 'Connected Partner',
  is_featured INTEGER DEFAULT 1,
  updated_at TEXT DEFAULT (datetime('now'))
);

INSERT OR IGNORE INTO hospitals (id, name, location, type, specialities, doctor_network_count, badge, is_featured) VALUES
  ('hosp-1', 'Paras HMRI Hospital', 'Raja Bazar, Bailey Road, Patna', 'Super Specialty Hospital', '["Cardiology","Oncology","Orthopedics","Neuro Sciences"]', 45, 'NABH Accredited Partner', 1),
  ('hosp-2', 'Ruban Memorial Hospital', 'Patliputra Colony, Patna', 'Multi-Specialty Hospital', '["Gastroenterology","Nephrology","Urology","Internal Medicine"]', 30, 'Leading Patna Multi-Specialty', 1),
  ('hosp-3', 'Mediversal Multi-Specialty Hospital', 'Doctors Colony, Kankarbagh, Patna', 'Advanced Multi-Specialty', '["Critical Care","Diabetology","Pulmonology","General Surgery"]', 28, 'Emergency & ICU Tie-up', 1),
  ('hosp-4', 'Ford Hospital & Research Centre', 'New Bypass Road, Khemnichak, Patna', 'Multi-Specialty & Trauma Centre', '["Trauma Care","Cardiology","General Medicine","Pediatrics"]', 22, 'Specialist Network', 0),
  ('hosp-5', 'AIIMS & PMCH Senior Specialists Network', 'Patna City & Phulwarisharif, Patna', 'Doctor Consultation & Clinical Tie-up', '["Advanced Pathology","Endocrinology","Rheumatology","Hematology"]', 50, 'Apex Doctor Tie-up', 1);

-- 3. Partner Labs (NABL & Certified Diagnostic Reference Labs)
CREATE TABLE IF NOT EXISTS partner_labs (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  accreditation TEXT NOT NULL,
  category TEXT NOT NULL,
  description TEXT DEFAULT '',
  turnaround_time TEXT DEFAULT '6 – 12 Hours',
  badge TEXT DEFAULT 'Certified Partner',
  is_featured INTEGER DEFAULT 1,
  updated_at TEXT DEFAULT (datetime('now'))
);

INSERT OR IGNORE INTO partner_labs (id, name, accreditation, category, description, turnaround_time, badge, is_featured) VALUES
  ('lab-1', 'Dr. Lal PathLabs', 'NABL & CAP Certified', 'National Reference Laboratory', 'India''s premier diagnostic chain. Comprehensive 4,500+ diagnostic tests with ultra-sensitive robotic analyzers.', '6 – 12 Hours', 'Top Prescribed', 1),
  ('lab-2', 'Thyrocare Technologies', 'NABL, CAP & ICMR Approved', 'Preventive Care & Hormone Specialist', 'World-class automated testing for Thyroid, Lipid, Liver, Vitamin D/B12, and comprehensive preventive packages.', '8 – 14 Hours', 'Most Affordable', 1),
  ('lab-3', 'Agilus Diagnostics (SRL)', 'NABL Accredited Super-Lab', 'Multi-Disciplinary Diagnostic Lab', 'Advanced specialized diagnostic testing across Histopathology, Cytology, and molecular pathology.', '8 – 16 Hours', 'Doctor Trusted', 1),
  ('lab-4', 'Pathkind Diagnostics', 'NABL Certified Bihar Hub', 'Rapid Clinical Pathology Lab', 'State-of-the-art diagnostic processing hub in Bihar delivering precise routine & specialized clinical reports.', '4 – 8 Hours', 'Fast Turnaround', 1),
  ('lab-5', 'Karim Path Lab In-House Center', 'NABL Calibrated Equipment', 'Express Doorstep Diagnostic Lab', 'Direct sterile doorstep sample collection with fast-track emergency testing and instant WhatsApp report delivery.', '4 – 6 Hours', 'Express 4 Hr Delivery', 1);

-- 4. Site Settings (Logo, Global Offer, Contact, Highlights)
CREATE TABLE IF NOT EXISTS site_settings (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL,
  updated_at TEXT DEFAULT (datetime('now'))
);

INSERT OR IGNORE INTO site_settings (key, value) VALUES
  ('logo_url', '"/images/karim-logo.png"'),
  ('global_offer', '{"enabled":true,"discountPercentage":20,"badgeText":"20% OFF","title":"FLAT 20% OFF ON ALL LAB PACKAGES"}');

-- 5. Subscription Plans (Monthly / Quarterly / Yearly Health Plans)
CREATE TABLE IF NOT EXISTS subscription_plans (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  billing_cycle TEXT NOT NULL DEFAULT 'Monthly',
  price INTEGER NOT NULL,
  original_price INTEGER NOT NULL,
  discount_percentage INTEGER DEFAULT 20,
  description TEXT DEFAULT '',
  features TEXT NOT NULL DEFAULT '[]',
  badge TEXT DEFAULT 'SUBSCRIPTION',
  featured INTEGER DEFAULT 0,
  active INTEGER DEFAULT 1,
  updated_at TEXT DEFAULT (datetime('now'))
);

INSERT OR IGNORE INTO subscription_plans (id, name, billing_cycle, price, original_price, discount_percentage, description, features, badge, featured, active) VALUES
  ('sub-monthly-care', 'Monthly Health Care Plan', 'Monthly', 799, 1000, 20, 'Routine monthly blood sugar, CBC & vitals monitoring with free doorstep sample collection.', '["1x Free CBC & Blood Sugar Test / Month","Free Doorstep Sample Collection","20% Extra Off on All Other Tests","Priority WhatsApp Reports in 6 Hrs"]', 'POPULAR MONTHLY', 0, 1),
  ('sub-quarterly-family', 'Family Shield Quarterly Plan', 'Quarterly', 1999, 2600, 23, 'Comprehensive quarterly preventive checkup for parents & family with Thyroid, LFT, KFT & Lipid screening.', '["Full Body Screening Every Quarter","Covers Up to 2 Family Members","Free Home Sample Pick-up","Doctor Report Consultation Support"]', '★ BEST VALUE', 1, 1),
  ('sub-annual-exec', 'Annual Executive Wellness', 'Yearly', 5999, 8000, 25, 'Year-round diagnostic protection with 4 full-body checkups and unlimited urgent home visits.', '["4x Complete Health Checkups / Year","Unlimited Free Home Sample Collection","25% Off Specialized Lab Tests","Dedicated Phlebotomist Priority Slot"]', '25% OFF YEARLY', 0, 1);

-- 6. Patient Bookings
CREATE TABLE IF NOT EXISTS bookings (
  id TEXT PRIMARY KEY,
  ref_code TEXT NOT NULL,
  full_name TEXT NOT NULL,
  mobile TEXT NOT NULL,
  test_type TEXT NOT NULL,
  pref_date TEXT DEFAULT '',
  time_slot TEXT DEFAULT '',
  address TEXT DEFAULT '',
  price INTEGER DEFAULT 0,
  original_price INTEGER DEFAULT 0,
  status TEXT DEFAULT 'Confirmed',
  created_at TEXT DEFAULT (datetime('now'))
);

-- 7. Patient Reviews
CREATE TABLE IF NOT EXISTS reviews (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  location TEXT NOT NULL,
  rating INTEGER NOT NULL DEFAULT 5,
  comment TEXT NOT NULL,
  verified INTEGER DEFAULT 1,
  date TEXT DEFAULT 'Just now',
  created_at TEXT DEFAULT (datetime('now'))
);

INSERT OR IGNORE INTO reviews (id, name, location, rating, comment, verified, date) VALUES
  ('rev-1', 'Rajesh Verma', 'Kankarbagh, Patna', 5, 'Saba arrived right on time at 7 AM in Kankarbagh. Blood sample collection was completely painless and I got my CBC report on WhatsApp by evening!', 1, '2 days ago'),
  ('rev-2', 'Sneha Sharma', 'Boring Road, Patna', 5, 'Booked Full Body Checkup for my elderly parents. The digital pass generator is so fast. Polite technician and sterile kit used.', 1, '1 week ago'),
  ('rev-3', 'Md. Rizwan', 'Patna City', 5, 'Needed urgent Dengue report for my son. Saba came within 45 minutes of WhatsApp booking. Very reliable doorstep service in Patna.', 1, '2 weeks ago'),
  ('rev-4', 'Priya Kumari', 'Danapur, Patna', 5, 'Very clean and hygienic blood collection. Received my Thyroid and CBC PDF reports directly on WhatsApp the same evening.', 1, '3 weeks ago');
