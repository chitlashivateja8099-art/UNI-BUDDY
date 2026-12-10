import crypto from 'node:crypto';
import { Pool } from 'pg';
import { db } from './database.js';

export const ENQUIRY_STATUSES = ['New', 'In Review', 'Contacted', 'Counselled', 'Closed'];

let pgPool = null;
let pgReady = false;

function hasPostgresConfig() {
  return Boolean((process.env.DATABASE_URL || '').trim());
}

export function getEnquiryStorageMode() {
  return pgReady ? 'postgresql' : 'sqlite';
}

function mapEnquiryRow(row) {
  if (!row) return null;
  return {
    id: row.id,
    enquiryCode: row.enquiry_code,
    userId: row.user_id || null,
    fullName: row.full_name,
    email: row.email,
    mobileNumber: row.mobile_number,
    preferredUniversitySlug: row.preferred_university_slug,
    preferredUniversityName: row.preferred_university_name,
    interestedCourse: row.interested_course,
    currentQualification: row.current_qualification,
    preferredLanguage: row.preferred_language,
    admissionYear: row.admission_year,
    enquiryQuestion: row.enquiry_question,
    status: row.status,
    adminNotes: row.admin_notes || '',
    createdAt: row.created_at instanceof Date ? row.created_at.toISOString() : row.created_at,
    updatedAt: row.updated_at instanceof Date ? row.updated_at.toISOString() : row.updated_at,
  };
}

export async function initEnquiryStore() {
  if (!hasPostgresConfig()) {
    pgReady = false;
    return;
  }

  try {
    const connStr = process.env.DATABASE_URL.trim();
    const needsSsl =
      !/localhost|127\.0\.0\.1/i.test(connStr) || process.env.PGSSLMODE === 'require';

    pgPool = new Pool({
      connectionString: connStr,
      ssl: needsSsl ? { rejectUnauthorized: false } : false,
      max: 8,
    });

    await pgPool.query(`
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
        status TEXT NOT NULL DEFAULT 'New',
        admin_notes TEXT DEFAULT '',
        submission_fingerprint TEXT NOT NULL,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
      CREATE INDEX IF NOT EXISTS idx_pg_enquiries_uni ON student_enquiries(preferred_university_slug);
      CREATE INDEX IF NOT EXISTS idx_pg_enquiries_fp ON student_enquiries(submission_fingerprint);
    `);

    pgReady = true;
  } catch (err) {
    console.error('PostgreSQL enquiry store init failed, falling back to SQLite:', err?.message || err);
    pgPool = null;
    pgReady = false;
  }
}

export function buildSubmissionFingerprint({
  email,
  mobileNumber,
  preferredUniversitySlug,
  interestedCourse,
  enquiryQuestion,
}) {
  const canonical = [
    String(email).trim().toLowerCase(),
    String(mobileNumber).replace(/\D/g, ''),
    String(preferredUniversitySlug).trim().toLowerCase(),
    String(interestedCourse).trim().toLowerCase(),
    String(enquiryQuestion).trim().toLowerCase().replace(/\s+/g, ' '),
  ].join('|');
  return crypto.createHash('sha256').update(canonical).digest('hex');
}

function generateEnquiryCode() {
  const year = new Date().getUTCFullYear();
  const suffix = crypto.randomBytes(3).toString('hex').toUpperCase();
  return `UNI-${year}-${suffix}`;
}

export async function findDuplicateEnquiry(fingerprint) {
  if (pgReady && pgPool) {
    const res = await pgPool.query(
      'SELECT * FROM student_enquiries WHERE submission_fingerprint = $1 ORDER BY created_at DESC LIMIT 1',
      [fingerprint]
    );
    return mapEnquiryRow(res.rows[0]);
  }
  const row = db
    .prepare(
      'SELECT * FROM student_enquiries WHERE submission_fingerprint = ? ORDER BY created_at DESC LIMIT 1'
    )
    .get(fingerprint);
  return mapEnquiryRow(row);
}

export async function createEnquiry(payload) {
  const id = `enq_${crypto.randomUUID()}`;
  const enquiryCode = generateEnquiryCode();
  const nowIso = new Date().toISOString();

  if (pgReady && pgPool) {
    const res = await pgPool.query(
      `INSERT INTO student_enquiries (
        id, enquiry_code, user_id, full_name, email, mobile_number,
        preferred_university_slug, preferred_university_name, interested_course,
        current_qualification, preferred_language, admission_year, enquiry_question,
        status, admin_notes, submission_fingerprint, created_at, updated_at
      ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,'New','',$14,$15,$16)
      RETURNING *`,
      [
        id,
        enquiryCode,
        payload.userId || null,
        payload.fullName,
        payload.email,
        payload.mobileNumber,
        payload.preferredUniversitySlug,
        payload.preferredUniversityName,
        payload.interestedCourse,
        payload.currentQualification,
        payload.preferredLanguage,
        payload.admissionYear,
        payload.enquiryQuestion,
        payload.submissionFingerprint,
        nowIso,
        nowIso,
      ]
    );
    return mapEnquiryRow(res.rows[0]);
  }

  db.prepare(`
    INSERT INTO student_enquiries (
      id, enquiry_code, user_id, full_name, email, mobile_number,
      preferred_university_slug, preferred_university_name, interested_course,
      current_qualification, preferred_language, admission_year, enquiry_question,
      status, admin_notes, submission_fingerprint, created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'New', '', ?, ?, ?)
  `).run(
    id,
    enquiryCode,
    payload.userId || null,
    payload.fullName,
    payload.email,
    payload.mobileNumber,
    payload.preferredUniversitySlug,
    payload.preferredUniversityName,
    payload.interestedCourse,
    payload.currentQualification,
    payload.preferredLanguage,
    payload.admissionYear,
    payload.enquiryQuestion,
    payload.submissionFingerprint,
    nowIso,
    nowIso
  );

  const created = db.prepare('SELECT * FROM student_enquiries WHERE id = ?').get(id);
  return mapEnquiryRow(created);
}

export async function listUserEnquiries({ userId, email }) {
  if (pgReady && pgPool) {
    const res = await pgPool.query(
      'SELECT * FROM student_enquiries WHERE user_id = $1 OR LOWER(email) = LOWER($2) ORDER BY created_at DESC LIMIT 50',
      [userId || '', email || '']
    );
    return res.rows.map(mapEnquiryRow);
  }
  const rows = db
    .prepare(
      'SELECT * FROM student_enquiries WHERE user_id = ? OR LOWER(email) = LOWER(?) ORDER BY created_at DESC LIMIT 50'
    )
    .all(userId || '', email || '');
  return rows.map(mapEnquiryRow);
}

export async function listEnquiries({ q = '', university = '', course = '', status = '' } = {}) {
  let rows;
  if (pgReady && pgPool) {
    const res = await pgPool.query('SELECT * FROM student_enquiries ORDER BY created_at DESC');
    rows = res.rows.map(mapEnquiryRow);
  } else {
    rows = db.prepare('SELECT * FROM student_enquiries ORDER BY created_at DESC').all().map(mapEnquiryRow);
  }

  const distinctUniversities = [
    ...new Map(rows.map((r) => [r.preferredUniversitySlug, r.preferredUniversityName])).entries(),
  ].map(([slug, name]) => ({ slug, name }));
  const distinctCourses = [...new Set(rows.map((r) => r.interestedCourse))].sort();

  const searchLower = String(q).trim().toLowerCase();
  const uniFilter = String(university).trim().toLowerCase();
  const courseFilter = String(course).trim().toLowerCase();
  const statusFilter = String(status).trim().toLowerCase();

  const filtered = rows.filter((r) => {
    if (uniFilter && uniFilter !== 'all' && r.preferredUniversitySlug.toLowerCase() !== uniFilter) {
      return false;
    }
    if (courseFilter && courseFilter !== 'all' && r.interestedCourse.toLowerCase() !== courseFilter) {
      return false;
    }
    if (statusFilter && statusFilter !== 'all' && r.status.toLowerCase() !== statusFilter) {
      return false;
    }
    if (!searchLower) return true;
    return (
      r.fullName.toLowerCase().includes(searchLower) ||
      r.email.toLowerCase().includes(searchLower) ||
      r.mobileNumber.toLowerCase().includes(searchLower) ||
      r.enquiryCode.toLowerCase().includes(searchLower) ||
      r.preferredUniversityName.toLowerCase().includes(searchLower) ||
      r.interestedCourse.toLowerCase().includes(searchLower) ||
      r.enquiryQuestion.toLowerCase().includes(searchLower)
    );
  });

  return {
    enquiries: filtered,
    filters: {
      universities: distinctUniversities,
      courses: distinctCourses,
      statuses: ENQUIRY_STATUSES,
    },
    total: filtered.length,
    storage: getEnquiryStorageMode(),
  };
}

export async function updateEnquiryStatus(id, { status, adminNotes }) {
  if (!ENQUIRY_STATUSES.includes(status)) {
    const err = new Error(`Invalid status. Must be one of: ${ENQUIRY_STATUSES.join(', ')}`);
    err.statusCode = 400;
    throw err;
  }

  const nowIso = new Date().toISOString();
  if (pgReady && pgPool) {
    const res = await pgPool.query(
      `UPDATE student_enquiries
       SET status = $1, admin_notes = COALESCE($2, admin_notes), updated_at = $3
       WHERE id = $4
       RETURNING *`,
      [status, adminNotes !== undefined ? adminNotes : null, nowIso, id]
    );
    return mapEnquiryRow(res.rows[0]);
  }

  const existing = db.prepare('SELECT * FROM student_enquiries WHERE id = ?').get(id);
  if (!existing) return null;

  db.prepare(
    'UPDATE student_enquiries SET status = ?, admin_notes = ?, updated_at = ? WHERE id = ?'
  ).run(
    status,
    adminNotes !== undefined ? String(adminNotes) : existing.admin_notes || '',
    nowIso,
    id
  );

  const updated = db.prepare('SELECT * FROM student_enquiries WHERE id = ?').get(id);
  return mapEnquiryRow(updated);
}

function escapeCsvCell(val) {
  const s = String(val ?? '');
  if (/[",\r\n]/.test(s)) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

export function enquiriesToCsv(enquiries) {
  const headers = [
    'Enquiry ID',
    'Student Full Name',
    'Email',
    'Mobile Number',
    'Preferred University',
    'Interested Course',
    'Current Qualification',
    'Preferred Language',
    'Admission Year',
    'Status',
    'Enquiry Question',
    'Admin Notes',
    'Submitted At',
  ];

  const lines = [headers.map(escapeCsvCell).join(',')];
  for (const e of enquiries) {
    lines.push(
      [
        e.enquiryCode,
        e.fullName,
        e.email,
        e.mobileNumber,
        e.preferredUniversityName,
        e.interestedCourse,
        e.currentQualification,
        e.preferredLanguage,
        e.admissionYear,
        e.status,
        e.enquiryQuestion,
        e.adminNotes,
        e.createdAt,
      ]
        .map(escapeCsvCell)
        .join(',')
    );
  }
  return lines.join('\r\n');
}
