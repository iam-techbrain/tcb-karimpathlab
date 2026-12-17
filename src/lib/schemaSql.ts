export const D1_SQL_SCHEMA = `-- ==============================================================================
-- KARIM PATH LAB — CLOUDFLARE D1 (SQLite) SCHEMA & SEED DATA
-- Run: npx wrangler d1 execute karim-path-lab-db --remote --file=schema.sql
-- ==============================================================================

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

CREATE TABLE IF NOT EXISTS site_settings (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL,
  updated_at TEXT DEFAULT (datetime('now'))
);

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
`;
