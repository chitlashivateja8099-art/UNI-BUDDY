import express from 'express';
import crypto from 'node:crypto';
import {
  db,
  hashPassword,
  verifyPassword,
  createWelcomeNotifications,
} from '../db/database.js';
import { requireAuth, sanitizeUser, signToken } from '../middleware/auth.js';

const router = express.Router();
const VALID_ROLES = ['Student', 'Parent', 'Applicant'];

function getUserExtras(userId) {
  const notifications = db
    .prepare('SELECT id, title, message, is_read as isRead, created_at as createdAt FROM notifications WHERE user_id = ? ORDER BY created_at DESC LIMIT 20')
    .all(userId);
  const favorites = db
    .prepare('SELECT university_slug FROM user_favorites WHERE user_id = ? ORDER BY created_at DESC')
    .all(userId)
    .map((r) => r.university_slug);
  const recentViews = db
    .prepare('SELECT university_slug FROM user_recent_views WHERE user_id = ? ORDER BY viewed_at DESC LIMIT 6')
    .all(userId)
    .map((r) => r.university_slug);
  return { notifications, favorites, recentViews };
}

router.post('/register', (req, res) => {
  try {
    const { name, email, password, role = 'Student' } = req.body || {};
    if (!name || !name.trim() || !email || !email.trim() || !password) {
      return res.status(400).json({ error: 'Name, email, and password are required.' });
    }
    if (password.length < 6) {
      return res.status(400).json({ error: 'Password must be at least 6 characters long.' });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const safeRole = VALID_ROLES.includes(role) ? role : 'Student';

    const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(normalizedEmail);
    if (existing) {
      return res.status(409).json({ error: 'An account with this email already exists.' });
    }

    const userId = `usr_${crypto.randomUUID()}`;
    db.prepare(`
      INSERT INTO users (id, name, email, password_hash, role, auth_provider)
      VALUES (?, ?, ?, ?, ?, 'local')
    `).run(userId, name.trim(), normalizedEmail, hashPassword(password), safeRole);

    createWelcomeNotifications(userId);
    const userRow = db.prepare('SELECT * FROM users WHERE id = ?').get(userId);
    const token = signToken({ userId });

    res.status(201).json({
      token,
      user: sanitizeUser(userRow),
      ...getUserExtras(userId),
    });
  } catch (err) {
    console.error('Register error:', err);
    res.status(500).json({ error: 'Unable to create account right now.' });
  }
});

router.post('/login', (req, res) => {
  try {
    const { email, password } = req.body || {};
    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required.' });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const userRow = db.prepare('SELECT * FROM users WHERE email = ?').get(normalizedEmail);

    if (!userRow || !userRow.password_hash || !verifyPassword(password, userRow.password_hash)) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    const token = signToken({ userId: userRow.id });
    res.json({
      token,
      user: sanitizeUser(userRow),
      ...getUserExtras(userRow.id),
    });
  } catch (err) {
    console.error('Login error:', err);
    res.status(500).json({ error: 'Unable to sign in right now.' });
  }
});

router.post('/google', async (req, res) => {
  try {
    const { idToken, email, name, role = 'Student' } = req.body || {};
    const firebaseApiKey = (process.env.FIREBASE_API_KEY || '').trim();
    const safeRole = VALID_ROLES.includes(role) ? role : 'Student';

    let verifiedEmail = email?.trim().toLowerCase();
    let verifiedName = name?.trim();
    let firebaseUid = null;
    let authProvider = 'google-demo';

    if (idToken && firebaseApiKey) {
      const fbRes = await fetch(
        `https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${encodeURIComponent(firebaseApiKey)}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ idToken }),
        }
      );
      if (!fbRes.ok) {
        return res.status(401).json({ error: 'Firebase Google token verification failed.' });
      }
      const fbData = await fbRes.json();
      const fbUser = fbData?.users?.[0];
      if (!fbUser?.email) {
        return res.status(401).json({ error: 'Invalid Firebase user record.' });
      }
      verifiedEmail = fbUser.email.toLowerCase();
      verifiedName = fbUser.displayName || verifiedEmail.split('@')[0];
      firebaseUid = fbUser.localId;
      authProvider = 'firebase-google';
    } else {
      if (!verifiedEmail) {
        verifiedEmail = 'google.scholar@unibuddy.edu';
        verifiedName = verifiedName || 'Meera Krishnan';
      }
    }

    let userRow = db.prepare('SELECT * FROM users WHERE email = ?').get(verifiedEmail);
    if (!userRow) {
      const userId = `usr_${crypto.randomUUID()}`;
      db.prepare(`
        INSERT INTO users (id, name, email, role, auth_provider, firebase_uid)
        VALUES (?, ?, ?, ?, ?, ?)
      `).run(userId, verifiedName || 'UniBuddy Scholar', verifiedEmail, safeRole, authProvider, firebaseUid);
      createWelcomeNotifications(userId);
      userRow = db.prepare('SELECT * FROM users WHERE id = ?').get(userId);
    }

    const token = signToken({ userId: userRow.id });
    res.json({
      token,
      authMode: authProvider === 'firebase-google' ? 'firebase' : 'demo',
      user: sanitizeUser(userRow),
      ...getUserExtras(userRow.id),
    });
  } catch (err) {
    console.error('Google auth error:', err);
    res.status(500).json({ error: 'Unable to complete Google sign-in.' });
  }
});

router.post('/forgot-password', (req, res) => {
  try {
    const { email } = req.body || {};
    if (!email || !email.trim()) {
      return res.status(400).json({ error: 'Please provide your registered email address.' });
    }
    const normalizedEmail = email.trim().toLowerCase();
    const userRow = db.prepare('SELECT id FROM users WHERE email = ?').get(normalizedEmail);

    if (!userRow) {
      return res.status(404).json({ error: 'No account found with that email address.' });
    }

    const resetToken = crypto.randomBytes(4).toString('hex').toUpperCase();
    const expiresAt = Date.now() + 15 * 60 * 1000;

    db.prepare('DELETE FROM password_resets WHERE email = ?').run(normalizedEmail);
    db.prepare('INSERT INTO password_resets (token, email, expires_at) VALUES (?, ?, ?)').run(
      resetToken,
      normalizedEmail,
      expiresAt
    );

    res.json({
      message:
        'Password reset code generated (Demo Local Reset — configure SMTP/Firebase for email delivery).',
      demoResetCode: resetToken,
      expiresInMinutes: 15,
    });
  } catch (err) {
    console.error('Forgot password error:', err);
    res.status(500).json({ error: 'Unable to initiate password reset.' });
  }
});

router.post('/reset-password', (req, res) => {
  try {
    const { email, resetCode, newPassword } = req.body || {};
    if (!email || !resetCode || !newPassword || newPassword.length < 6) {
      return res.status(400).json({
        error: 'Email, reset code, and a new password (min 6 characters) are required.',
      });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const record = db
      .prepare('SELECT * FROM password_resets WHERE email = ? AND token = ?')
      .get(normalizedEmail, resetCode.trim().toUpperCase());

    if (!record || record.expires_at < Date.now()) {
      return res.status(400).json({ error: 'Invalid or expired reset code.' });
    }

    db.prepare('UPDATE users SET password_hash = ? WHERE email = ?').run(
      hashPassword(newPassword),
      normalizedEmail
    );
    db.prepare('DELETE FROM password_resets WHERE email = ?').run(normalizedEmail);

    res.json({ message: 'Password updated successfully. You can now sign in.' });
  } catch (err) {
    console.error('Reset password error:', err);
    res.status(500).json({ error: 'Unable to reset password.' });
  }
});

router.get('/me', requireAuth, (req, res) => {
  res.json({
    user: req.user,
    ...getUserExtras(req.user.id),
  });
});

router.patch('/profile', requireAuth, (req, res) => {
  try {
    const { name, role, preferredUniversitySlug, preferredState, bio } = req.body || {};
    const safeRole = VALID_ROLES.includes(role) ? role : req.user.role;
    const cleanName = name && name.trim() ? name.trim() : req.user.name;

    db.prepare(`
      UPDATE users
      SET name = ?, role = ?, preferred_university_slug = ?, preferred_state = ?, bio = ?
      WHERE id = ?
    `).run(
      cleanName,
      safeRole,
      preferredUniversitySlug ?? req.user.preferredUniversitySlug,
      preferredState ?? req.user.preferredState,
      bio ?? req.user.bio,
      req.user.id
    );

    const updated = db.prepare('SELECT * FROM users WHERE id = ?').get(req.user.id);
    res.json({
      user: sanitizeUser(updated),
      ...getUserExtras(req.user.id),
    });
  } catch (err) {
    console.error('Profile update error:', err);
    res.status(500).json({ error: 'Unable to update profile.' });
  }
});

router.patch('/notifications/read', requireAuth, (req, res) => {
  db.prepare('UPDATE notifications SET is_read = 1 WHERE user_id = ?').run(req.user.id);
  res.json({ success: true, ...getUserExtras(req.user.id) });
});

export default router;
