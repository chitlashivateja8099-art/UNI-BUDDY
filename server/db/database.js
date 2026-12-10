import { DatabaseSync } from 'node:sqlite';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { UNIVERSITIES_SEED } from '../data/universitiesSeed.js';
import { CAMPUS_MAPS_SEED } from '../data/campusMapsSeed.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dataDir = path.resolve(__dirname, '../data');
const dbPath = path.join(dataDir, 'unibuddy.db');

if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

export const db = new DatabaseSync(dbPath);
db.exec('PRAGMA journal_mode = WAL;');
db.exec('PRAGMA foreign_keys = ON;');

export function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

export function verifyPassword(password, storedHash) {
  if (!storedHash || !storedHash.includes(':')) return false;
  const [salt, keyHex] = storedHash.split(':');
  const derived = crypto.scryptSync(password, salt, 64);
  const keyBuf = Buffer.from(keyHex, 'hex');
  if (derived.length !== keyBuf.length) return false;
  return crypto.timingSafeEqual(derived, keyBuf);
}

export function initDatabase() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      email TEXT UNIQUE NOT NULL,
      password_hash TEXT,
      role TEXT NOT NULL DEFAULT 'Student' CHECK(role IN ('Student', 'Parent', 'Applicant')),
      auth_provider TEXT NOT NULL DEFAULT 'local',
      firebase_uid TEXT,
      preferred_university_slug TEXT,
      preferred_state TEXT,
      bio TEXT DEFAULT '',
      is_admin INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS universities (
      id TEXT PRIMARY KEY,
      slug TEXT UNIQUE NOT NULL,
      name TEXT NOT NULL,
      short_name TEXT NOT NULL,
      location TEXT NOT NULL,
      city TEXT NOT NULL,
      state TEXT NOT NULL,
      country TEXT NOT NULL DEFAULT 'India',
      type TEXT NOT NULL,
      established INTEGER NOT NULL,
      accreditation TEXT NOT NULL,
      tagline TEXT NOT NULL,
      website TEXT NOT NULL,
      data_disclaimer TEXT NOT NULL,
      courses_json TEXT NOT NULL,
      admission_process TEXT NOT NULL,
      eligibility TEXT NOT NULL,
      fee_structure TEXT NOT NULL,
      scholarships TEXT NOT NULL,
      hostel_facilities TEXT NOT NULL,
      placement_info TEXT NOT NULL,
      campus_facilities TEXT NOT NULL,
      contact_info_json TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS university_faqs (
      id TEXT PRIMARY KEY,
      university_slug TEXT NOT NULL,
      category TEXT NOT NULL,
      question TEXT NOT NULL,
      answer TEXT NOT NULL,
      is_sample INTEGER NOT NULL DEFAULT 1,
      FOREIGN KEY (university_slug) REFERENCES universities(slug) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS chat_messages (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      university_slug TEXT,
      role TEXT NOT NULL CHECK(role IN ('user', 'assistant')),
      content TEXT NOT NULL,
      ai_mode TEXT NOT NULL DEFAULT 'demo',
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS user_questions (
      id TEXT PRIMARY KEY,
      user_id TEXT,
      user_name TEXT NOT NULL,
      university_slug TEXT NOT NULL,
      category TEXT NOT NULL,
      question TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'Received — Under Review',
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS feedback (
      id TEXT PRIMARY KEY,
      user_id TEXT,
      user_name TEXT NOT NULL,
      user_role TEXT NOT NULL DEFAULT 'Student',
      university_slug TEXT,
      rating INTEGER NOT NULL CHECK(rating BETWEEN 1 AND 5),
      comment TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS user_favorites (
      user_id TEXT NOT NULL,
      university_slug TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      PRIMARY KEY (user_id, university_slug),
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
      FOREIGN KEY (university_slug) REFERENCES universities(slug) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS user_recent_views (
      user_id TEXT NOT NULL,
      university_slug TEXT NOT NULL,
      viewed_at TEXT NOT NULL DEFAULT (datetime('now')),
      PRIMARY KEY (user_id, university_slug),
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
      FOREIGN KEY (university_slug) REFERENCES universities(slug) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS notifications (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      title TEXT NOT NULL,
      message TEXT NOT NULL,
      is_read INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS password_resets (
      token TEXT PRIMARY KEY,
      email TEXT NOT NULL,
      expires_at INTEGER NOT NULL
    );

    CREATE TABLE IF NOT EXISTS campus_maps (
      university_slug TEXT PRIMARY KEY,
      center_lat REAL NOT NULL,
      center_lng REAL NOT NULL,
      zoom INTEGER NOT NULL DEFAULT 16,
      bbox_json TEXT NOT NULL,
      outline_polygon_json TEXT NOT NULL,
      campus_area_label TEXT NOT NULL,
      data_transparency_note TEXT NOT NULL,
      FOREIGN KEY (university_slug) REFERENCES universities(slug) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS campus_buildings (
      id TEXT PRIMARY KEY,
      university_slug TEXT NOT NULL,
      name TEXT NOT NULL,
      category TEXT NOT NULL,
      lat REAL NOT NULL,
      lng REAL NOT NULL,
      description TEXT NOT NULL,
      floor_info TEXT DEFAULT '',
      source TEXT NOT NULL DEFAULT 'Verified Campus Reference',
      created_by_user_id TEXT,
      FOREIGN KEY (university_slug) REFERENCES universities(slug) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS osm_cache (
      university_slug TEXT PRIMARY KEY,
      payload_json TEXT NOT NULL,
      fetched_at INTEGER NOT NULL,
      FOREIGN KEY (university_slug) REFERENCES universities(slug) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS student_enquiries (
      id TEXT PRIMARY KEY,
      enquiry_code TEXT UNIQUE NOT NULL,
      user_id TEXT,
      full_name TEXT NOT NULL,
      email TEXT NOT NULL,
      mobile_number TEXT NOT NULL,
      preferred_university_slug TEXT NOT NULL,
      preferred_university_name TEXT NOT NULL,
      interested_course TEXT NOT NULL,
      current_qualification TEXT NOT NULL,
      preferred_language TEXT NOT NULL,
      admission_year TEXT NOT NULL,
      enquiry_question TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'New' CHECK(status IN ('New', 'In Review', 'Contacted', 'Counselled', 'Closed')),
      admin_notes TEXT DEFAULT '',
      submission_fingerprint TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE INDEX IF NOT EXISTS idx_student_enquiries_uni ON student_enquiries(preferred_university_slug);
    CREATE INDEX IF NOT EXISTS idx_student_enquiries_fp ON student_enquiries(submission_fingerprint);
  `);

  // Safe migration for pre-existing SQLite databases lacking is_admin column
  const userCols = db.prepare('PRAGMA table_info(users)').all();
  if (!userCols.some((c) => c.name === 'is_admin')) {
    db.exec('ALTER TABLE users ADD COLUMN is_admin INTEGER NOT NULL DEFAULT 0;');
  }

  seedUniversitiesAndFaqs();
  seedCampusMaps();
  seedDemoContent();
}

function seedUniversitiesAndFaqs() {
  const upsertUni = db.prepare(`
    INSERT INTO universities (
      id, slug, name, short_name, location, city, state, country, type,
      established, accreditation, tagline, website, data_disclaimer,
      courses_json, admission_process, eligibility, fee_structure,
      scholarships, hostel_facilities, placement_info, campus_facilities, contact_info_json
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(slug) DO UPDATE SET
      name = excluded.name,
      short_name = excluded.short_name,
      location = excluded.location,
      city = excluded.city,
      state = excluded.state,
      country = excluded.country,
      type = excluded.type,
      established = excluded.established,
      accreditation = excluded.accreditation,
      tagline = excluded.tagline,
      website = excluded.website,
      data_disclaimer = excluded.data_disclaimer,
      courses_json = excluded.courses_json,
      admission_process = excluded.admission_process,
      eligibility = excluded.eligibility,
      fee_structure = excluded.fee_structure,
      scholarships = excluded.scholarships,
      hostel_facilities = excluded.hostel_facilities,
      placement_info = excluded.placement_info,
      campus_facilities = excluded.campus_facilities,
      contact_info_json = excluded.contact_info_json
  `);

  const countFaqs = db.prepare('SELECT COUNT(*) as cnt FROM university_faqs WHERE university_slug = ?');
  const insertFaq = db.prepare(`
    INSERT INTO university_faqs (id, university_slug, category, question, answer, is_sample)
    VALUES (?, ?, ?, ?, ?, 1)
  `);

  for (const uni of UNIVERSITIES_SEED) {
    upsertUni.run(
      `uni_${uni.slug}`,
      uni.slug,
      uni.name,
      uni.shortName,
      uni.location,
      uni.city,
      uni.state,
      uni.country,
      uni.type,
      uni.established,
      uni.accreditation,
      uni.tagline,
      uni.website,
      uni.dataDisclaimer,
      JSON.stringify(uni.courses),
      uni.admissionProcess,
      uni.eligibility,
      uni.feeStructure,
      uni.scholarships,
      uni.hostelFacilities,
      uni.placementInfo,
      uni.campusFacilities,
      JSON.stringify(uni.contactInfo)
    );

    const existing = countFaqs.get(uni.slug);
    if (!existing || existing.cnt === 0) {
      for (const faq of uni.faqs) {
        insertFaq.run(
          `faq_${crypto.randomUUID()}`,
          uni.slug,
          faq.category,
          faq.question,
          faq.answer
        );
      }
    }
  }
}

function seedCampusMaps() {
  const upsertMap = db.prepare(`
    INSERT INTO campus_maps (
      university_slug, center_lat, center_lng, zoom, bbox_json, outline_polygon_json, campus_area_label, data_transparency_note
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(university_slug) DO UPDATE SET
      center_lat = excluded.center_lat,
      center_lng = excluded.center_lng,
      zoom = excluded.zoom,
      bbox_json = excluded.bbox_json,
      outline_polygon_json = excluded.outline_polygon_json,
      campus_area_label = excluded.campus_area_label,
      data_transparency_note = excluded.data_transparency_note
  `);

  const upsertBuilding = db.prepare(`
    INSERT INTO campus_buildings (
      id, university_slug, name, category, lat, lng, description, floor_info, source
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(id) DO UPDATE SET
      name = excluded.name,
      category = excluded.category,
      lat = excluded.lat,
      lng = excluded.lng,
      description = excluded.description,
      floor_info = excluded.floor_info,
      source = excluded.source
  `);

  for (const camp of CAMPUS_MAPS_SEED) {
    upsertMap.run(
      camp.slug,
      camp.centerLat,
      camp.centerLng,
      camp.zoom,
      JSON.stringify(camp.bbox),
      JSON.stringify(camp.outlinePolygon),
      camp.campusAreaLabel,
      camp.dataTransparencyNote
    );

    for (const b of camp.landmarks) {
      upsertBuilding.run(
        b.id,
        camp.slug,
        b.name,
        b.category,
        b.lat,
        b.lng,
        b.description,
        b.floorInfo || '',
        b.source
      );
    }
  }
}

function seedDemoContent() {
  const demoEmail = 'student@unibuddy.edu';
  const existingDemo = db.prepare('SELECT id FROM users WHERE email = ?').get(demoEmail);

  if (!existingDemo) {
    const demoId = 'usr_demo_student';
    db.prepare(`
      INSERT INTO users (id, name, email, password_hash, role, auth_provider, preferred_university_slug, preferred_state, bio)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      demoId,
      'Aarav Sharma',
      demoEmail,
      hashPassword('UniBuddy@2026'),
      'Student',
      'local',
      'reva-university',
      'Karnataka',
      'Exploring B.Tech Computer Science and Engineering programs across India.'
    );

    db.prepare(`
      INSERT OR IGNORE INTO user_favorites (user_id, university_slug) VALUES (?, ?), (?, ?)
    `).run(demoId, 'reva-university', demoId, 'iit-bombay');

    db.prepare(`
      INSERT OR IGNORE INTO user_recent_views (user_id, university_slug) VALUES (?, ?), (?, ?)
    `).run(demoId, 'reva-university', demoId, 'iit-madras');

    db.prepare(`
      INSERT INTO notifications (id, user_id, title, message, is_read)
      VALUES (?, ?, ?, ?, 0), (?, ?, ?, ?, 0)
    `).run(
      `notif_${crypto.randomUUID()}`,
      demoId,
      'Welcome to UniBuddy!',
      'Select any university on the dashboard or chat panel to get scoped AI answers and voice guidance.',
      `notif_${crypto.randomUUID()}`,
      demoId,
      'Compare Universities Side-by-Side',
      'Try comparing REVA University, VIT Vellore, and IIT Bombay on the Compare page.'
    );
  }

  const fbCount = db.prepare('SELECT COUNT(*) as cnt FROM feedback').get();
  if (!fbCount || fbCount.cnt === 0) {
    const insertFb = db.prepare(`
      INSERT INTO feedback (id, user_id, user_name, user_role, university_slug, rating, comment)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `);
    insertFb.run(
      `fb_${crypto.randomUUID()}`,
      null,
      'Priya Nair',
      'Parent',
      'manipal-university',
      5,
      'Comparing hostel facilities and scholarship rules across Manipal, VIT, and REVA in one table saved our family hours of research.'
    );
    insertFb.run(
      `fb_${crypto.randomUUID()}`,
      null,
      'Rohan Deshmukh',
      'Applicant',
      'iit-bombay',
      5,
      'The voice assistant switching smoothly to IIT Bombay when I asked about MCM scholarships feels genuinely smart.'
    );
  }

  // Ensure authorized administrator account exists (env-configurable)
  const adminEmail = (process.env.ADMIN_EMAIL || 'admin@unibuddy.edu').trim().toLowerCase();
  const adminPassword = (process.env.ADMIN_PASSWORD || 'Admin@UniBuddy2026').trim();
  const existingAdmin = db.prepare('SELECT id, is_admin FROM users WHERE email = ?').get(adminEmail);
  if (!existingAdmin) {
    db.prepare(`
      INSERT INTO users (id, name, email, password_hash, role, auth_provider, preferred_university_slug, is_admin, bio)
      VALUES (?, ?, ?, ?, 'Applicant', 'local', 'reva-university', 1, ?)
    `).run(
      'usr_admin_unibuddy',
      'UniBuddy Admissions Admin',
      adminEmail,
      hashPassword(adminPassword),
      'Authorized UniBuddy Counselling & Admissions Administrator'
    );
  } else if (!existingAdmin.is_admin) {
    db.prepare('UPDATE users SET is_admin = 1 WHERE id = ?').run(existingAdmin.id);
  }

  const extraAdmins = (process.env.ADMIN_EMAILS || '')
    .split(',')
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);
  for (const email of extraAdmins) {
    db.prepare('UPDATE users SET is_admin = 1 WHERE email = ?').run(email);
  }
}

export function createWelcomeNotifications(userId) {
  db.prepare(`
    INSERT INTO notifications (id, user_id, title, message, is_read)
    VALUES (?, ?, ?, ?, 0), (?, ?, ?, ?, 0)
  `).run(
    `notif_${crypto.randomUUID()}`,
    userId,
    'Welcome to UniBuddy!',
    'Your account is ready. Pick any university to explore verified profiles, FAQs, and voice-enabled AI guidance.',
    `notif_${crypto.randomUUID()}`,
    userId,
    'Voice Assistant Ready',
    'Click the microphone icon in the right-side AI panel and try: "Hey UniBuddy, tell me about scholarships at IIT Bombay."'
  );
}
