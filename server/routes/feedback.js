import express from 'express';
import crypto from 'node:crypto';
import { db } from '../db/database.js';
import { requireAuth } from '../middleware/auth.js';

const router = express.Router();

router.get('/', (_req, res) => {
  const rows = db
    .prepare(`
      SELECT f.id, f.user_name as userName, f.user_role as userRole,
             f.university_slug as universitySlug, u.name as universityName,
             f.rating, f.comment, f.created_at as createdAt
      FROM feedback f
      LEFT JOIN universities u ON u.slug = f.university_slug
      ORDER BY f.created_at DESC
      LIMIT 30
    `)
    .all();

  const stats = db
    .prepare('SELECT COUNT(*) as total, COALESCE(AVG(rating), 0) as averageRating FROM feedback')
    .get();

  res.json({
    feedback: rows,
    stats: {
      total: stats.total,
      averageRating: Number(Number(stats.averageRating).toFixed(1)),
    },
  });
});

router.post('/', requireAuth, (req, res) => {
  const { universitySlug = null, rating, comment } = req.body || {};
  const numericRating = Number(rating);

  if (!Number.isInteger(numericRating) || numericRating < 1 || numericRating > 5) {
    return res.status(400).json({ error: 'Rating must be an integer between 1 and 5.' });
  }
  if (!comment || !comment.trim()) {
    return res.status(400).json({ error: 'Please enter a feedback comment.' });
  }

  const cleanSlug = universitySlug ? String(universitySlug).trim() : null;
  if (cleanSlug) {
    const uni = db.prepare('SELECT slug FROM universities WHERE slug = ?').get(cleanSlug);
    if (!uni) {
      return res.status(404).json({ error: 'Selected university not found.' });
    }
  }

  const id = `fb_${crypto.randomUUID()}`;
  db.prepare(`
    INSERT INTO feedback (id, user_id, user_name, user_role, university_slug, rating, comment)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `).run(id, req.user.id, req.user.name, req.user.role, cleanSlug, numericRating, comment.trim());

  const created = db
    .prepare(`
      SELECT f.id, f.user_name as userName, f.user_role as userRole,
             f.university_slug as universitySlug, u.name as universityName,
             f.rating, f.comment, f.created_at as createdAt
      FROM feedback f
      LEFT JOIN universities u ON u.slug = f.university_slug
      WHERE f.id = ?
    `)
    .get(id);

  res.status(201).json({ feedback: created });
});

export default router;
