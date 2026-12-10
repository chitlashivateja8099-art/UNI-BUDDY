import express from 'express';
import crypto from 'node:crypto';
import { db } from '../db/database.js';
import { requireAuth } from '../middleware/auth.js';
import { generateChatReply, getAiStatus } from '../services/geminiService.js';

const router = express.Router();

router.get('/', requireAuth, (req, res) => {
  const { universitySlug = '' } = req.query;

  let rows;
  if (universitySlug) {
    rows = db
      .prepare(`
        SELECT id, university_slug as universitySlug, role, content, ai_mode as aiMode, created_at as createdAt
        FROM chat_messages
        WHERE user_id = ? AND university_slug = ?
        ORDER BY created_at ASC, rowid ASC
        LIMIT 80
      `)
      .all(req.user.id, universitySlug);
  } else {
    rows = db
      .prepare(`
        SELECT id, university_slug as universitySlug, role, content, ai_mode as aiMode, created_at as createdAt
        FROM chat_messages
        WHERE user_id = ? AND (university_slug IS NULL OR university_slug = '')
        ORDER BY created_at ASC, rowid ASC
        LIMIT 80
      `)
      .all(req.user.id);
  }

  res.json({
    messages: rows,
    aiStatus: getAiStatus(),
  });
});

router.post('/', requireAuth, async (req, res) => {
  try {
    const { message, universitySlug = '', languageCode = 'en-IN' } = req.body || {};
    if (!message || !message.trim()) {
      return res.status(400).json({ error: 'Message content cannot be empty.' });
    }

    const cleanSlug = universitySlug ? String(universitySlug).trim() : null;
    if (cleanSlug) {
      const uni = db.prepare('SELECT slug FROM universities WHERE slug = ?').get(cleanSlug);
      if (!uni) {
        return res.status(404).json({ error: 'Selected university not found.' });
      }
    }

    const cleanMessage = message.trim();

    // Fetch scoped recent history for context before inserting current turn
    const historyRows = cleanSlug
      ? db
          .prepare(`
            SELECT role, content FROM chat_messages
            WHERE user_id = ? AND university_slug = ?
            ORDER BY rowid DESC LIMIT 10
          `)
          .all(req.user.id, cleanSlug)
          .reverse()
      : db
          .prepare(`
            SELECT role, content FROM chat_messages
            WHERE user_id = ? AND (university_slug IS NULL OR university_slug = '')
            ORDER BY rowid DESC LIMIT 10
          `)
          .all(req.user.id)
          .reverse();

    const userMsgId = `msg_${crypto.randomUUID()}`;
    db.prepare(`
      INSERT INTO chat_messages (id, user_id, university_slug, role, content, ai_mode)
      VALUES (?, ?, ?, 'user', ?, ?)
    `).run(userMsgId, req.user.id, cleanSlug, cleanMessage, getAiStatus().mode);

    const aiResult = await generateChatReply({
      message: cleanMessage,
      universitySlug: cleanSlug,
      history: historyRows,
      languageCode,
    });

    const assistantMsgId = `msg_${crypto.randomUUID()}`;
    db.prepare(`
      INSERT INTO chat_messages (id, user_id, university_slug, role, content, ai_mode)
      VALUES (?, ?, ?, 'assistant', ?, ?)
    `).run(assistantMsgId, req.user.id, cleanSlug, aiResult.reply, aiResult.aiMode);

    const userMsg = db
      .prepare('SELECT id, university_slug as universitySlug, role, content, ai_mode as aiMode, created_at as createdAt FROM chat_messages WHERE id = ?')
      .get(userMsgId);
    const assistantMsg = db
      .prepare('SELECT id, university_slug as universitySlug, role, content, ai_mode as aiMode, created_at as createdAt FROM chat_messages WHERE id = ?')
      .get(assistantMsgId);

    res.json({
      userMessage: userMsg,
      assistantMessage: assistantMsg,
      mapAction: aiResult.mapAction || null,
      suggestedLinks: aiResult.suggestedLinks || [],
      followUpSuggestions: aiResult.followUpSuggestions || [],
      aiStatus: getAiStatus(),
      provider: aiResult.provider,
      model: aiResult.model,
    });
  } catch (err) {
    console.error('Chat error:', err);
    res.status(500).json({ error: 'Unable to process chat request.' });
  }
});

router.delete('/', requireAuth, (req, res) => {
  const { universitySlug = '' } = req.query;
  if (universitySlug) {
    db.prepare('DELETE FROM chat_messages WHERE user_id = ? AND university_slug = ?').run(
      req.user.id,
      String(universitySlug)
    );
  } else {
    db.prepare("DELETE FROM chat_messages WHERE user_id = ? AND (university_slug IS NULL OR university_slug = '')").run(
      req.user.id
    );
  }
  res.json({ success: true });
});

export default router;
