import express from 'express';
import crypto from 'node:crypto';
import { db } from '../db/database.js';
import { attachUser, requireAuth } from '../middleware/auth.js';
import { getGalleryForUniversity } from '../data/universityGallerySeed.js';

const router = express.Router();

function formatUniversity(row) {
  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    shortName: row.short_name,
    location: row.location,
    city: row.city,
    state: row.state,
    country: row.country,
    type: row.type,
    established: row.established,
    accreditation: row.accreditation,
    tagline: row.tagline,
    website: row.website,
    dataDisclaimer: row.data_disclaimer,
    courses: JSON.parse(row.courses_json || '[]'),
    admissionProcess: row.admission_process,
    eligibility: row.eligibility,
    feeStructure: row.fee_structure,
    scholarships: row.scholarships,
    hostelFacilities: row.hostel_facilities,
    placementInfo: row.placement_info,
    campusFacilities: row.campus_facilities,
    contactInfo: JSON.parse(row.contact_info_json || '{}'),
    gallery: getGalleryForUniversity(row.slug),
  };
}

router.get('/', attachUser, (req, res) => {
  const { q = '', state = '', type = '' } = req.query;
  const allRows = db.prepare('SELECT * FROM universities ORDER BY name ASC').all();

  const states = [...new Set(allRows.map((r) => r.state))].sort();
  const types = [...new Set(allRows.map((r) => r.type))].sort();

  const queryLower = String(q).trim().toLowerCase();
  const filtered = allRows
    .map(formatUniversity)
    .filter((u) => {
      if (state && state !== 'All' && u.state.toLowerCase() !== String(state).toLowerCase()) {
        return false;
      }
      if (type && type !== 'All' && u.type.toLowerCase() !== String(type).toLowerCase()) {
        return false;
      }
      if (!queryLower) return true;
      return (
        u.name.toLowerCase().includes(queryLower) ||
        u.shortName.toLowerCase().includes(queryLower) ||
        u.location.toLowerCase().includes(queryLower) ||
        u.state.toLowerCase().includes(queryLower) ||
        u.courses.some((c) => c.toLowerCase().includes(queryLower))
      );
    });

  res.json({
    universities: filtered,
    filters: { states, types },
    total: filtered.length,
  });
});

router.get('/compare', (req, res) => {
  const rawIds = String(req.query.ids || '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean)
    .slice(0, 4);

  if (rawIds.length === 0) {
    return res.json({ universities: [] });
  }

  const placeholders = rawIds.map(() => '?').join(',');
  const rows = db
    .prepare(`SELECT * FROM universities WHERE slug IN (${placeholders})`)
    .all(...rawIds);

  const bySlug = new Map(rows.map((r) => [r.slug, formatUniversity(r)]));
  const ordered = rawIds.map((slug) => bySlug.get(slug)).filter(Boolean);
  res.json({ universities: ordered });
});

router.post('/', requireAuth, (req, res) => {
  try {
    const {
      name,
      shortName,
      city,
      state,
      location,
      type = 'University / College',
      established = 2000,
      website = 'https://www.education.gov.in',
      courses = ['Undergraduate & Postgraduate Programs (Check official portal)'],
      lat,
      lng,
      bbox,
    } = req.body || {};

    if (!name || !name.trim() || !city || !city.trim() || !state || !state.trim()) {
      return res.status(400).json({ error: 'College name, city, and state are required.' });
    }
    if (typeof lat !== 'number' || typeof lng !== 'number') {
      return res.status(400).json({ error: 'Valid numeric campus latitude and longitude are required.' });
    }

    const baseSlug = name
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '');
    let slug = baseSlug;
    let suffix = 2;
    while (db.prepare('SELECT 1 FROM universities WHERE slug = ?').get(slug)) {
      slug = `${baseSlug}-${suffix++}`;
    }

    const cleanName = name.trim();
    const cleanShort = (shortName && shortName.trim()) || cleanName.split(' ').slice(0, 2).join(' ');
    const cleanLoc = (location && location.trim()) || `${city.trim()}, ${state.trim()}`;
    const safeCourses = Array.isArray(courses) && courses.length ? courses : ['Undergraduate & Postgraduate Programs'];

    db.prepare(`
      INSERT INTO universities (
        id, slug, name, short_name, location, city, state, country, type,
        established, accreditation, tagline, website, data_disclaimer,
        courses_json, admission_process, eligibility, fee_structure,
        scholarships, hostel_facilities, placement_info, campus_facilities, contact_info_json
      ) VALUES (?, ?, ?, ?, ?, ?, ?, 'India', ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      `uni_${slug}`,
      slug,
      cleanName,
      cleanShort,
      cleanLoc,
      city.trim(),
      state.trim(),
      type,
      Number(established) || 2000,
      'Community-Added Institution — Verify official accreditation on portal',
      `Campus profile added by ${req.user.name} with OpenStreetMap geographic mapping.`,
      website,
      'Community-added institution profile. Live map buildings are queried from OpenStreetMap when available; verify official academic details on the college website.',
      JSON.stringify(safeCourses),
      'Check official university admissions portal for current entrance tests and counselling schedules.',
      'Check program-specific eligibility criteria on the official admissions page.',
      'Refer to official university fee circulars for exact annual tuition and hostel charges.',
      'Verify merit, need-based, and state/central scholarship schemes on the official portal.',
      'Check campus hostel availability and residential rules with university student affairs.',
      'Consult the college Career / Placement Cell for latest recruiter statistics.',
      'Explore live OpenStreetMap buildings, roads, and campus amenities on the Campus Map tab.',
      JSON.stringify({ address: cleanLoc, email: 'Refer official website', phone: 'Refer official website' })
    );

    const dLat = 0.0038;
    const dLng = 0.0044;
    const safeBbox =
      Array.isArray(bbox) && bbox.length === 4
        ? bbox
        : [
            Number((lat - dLat).toFixed(6)),
            Number((lng - dLng).toFixed(6)),
            Number((lat + dLat).toFixed(6)),
            Number((lng + dLng).toFixed(6)),
          ];

    const outlinePolygon = [
      [safeBbox[2], safeBbox[1]],
      [safeBbox[2], safeBbox[3]],
      [safeBbox[0], safeBbox[3]],
      [safeBbox[0], safeBbox[1]],
    ];

    db.prepare(`
      INSERT INTO campus_maps (
        university_slug, center_lat, center_lng, zoom, bbox_json, outline_polygon_json, campus_area_label, data_transparency_note
      ) VALUES (?, ?, ?, 16, ?, ?, ?, ?)
    `).run(
      slug,
      lat,
      lng,
      JSON.stringify(safeBbox),
      JSON.stringify(outlinePolygon),
      `${cleanName} Campus (${cleanLoc})`,
      'Community-added campus coordinates. Live building footprints and roads are queried from OpenStreetMap Overpass API; if sparse, only the verified campus coordinate outline and community pins are displayed.'
    );

    db.prepare(`
      INSERT INTO campus_buildings (id, university_slug, name, category, lat, lng, description, floor_info, source, created_by_user_id)
      VALUES (?, ?, ?, 'Entrance / Exit', ?, ?, ?, 'Campus Center', 'Verified Campus Reference', ?)
    `).run(
      `ref_${slug}_center_${crypto.randomUUID().slice(0, 6)}`,
      slug,
      `${cleanShort} Campus Center / Main Entry`,
      lat,
      lng,
      `Primary campus coordinate marker for ${cleanName} (${cleanLoc}).`,
      req.user.id
    );

    const created = db.prepare('SELECT * FROM universities WHERE slug = ?').get(slug);
    res.status(201).json({ university: formatUniversity(created) });
  } catch (err) {
    console.error('Create university error:', err);
    res.status(500).json({ error: 'Unable to add university right now.' });
  }
});

router.get('/user/highlights', requireAuth, (req, res) => {
  const favRows = db
    .prepare(`
      SELECT u.* FROM universities u
      INNER JOIN user_favorites f ON f.university_slug = u.slug
      WHERE f.user_id = ?
      ORDER BY f.created_at DESC
    `)
    .all(req.user.id);

  const recentRows = db
    .prepare(`
      SELECT u.*, r.viewed_at FROM universities u
      INNER JOIN user_recent_views r ON r.university_slug = u.slug
      WHERE r.user_id = ?
      ORDER BY r.viewed_at DESC
      LIMIT 6
    `)
    .all(req.user.id);

  res.json({
    favorites: favRows.map(formatUniversity),
    recentViews: recentRows.map(formatUniversity),
  });
});

router.get('/:slug', attachUser, (req, res) => {
  const { slug } = req.params;
  const row = db.prepare('SELECT * FROM universities WHERE slug = ?').get(slug);
  if (!row) {
    return res.status(404).json({ error: 'University not found.' });
  }

  if (req.user) {
    db.prepare(`
      INSERT INTO user_recent_views (user_id, university_slug, viewed_at)
      VALUES (?, ?, datetime('now'))
      ON CONFLICT(user_id, university_slug) DO UPDATE SET viewed_at = datetime('now')
    `).run(req.user.id, slug);
  }

  const faqs = db
    .prepare('SELECT id, university_slug as universitySlug, category, question, answer, is_sample as isSample FROM university_faqs WHERE university_slug = ? ORDER BY category ASC')
    .all(slug);

  let isFavorite = false;
  if (req.user) {
    const fav = db
      .prepare('SELECT 1 FROM user_favorites WHERE user_id = ? AND university_slug = ?')
      .get(req.user.id, slug);
    isFavorite = Boolean(fav);
  }

  res.json({
    university: formatUniversity(row),
    faqs,
    isFavorite,
  });
});

router.post('/:slug/favorite', requireAuth, (req, res) => {
  const { slug } = req.params;
  const uni = db.prepare('SELECT slug FROM universities WHERE slug = ?').get(slug);
  if (!uni) {
    return res.status(404).json({ error: 'University not found.' });
  }

  const existing = db
    .prepare('SELECT 1 FROM user_favorites WHERE user_id = ? AND university_slug = ?')
    .get(req.user.id, slug);

  if (existing) {
    db.prepare('DELETE FROM user_favorites WHERE user_id = ? AND university_slug = ?').run(
      req.user.id,
      slug
    );
  } else {
    db.prepare('INSERT INTO user_favorites (user_id, university_slug) VALUES (?, ?)').run(
      req.user.id,
      slug
    );
  }

  const favorites = db
    .prepare('SELECT university_slug FROM user_favorites WHERE user_id = ? ORDER BY created_at DESC')
    .all(req.user.id)
    .map((r) => r.university_slug);

  res.json({ isFavorite: !existing, favorites });
});

export default router;
