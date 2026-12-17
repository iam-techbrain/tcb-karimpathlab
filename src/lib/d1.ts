import { getCloudflareContext } from "@opennextjs/cloudflare";

export interface D1PreparedStatement {
  bind(...values: any[]): D1PreparedStatement;
  all<T = any>(): Promise<{ results: T[] }>;
  first<T = any>(): Promise<T | null>;
  run(): Promise<any>;
}

export interface D1DatabaseBinding {
  prepare(query: string): D1PreparedStatement;
  exec(query: string): Promise<any>;
  batch(statements: D1PreparedStatement[]): Promise<any[]>;
}

let d1Seeded = false;

async function getLocalDb() {
  return await import("@/lib/db");
}

export async function getD1Binding(): Promise<D1DatabaseBinding | null> {
  try {
    const ctx = await getCloudflareContext({ async: true });
    const env = (ctx as any)?.env;
    if (env?.DB && typeof env.DB.prepare === "function") {
      return env.DB as D1DatabaseBinding;
    }
  } catch {
    // Fallback to global/sync checks
  }
  try {
    const ctx = getCloudflareContext();
    const env = (ctx as any)?.env;
    if (env?.DB && typeof env.DB.prepare === "function") {
      return env.DB as D1DatabaseBinding;
    }
  } catch {
    // Not in sync Cloudflare context
  }
  const g = globalThis as any;
  if (g.__CF_DB__) return g.__CF_DB__ as D1DatabaseBinding;
  if (g.process?.env?.DB && typeof g.process.env.DB.prepare === "function") {
    return g.process.env.DB as D1DatabaseBinding;
  }
  return null;
}

export async function ensureD1Seeded(d1: D1DatabaseBinding): Promise<void> {
  if (d1Seeded) return;

  await d1.batch([
    d1.prepare(`CREATE TABLE IF NOT EXISTS services (id TEXT PRIMARY KEY, name TEXT NOT NULL, description TEXT DEFAULT '', price INTEGER NOT NULL, original_price INTEGER NOT NULL, discount_percentage INTEGER DEFAULT 20, icon TEXT DEFAULT 'Activity', badge TEXT DEFAULT '20% OFF', featured INTEGER DEFAULT 0, updated_at TEXT)`),
    d1.prepare(`CREATE TABLE IF NOT EXISTS hospitals (id TEXT PRIMARY KEY, name TEXT NOT NULL, location TEXT NOT NULL, type TEXT NOT NULL, specialities TEXT NOT NULL DEFAULT '[]', doctor_network_count INTEGER DEFAULT 15, badge TEXT DEFAULT 'Connected Partner', is_featured INTEGER DEFAULT 1, updated_at TEXT)`),
    d1.prepare(`CREATE TABLE IF NOT EXISTS partner_labs (id TEXT PRIMARY KEY, name TEXT NOT NULL, accreditation TEXT NOT NULL, category TEXT NOT NULL, description TEXT DEFAULT '', turnaround_time TEXT DEFAULT '6 – 12 Hours', badge TEXT DEFAULT 'Certified Partner', is_featured INTEGER DEFAULT 1, updated_at TEXT)`),
    d1.prepare(`CREATE TABLE IF NOT EXISTS site_settings (key TEXT PRIMARY KEY, value TEXT NOT NULL, updated_at TEXT)`),
    d1.prepare(`CREATE TABLE IF NOT EXISTS subscription_plans (id TEXT PRIMARY KEY, name TEXT NOT NULL, billing_cycle TEXT NOT NULL DEFAULT 'Monthly', price INTEGER NOT NULL, original_price INTEGER NOT NULL, discount_percentage INTEGER DEFAULT 20, description TEXT DEFAULT '', features TEXT NOT NULL DEFAULT '[]', badge TEXT DEFAULT 'SUBSCRIPTION', featured INTEGER DEFAULT 0, active INTEGER DEFAULT 1, updated_at TEXT)`),
    d1.prepare(`CREATE TABLE IF NOT EXISTS bookings (id TEXT PRIMARY KEY, ref_code TEXT NOT NULL, full_name TEXT NOT NULL, mobile TEXT NOT NULL, test_type TEXT NOT NULL, pref_date TEXT DEFAULT '', time_slot TEXT DEFAULT '', address TEXT DEFAULT '', price INTEGER DEFAULT 0, original_price INTEGER DEFAULT 0, status TEXT DEFAULT 'Confirmed', created_at TEXT)`),
    d1.prepare(`CREATE TABLE IF NOT EXISTS reviews (id TEXT PRIMARY KEY, name TEXT NOT NULL, location TEXT NOT NULL, rating INTEGER NOT NULL DEFAULT 5, comment TEXT NOT NULL, verified INTEGER DEFAULT 1, date TEXT DEFAULT 'Just now', created_at TEXT)`),
  ]);

  const now = new Date().toISOString();
  const srvCount = await d1.prepare("SELECT COUNT(*) as count FROM services").first<{ count: number }>();
  if (!srvCount || Number(srvCount.count) === 0) {
    const initialServices = [
      ["cbc", "Complete Blood Count (CBC)", "Hemoglobin, Platelets, WBC, RBC & 24 essential parameters.", 320, 400, 20, "Activity", "20% OFF", 0],
      ["thyroid", "Thyroid Profile (T3 T4 TSH)", "Complete thyroid hormone assessment for metabolism & weight control.", 480, 600, 20, "FlaskConical", "20% OFF", 0],
      ["lft", "Liver Function Test (LFT)", "Bilirubin, SGOT, SGPT, Alkaline Phosphatase & Protein Profile.", 480, 600, 20, "TestTube2", "20% OFF", 0],
      ["kft", "Kidney Function Test (KFT)", "Urea, Uric Acid, Serum Creatinine, Sodium, Potassium & Electrolytes.", 680, 850, 20, "Dna", "20% OFF", 0],
      ["lipid", "Lipid Profile", "Total Cholesterol, HDL, LDL, VLDL & Triglycerides heart assessment.", 320, 400, 20, "HeartPulse", "20% OFF", 0],
      ["dengue", "Dengue & Fever Panel", "NS1 Antigen, IgG/IgM Antibodies, Malaria & Complete Platelet check.", 800, 1000, 20, "Thermometer", "20% OFF", 0],
      ["full-body", "Complete Health Checkup", "60+ Vital Tests: CBC + Thyroid Profile + Liver Function Test (LFT) + Kidney Function Test (KFT) + Lipid Profile & Urine Examination.", 2000, 2500, 20, "Award", "★ MOST POPULAR PACKAGE", 1],
    ];
    await d1.batch(
      initialServices.map((s) =>
        d1
          .prepare("INSERT OR IGNORE INTO services (id, name, description, price, original_price, discount_percentage, icon, badge, featured, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)")
          .bind(...s, now)
      )
    );
  }

  const hospCount = await d1.prepare("SELECT COUNT(*) as count FROM hospitals").first<{ count: number }>();
  if (!hospCount || Number(hospCount.count) === 0) {
    const initialHospitals = [
      ["hosp-1", "Paras HMRI Hospital", "Raja Bazar, Bailey Road, Patna", "Super Specialty Hospital", JSON.stringify(["Cardiology", "Oncology", "Orthopedics", "Neuro Sciences"]), 45, "NABH Accredited Partner", 1],
      ["hosp-2", "Ruban Memorial Hospital", "Patliputra Colony, Patna", "Multi-Specialty Hospital", JSON.stringify(["Gastroenterology", "Nephrology", "Urology", "Internal Medicine"]), 30, "Leading Patna Multi-Specialty", 1],
      ["hosp-3", "Mediversal Multi-Specialty Hospital", "Doctors Colony, Kankarbagh, Patna", "Advanced Multi-Specialty", JSON.stringify(["Critical Care", "Diabetology", "Pulmonology", "General Surgery"]), 28, "Emergency & ICU Tie-up", 1],
      ["hosp-4", "Ford Hospital & Research Centre", "New Bypass Road, Khemnichak, Patna", "Multi-Specialty & Trauma Centre", JSON.stringify(["Trauma Care", "Cardiology", "General Medicine", "Pediatrics"]), 22, "Specialist Network", 0],
      ["hosp-5", "AIIMS & PMCH Senior Specialists Network", "Patna City & Phulwarisharif, Patna", "Doctor Consultation & Clinical Tie-up", JSON.stringify(["Advanced Pathology", "Endocrinology", "Rheumatology", "Hematology"]), 50, "Apex Doctor Tie-up", 1],
    ];
    await d1.batch(
      initialHospitals.map((h) =>
        d1
          .prepare("INSERT OR IGNORE INTO hospitals (id, name, location, type, specialities, doctor_network_count, badge, is_featured, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)")
          .bind(...h, now)
      )
    );
  }

  const labCount = await d1.prepare("SELECT COUNT(*) as count FROM partner_labs").first<{ count: number }>();
  if (!labCount || Number(labCount.count) === 0) {
    const initialLabs = [
      ["lab-1", "Dr. Lal PathLabs", "NABL & CAP Certified", "National Reference Laboratory", "India's premier diagnostic chain. Comprehensive 4,500+ diagnostic tests with ultra-sensitive robotic analyzers.", "6 – 12 Hours", "Top Prescribed", 1],
      ["lab-2", "Thyrocare Technologies", "NABL, CAP & ICMR Approved", "Preventive Care & Hormone Specialist", "World-class automated testing for Thyroid, Lipid, Liver, Vitamin D/B12, and comprehensive preventive packages.", "8 – 14 Hours", "Most Affordable", 1],
      ["lab-3", "Agilus Diagnostics (SRL)", "NABL Accredited Super-Lab", "Multi-Disciplinary Diagnostic Lab", "Advanced specialized diagnostic testing across Histopathology, Cytology, and molecular pathology.", "8 – 16 Hours", "Doctor Trusted", 1],
      ["lab-4", "Pathkind Diagnostics", "NABL Certified Bihar Hub", "Rapid Clinical Pathology Lab", "State-of-the-art diagnostic processing hub in Bihar delivering precise routine & specialized clinical reports.", "4 – 8 Hours", "Fast Turnaround", 1],
      ["lab-5", "Karim Path Lab In-House Center", "NABL Calibrated Equipment", "Express Doorstep Diagnostic Lab", "Direct sterile doorstep sample collection with fast-track emergency testing and instant WhatsApp report delivery.", "4 – 6 Hours", "Express 4 Hr Delivery", 1],
    ];
    await d1.batch(
      initialLabs.map((l) =>
        d1
          .prepare("INSERT OR IGNORE INTO partner_labs (id, name, accreditation, category, description, turnaround_time, badge, is_featured, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)")
          .bind(...l, now)
      )
    );
  }

  const subCount = await d1.prepare("SELECT COUNT(*) as count FROM subscription_plans").first<{ count: number }>();
  if (!subCount || Number(subCount.count) === 0) {
    const initialSubs = [
      ["sub-monthly-care", "Monthly Health Care Plan", "Monthly", 799, 1000, 20, "Routine monthly blood sugar, CBC & vitals monitoring with free doorstep sample collection.", JSON.stringify(["1x Free CBC & Blood Sugar Test / Month", "Free Doorstep Sample Collection", "20% Extra Off on All Other Tests", "Priority WhatsApp Reports in 6 Hrs"]), "POPULAR MONTHLY", 0, 1],
      ["sub-quarterly-family", "Family Shield Quarterly Plan", "Quarterly", 1999, 2600, 23, "Comprehensive quarterly preventive checkup for parents & family with Thyroid, LFT, KFT & Lipid screening.", JSON.stringify(["Full Body Screening Every Quarter", "Covers Up to 2 Family Members", "Free Home Sample Pick-up", "Doctor Report Consultation Support"]), "★ BEST VALUE", 1, 1],
      ["sub-annual-exec", "Annual Executive Wellness", "Yearly", 5999, 8000, 25, "Year-round diagnostic protection with 4 full-body checkups and unlimited urgent home visits.", JSON.stringify(["4x Complete Health Checkups / Year", "Unlimited Free Home Sample Collection", "25% Off Specialized Lab Tests", "Dedicated Phlebotomist Priority Slot"]), "25% OFF YEARLY", 0, 1],
    ];
    await d1.batch(
      initialSubs.map((p) =>
        d1
          .prepare("INSERT OR IGNORE INTO subscription_plans (id, name, billing_cycle, price, original_price, discount_percentage, description, features, badge, featured, active, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)")
          .bind(...p, now)
      )
    );
  }

  const revCount = await d1.prepare("SELECT COUNT(*) as count FROM reviews").first<{ count: number }>();
  if (!revCount || Number(revCount.count) === 0) {
    const initialReviews = [
      ["rev-1", "Rajesh Verma", "Kankarbagh, Patna", 5, "Saba arrived right on time at 7 AM in Kankarbagh. Blood sample collection was completely painless and I got my CBC report on WhatsApp by evening!", 1, "2 days ago"],
      ["rev-2", "Sneha Sharma", "Boring Road, Patna", 5, "Booked Full Body Checkup for my elderly parents. The digital pass generator is so fast. Polite technician and sterile kit used.", 1, "1 week ago"],
      ["rev-3", "Md. Rizwan", "Patna City", 5, "Needed urgent Dengue report for my son. Saba came within 45 minutes of WhatsApp booking. Very reliable doorstep service in Patna.", 1, "2 weeks ago"],
      ["rev-4", "Priya Kumari", "Danapur, Patna", 5, "Very clean and hygienic blood collection. Received my Thyroid and CBC PDF reports directly on WhatsApp the same evening.", 1, "3 weeks ago"],
    ];
    await d1.batch(
      initialReviews.map((r) =>
        d1
          .prepare("INSERT OR IGNORE INTO reviews (id, name, location, rating, comment, verified, date, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)")
          .bind(...r, now)
      )
    );
  }

  const setCount = await d1.prepare("SELECT COUNT(*) as count FROM site_settings").first<{ count: number }>();
  if (!setCount || Number(setCount.count) === 0) {
    await d1.batch([
      d1.prepare("INSERT OR IGNORE INTO site_settings (key, value, updated_at) VALUES (?, ?, ?)").bind("logo_url", JSON.stringify("/images/karim-logo.png"), now),
      d1.prepare("INSERT OR IGNORE INTO site_settings (key, value, updated_at) VALUES (?, ?, ?)").bind(
        "global_offer",
        JSON.stringify({ enabled: true, discountPercentage: 20, badgeText: "20% OFF", title: "FLAT 20% OFF ON ALL LAB PACKAGES" }),
        now
      ),
    ]);
  }

  d1Seeded = true;
}

export async function forceReseedD1(): Promise<{ seeded: boolean; source: string }> {
  const d1 = await getD1Binding();
  if (!d1) {
    const db = await getLocalDb();
    db.getDatabase();
    return { seeded: true, source: "Database" };
  }
  d1Seeded = false;
  await ensureD1Seeded(d1);
  return { seeded: true, source: "Cloudflare D1 (karim-path-lab-db)" };
}

export async function getServices() {
  const d1 = await getD1Binding();
  if (!d1) return (await getLocalDb()).dbGetServices();
  await ensureD1Seeded(d1);
  const { results } = await d1.prepare("SELECT * FROM services ORDER BY featured DESC, price ASC").all<any>();
  return results.map((r) => ({
    id: r.id,
    name: r.name,
    description: r.description || "",
    price: Number(r.price),
    originalPrice: Number(r.original_price),
    discountPercentage: Number(r.discount_percentage),
    icon: r.icon || "Activity",
    badge: r.badge || `${r.discount_percentage}% OFF`,
    featured: Boolean(r.featured),
  }));
}

export async function upsertService(item: any) {
  const d1 = await getD1Binding();
  if (!d1) return (await getLocalDb()).dbUpsertService(item);
  await ensureD1Seeded(d1);
  const orig = Number(item.originalPrice || item.original_price || item.price || 400);
  const disc = Number(item.discountPercentage ?? item.discount_percentage ?? 20);
  const price = item.price !== undefined ? Number(item.price) : Math.round(orig * (1 - disc / 100));
  await d1
    .prepare(
      `INSERT INTO services (id, name, description, price, original_price, discount_percentage, icon, badge, featured, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
       ON CONFLICT(id) DO UPDATE SET name=excluded.name, description=excluded.description, price=excluded.price, original_price=excluded.original_price, discount_percentage=excluded.discount_percentage, icon=excluded.icon, badge=excluded.badge, featured=excluded.featured, updated_at=excluded.updated_at`
    )
    .bind(
      item.id || `srv-${Date.now()}`,
      item.name,
      item.description || "",
      price,
      orig,
      disc,
      item.icon || "Activity",
      item.badge || (disc > 0 ? `${disc}% OFF` : "Regular Price"),
      item.featured ? 1 : 0,
      new Date().toISOString()
    )
    .run();
  return getServices();
}

export async function deleteService(id: string) {
  const d1 = await getD1Binding();
  if (!d1) return (await getLocalDb()).dbDeleteService(id);
  await ensureD1Seeded(d1);
  await d1.prepare("DELETE FROM services WHERE id = ?").bind(id).run();
  return getServices();
}

export async function applyDiscountToAll(discountPercent: number) {
  const d1 = await getD1Binding();
  if (!d1) return (await getLocalDb()).dbApplyDiscountToAll(discountPercent);
  await ensureD1Seeded(d1);
  const disc = Number(discountPercent) || 0;
  const now = new Date().toISOString();
  if (disc > 0) {
    await d1
      .prepare("UPDATE services SET price = ROUND(original_price * (1.0 - (? / 100.0))), discount_percentage = ?, badge = ? || '% OFF', updated_at = ?")
      .bind(disc, disc, String(disc), now)
      .run();
  } else {
    await d1
      .prepare("UPDATE services SET price = original_price, discount_percentage = 0, badge = 'Regular Price', updated_at = ?")
      .bind(now)
      .run();
  }
  return getServices();
}

export async function getHospitals() {
  const d1 = await getD1Binding();
  if (!d1) return (await getLocalDb()).dbGetHospitals();
  await ensureD1Seeded(d1);
  const { results } = await d1.prepare("SELECT * FROM hospitals ORDER BY is_featured DESC").all<any>();
  return results.map((r) => {
    let specs: string[] = [];
    try {
      specs = JSON.parse(r.specialities);
    } catch {
      specs = [String(r.specialities || "")];
    }
    return {
      id: r.id,
      name: r.name,
      location: r.location,
      type: r.type,
      specialities: specs,
      doctorNetworkCount: Number(r.doctor_network_count),
      badge: r.badge,
      isFeatured: Boolean(r.is_featured),
    };
  });
}

export async function upsertHospital(item: any) {
  const d1 = await getD1Binding();
  if (!d1) return (await getLocalDb()).dbUpsertHospital(item);
  await ensureD1Seeded(d1);
  const specs = Array.isArray(item.specialities) ? JSON.stringify(item.specialities) : JSON.stringify([item.specialities || "Multi-Specialty"]);
  await d1
    .prepare(
      `INSERT INTO hospitals (id, name, location, type, specialities, doctor_network_count, badge, is_featured, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
       ON CONFLICT(id) DO UPDATE SET name=excluded.name, location=excluded.location, type=excluded.type, specialities=excluded.specialities, doctor_network_count=excluded.doctor_network_count, badge=excluded.badge, is_featured=excluded.is_featured, updated_at=excluded.updated_at`
    )
    .bind(
      item.id || `hosp-${Date.now()}`,
      item.name,
      item.location,
      item.type || "Multi-Specialty Hospital",
      specs,
      Number(item.doctorNetworkCount || 15),
      item.badge || "Connected Partner",
      item.isFeatured ? 1 : 0,
      new Date().toISOString()
    )
    .run();
  return getHospitals();
}

export async function deleteHospital(id: string) {
  const d1 = await getD1Binding();
  if (!d1) return (await getLocalDb()).dbDeleteHospital(id);
  await ensureD1Seeded(d1);
  await d1.prepare("DELETE FROM hospitals WHERE id = ?").bind(id).run();
  return getHospitals();
}

export async function getPartnerLabs() {
  const d1 = await getD1Binding();
  if (!d1) return (await getLocalDb()).dbGetPartnerLabs();
  await ensureD1Seeded(d1);
  const { results } = await d1.prepare("SELECT * FROM partner_labs ORDER BY is_featured DESC").all<any>();
  return results.map((r) => ({
    id: r.id,
    name: r.name,
    accreditation: r.accreditation,
    category: r.category,
    description: r.description || "",
    turnaroundTime: r.turnaround_time,
    badge: r.badge,
    isFeatured: Boolean(r.is_featured),
  }));
}

export async function upsertPartnerLab(item: any) {
  const d1 = await getD1Binding();
  if (!d1) return (await getLocalDb()).dbUpsertPartnerLab(item);
  await ensureD1Seeded(d1);
  await d1
    .prepare(
      `INSERT INTO partner_labs (id, name, accreditation, category, description, turnaround_time, badge, is_featured, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
       ON CONFLICT(id) DO UPDATE SET name=excluded.name, accreditation=excluded.accreditation, category=excluded.category, description=excluded.description, turnaround_time=excluded.turnaround_time, badge=excluded.badge, is_featured=excluded.is_featured, updated_at=excluded.updated_at`
    )
    .bind(
      item.id || `lab-${Date.now()}`,
      item.name,
      item.accreditation,
      item.category || "Diagnostic Reference Lab",
      item.description || "",
      item.turnaroundTime || "6 – 12 Hours",
      item.badge || "Certified Partner",
      item.isFeatured ? 1 : 0,
      new Date().toISOString()
    )
    .run();
  return getPartnerLabs();
}

export async function deletePartnerLab(id: string) {
  const d1 = await getD1Binding();
  if (!d1) return (await getLocalDb()).dbDeletePartnerLab(id);
  await ensureD1Seeded(d1);
  await d1.prepare("DELETE FROM partner_labs WHERE id = ?").bind(id).run();
  return getPartnerLabs();
}

export async function getSetting(key: string, defaultValue: any = null) {
  const d1 = await getD1Binding();
  if (!d1) return (await getLocalDb()).dbGetSetting(key, defaultValue);
  await ensureD1Seeded(d1);
  const row = await d1.prepare("SELECT value FROM site_settings WHERE key = ?").bind(key).first<{ value: string }>();
  if (!row) return defaultValue;
  try {
    return JSON.parse(row.value);
  } catch {
    return row.value;
  }
}

export async function setSetting(key: string, value: any) {
  const d1 = await getD1Binding();
  if (!d1) return (await getLocalDb()).dbSetSetting(key, value);
  await ensureD1Seeded(d1);
  const valStr = typeof value === "string" ? value : JSON.stringify(value);
  await d1
    .prepare("INSERT INTO site_settings (key, value, updated_at) VALUES (?, ?, ?) ON CONFLICT(key) DO UPDATE SET value=excluded.value, updated_at=excluded.updated_at")
    .bind(key, valStr, new Date().toISOString())
    .run();
}

export async function getBookings() {
  const d1 = await getD1Binding();
  if (!d1) return (await getLocalDb()).dbGetBookings();
  await ensureD1Seeded(d1);
  const { results } = await d1.prepare("SELECT * FROM bookings ORDER BY created_at DESC").all<any>();
  return results.map((r) => ({
    id: r.id,
    refCode: r.ref_code,
    fullName: r.full_name,
    mobile: r.mobile,
    testType: r.test_type,
    prefDate: r.pref_date,
    timeSlot: r.time_slot,
    address: r.address,
    price: Number(r.price),
    originalPrice: Number(r.original_price),
    status: r.status,
    createdAt: r.created_at,
  }));
}

export async function insertBooking(booking: any) {
  const d1 = await getD1Binding();
  if (!d1) return (await getLocalDb()).dbInsertBooking(booking);
  await ensureD1Seeded(d1);
  const id = booking.id || (typeof crypto !== "undefined" && crypto.randomUUID ? crypto.randomUUID() : `bk-${Date.now()}`);
  const refCode = booking.refCode || `#KPL-${Math.floor(100000 + Math.random() * 900000)}`;
  const now = new Date().toISOString();
  await d1
    .prepare(
      `INSERT INTO bookings (id, ref_code, full_name, mobile, test_type, pref_date, time_slot, address, price, original_price, status, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .bind(
      id,
      refCode,
      booking.fullName || booking.name,
      booking.mobile,
      booking.testType || booking.test,
      booking.prefDate || booking.date || "",
      booking.timeSlot || booking.slot || "",
      booking.address || "",
      Number(booking.price || 0),
      Number(booking.originalPrice || 0),
      booking.status || "Confirmed",
      now
    )
    .run();
  return { ...booking, id, refCode, createdAt: now };
}

export async function updateBookingStatus(id: string, status: string) {
  const d1 = await getD1Binding();
  if (!d1) return (await getLocalDb()).dbUpdateBookingStatus(id, status);
  await ensureD1Seeded(d1);
  await d1.prepare("UPDATE bookings SET status = ? WHERE id = ?").bind(status, id).run();
  return getBookings();
}

export async function deleteBooking(id: string) {
  const d1 = await getD1Binding();
  if (!d1) return (await getLocalDb()).dbDeleteBooking(id);
  await ensureD1Seeded(d1);
  await d1.prepare("DELETE FROM bookings WHERE id = ?").bind(id).run();
  return getBookings();
}

export async function getReviews() {
  const d1 = await getD1Binding();
  if (!d1) return (await getLocalDb()).dbGetReviews();
  await ensureD1Seeded(d1);
  const { results } = await d1.prepare("SELECT * FROM reviews ORDER BY created_at DESC").all<any>();
  return results.map((r) => ({
    id: r.id,
    name: r.name,
    location: r.location,
    rating: Number(r.rating),
    comment: r.comment,
    verified: Boolean(r.verified),
    date: r.date || "Just now",
    createdAt: r.created_at,
  }));
}

export async function insertReview(review: any) {
  const d1 = await getD1Binding();
  if (!d1) return (await getLocalDb()).dbInsertReview(review);
  await ensureD1Seeded(d1);
  const id = review.id || `rev-${Date.now()}`;
  const now = new Date().toISOString();
  await d1
    .prepare("INSERT INTO reviews (id, name, location, rating, comment, verified, date, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)")
    .bind(id, review.name, review.location || "Verified Patient", Number(review.rating || 5), review.comment, review.verified === false ? 0 : 1, review.date || "Just now", now)
    .run();
  return { ...review, id };
}

export async function getSubscriptionPlans() {
  const d1 = await getD1Binding();
  if (!d1) return (await getLocalDb()).dbGetSubscriptionPlans();
  await ensureD1Seeded(d1);
  const { results } = await d1.prepare("SELECT * FROM subscription_plans ORDER BY featured DESC, price ASC").all<any>();
  return results.map((r) => {
    let features: string[] = [];
    try {
      const parsed = JSON.parse(r.features);
      features = Array.isArray(parsed) ? parsed : [String(parsed)];
    } catch {
      features = r.features ? [String(r.features)] : [];
    }
    return {
      id: r.id,
      name: r.name,
      billingCycle: r.billing_cycle || "Monthly",
      price: Number(r.price),
      originalPrice: Number(r.original_price),
      discountPercentage: Number(r.discount_percentage || 0),
      description: r.description || "",
      features,
      badge: r.badge || "SUBSCRIPTION",
      featured: Boolean(r.featured),
      active: r.active === undefined ? true : Boolean(r.active),
    };
  });
}

export async function upsertSubscriptionPlan(item: any) {
  const d1 = await getD1Binding();
  if (!d1) return (await getLocalDb()).dbUpsertSubscriptionPlan(item);
  await ensureD1Seeded(d1);
  const orig = Number(item.originalPrice || item.original_price || item.price || 999);
  const disc = Number(item.discountPercentage ?? item.discount_percentage ?? 20);
  const price = item.price !== undefined ? Number(item.price) : Math.round(orig * (1 - disc / 100));
  const features = Array.isArray(item.features)
    ? JSON.stringify(item.features)
    : JSON.stringify(
        String(item.features || "")
          .split(/\r?\n|,/)
          .map((f) => f.trim())
          .filter(Boolean)
      );

  await d1
    .prepare(
      `INSERT INTO subscription_plans (id, name, billing_cycle, price, original_price, discount_percentage, description, features, badge, featured, active, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
       ON CONFLICT(id) DO UPDATE SET name=excluded.name, billing_cycle=excluded.billing_cycle, price=excluded.price, original_price=excluded.original_price, discount_percentage=excluded.discount_percentage, description=excluded.description, features=excluded.features, badge=excluded.badge, featured=excluded.featured, active=excluded.active, updated_at=excluded.updated_at`
    )
    .bind(
      item.id || `sub-${Date.now()}`,
      item.name,
      item.billingCycle || "Monthly",
      price,
      orig,
      disc,
      item.description || "",
      features,
      item.badge || (disc > 0 ? `${disc}% OFF` : "SUBSCRIPTION"),
      item.featured ? 1 : 0,
      item.active === false ? 0 : 1,
      new Date().toISOString()
    )
    .run();
  return getSubscriptionPlans();
}

export async function deleteSubscriptionPlan(id: string) {
  const d1 = await getD1Binding();
  if (!d1) return (await getLocalDb()).dbDeleteSubscriptionPlan(id);
  await ensureD1Seeded(d1);
  await d1.prepare("DELETE FROM subscription_plans WHERE id = ?").bind(id).run();
  return getSubscriptionPlans();
}

export async function getDatabaseStats() {
  const d1 = await getD1Binding();
  if (!d1) return { ...(await getLocalDb()).dbGetDatabaseStats(), activeSource: "Connected" };
  await ensureD1Seeded(d1);
  const [s, h, l, b, r, sub] = await Promise.all([
    d1.prepare("SELECT COUNT(*) as count FROM services").first<{ count: number }>(),
    d1.prepare("SELECT COUNT(*) as count FROM hospitals").first<{ count: number }>(),
    d1.prepare("SELECT COUNT(*) as count FROM partner_labs").first<{ count: number }>(),
    d1.prepare("SELECT COUNT(*) as count FROM bookings").first<{ count: number }>(),
    d1.prepare("SELECT COUNT(*) as count FROM reviews").first<{ count: number }>(),
    d1.prepare("SELECT COUNT(*) as count FROM subscription_plans").first<{ count: number }>(),
  ]);
  return {
    engine: "Cloudflare D1",
    file: "karim-path-lab-db",
    status: "Active & Auto-Seeded",
    activeSource: "Cloudflare D1",
    counts: {
      services: Number(s?.count || 0),
      hospitals: Number(h?.count || 0),
      partnerLabs: Number(l?.count || 0),
      bookings: Number(b?.count || 0),
      reviews: Number(r?.count || 0),
      subscriptionPlans: Number(sub?.count || 0),
    },
  };
}
