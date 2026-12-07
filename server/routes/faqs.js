import express from 'express';
import crypto from 'node:crypto';
import { db } from '../db/database.js';
import { FAQ_CATEGORIES } from '../data/universitiesSeed.js';
import { attachUser, requireAuth } from '../middleware/auth.js';

const router = express.Router();

router.get('/', (req, res) => {
  const { university = '', category = '', q = '' } = req.query;

  const rows = db
    .prepare(`
      SELECT f.id, f.university_slug as universitySlug, u.name as universityName,
             u.short_name as universityShortName, f.category, f.question, f.answer,
             f.is_sample as isSample
      FROM university_faqs f
      INNER JOIN universities u ON u.slug = f.university_slug
      ORDER BY u.name ASC, f.category ASC
    `)
    .all();

  const queryLower = String(q).trim().toLowerCase();
  const filtered = rows.filter((item) => {
    if (university && university !== 'all' && item.universitySlug !== university) {
      return false;
    }
    if (category && category !== 'All' && item.category.toLowerCase() !== String(category).toLowerCase()) {
      return false;
    }
    if (!queryLower) return true;
    return (
      item.question.toLowerCase().includes(queryLower) ||
      item.answer.toLowerCase().includes(queryLower) ||
      item.universityName.toLowerCase().includes(queryLower) ||
      item.category.toLowerCase().includes(queryLower)
    );
  });

  res.json({
    faqs: filtered,
    categories: FAQ_CATEGORIES,
    total: filtered.length,
  });
});

router.get('/questions', attachUser, (req, res) => {
  const rows = db
    .prepare(`
      SELECT q.id, q.user_name as userName, q.university_slug as universitySlug,
             u.name as universityName, q.category, q.question, q.status, q.created_at as createdAt
      FROM user_questions q
      LEFT JOIN universities u ON u.slug = q.university_slug
      ORDER BY q.created_at DESC
      LIMIT 30
    `)
    .all();

  res.json({ questions: rows });
});

router.post('/questions', requireAuth, (req, res) => {
  const { universitySlug, category = 'Admissions', question } = req.body || {};
  if (!universitySlug || !question || !question.trim()) {
    return res.status(400).json({ error: 'University and question text are required.' });
  }

  const uni = db.prepare('SELECT slug, name FROM universities WHERE slug = ?').get(universitySlug);
  if (!uni) {
    return res.status(404).json({ error: 'Selected university not found.' });
  }

  const id = `uq_${crypto.randomUUID()}`;
  db.prepare(`
    INSERT INTO user_questions (id, user_id, user_name, university_slug, category, question)
    VALUES (?, ?, ?, ?, ?, ?)
  `).run(id, req.user.id, req.user.name, universitySlug, category, question.trim());

  const created = db
    .prepare(`
      SELECT q.id, q.user_name as userName, q.university_slug as universitySlug,
             u.name as universityName, q.category, q.question, q.status, q.created_at as createdAt
      FROM user_questions q
      LEFT JOIN universities u ON u.slug = q.university_slug
      WHERE q.id = ?
    `)
    .get(id);

  res.status(201).json({ question: created });
});

export default router;
