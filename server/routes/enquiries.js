import express from 'express';
import crypto from 'node:crypto';
import { db } from '../db/database.js';
import { requireAdmin, requireAuth } from '../middleware/auth.js';
import {
  buildSubmissionFingerprint,
  createEnquiry,
  ENQUIRY_STATUSES,
  enquiriesToCsv,
  findDuplicateEnquiry,
  listEnquiries,
  listUserEnquiries,
  updateEnquiryStatus,
} from '../db/enquiryStore.js';

const router = express.Router();

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

router.post('/', requireAuth, async (req, res) => {
  try {
    const {
      fullName,
      email,
      mobileNumber,
      preferredUniversitySlug,
      interestedCourse,
      currentQualification,
      preferredLanguage,
      admissionYear,
      enquiryQuestion,
    } = req.body || {};

    if (
      !fullName?.trim() ||
      !email?.trim() ||
      !mobileNumber?.trim() ||
      !preferredUniversitySlug?.trim() ||
      !interestedCourse?.trim() ||
      !currentQualification?.trim() ||
      !preferredLanguage?.trim() ||
      !admissionYear?.trim() ||
      !enquiryQuestion?.trim()
    ) {
      return res.status(400).json({ error: 'All student enquiry fields are required.' });
    }

    const cleanEmail = email.trim().toLowerCase();
    if (!EMAIL_RE.test(cleanEmail)) {
      return res.status(400).json({ error: 'Please provide a valid email address.' });
    }

    const digitsOnly = mobileNumber.replace(/\D/g, '');
    if (digitsOnly.length < 10 || digitsOnly.length > 15) {
      return res.status(400).json({ error: 'Please provide a valid 10–15 digit mobile number.' });
    }

    const cleanSlug = preferredUniversitySlug.trim();
    const uni = db.prepare('SELECT slug, name FROM universities WHERE slug = ?').get(cleanSlug);
    if (!uni) {
      return res.status(404).json({ error: 'Selected university was not found.' });
    }

    const fingerprint = buildSubmissionFingerprint({
      email: cleanEmail,
      mobileNumber: digitsOnly,
      preferredUniversitySlug: uni.slug,
      interestedCourse: interestedCourse.trim(),
      enquiryQuestion: enquiryQuestion.trim(),
    });

    const existing = await findDuplicateEnquiry(fingerprint);
    if (existing) {
      return res.status(409).json({
        error: `A matching enquiry (${existing.enquiryCode}) has already been submitted for ${uni.name}.`,
        duplicate: true,
        existingEnquiryCode: existing.enquiryCode,
      });
    }

    const enquiry = await createEnquiry({
      userId: req.user.id,
      fullName: fullName.trim(),
      email: cleanEmail,
      mobileNumber: mobileNumber.trim(),
      preferredUniversitySlug: uni.slug,
      preferredUniversityName: uni.name,
      interestedCourse: interestedCourse.trim(),
      currentQualification: currentQualification.trim(),
      preferredLanguage: preferredLanguage.trim(),
      admissionYear: String(admissionYear).trim(),
      enquiryQuestion: enquiryQuestion.trim(),
      submissionFingerprint: fingerprint,
    });

    db.prepare(`
      INSERT INTO notifications (id, user_id, title, message, is_read)
      VALUES (?, ?, ?, ?, 0)
    `).run(
      `notif_${crypto.randomUUID()}`,
      req.user.id,
      `Enquiry Registered (${enquiry.enquiryCode})`,
      `Your counselling enquiry for ${uni.name} (${enquiry.interestedCourse}) has been saved.`
    );

    res.status(201).json({
      enquiry,
      message: `Enquiry ${enquiry.enquiryCode} submitted successfully for ${uni.name}.`,
    });
  } catch (err) {
    console.error('Create enquiry error:', err);
    res.status(500).json({ error: 'Unable to submit student enquiry right now.' });
  }
});

router.get('/mine', requireAuth, async (req, res) => {
  try {
    const enquiries = await listUserEnquiries({
      userId: req.user.id,
      email: req.user.email,
    });
    res.json({ enquiries });
  } catch (err) {
    console.error('List user enquiries error:', err);
    res.status(500).json({ error: 'Unable to load your enquiries.' });
  }
});

router.get('/', requireAuth, requireAdmin, async (req, res) => {
  try {
    const { q = '', university = '', course = '', status = '' } = req.query;
    const result = await listEnquiries({ q, university, course, status });
    res.json(result);
  } catch (err) {
    console.error('Admin list enquiries error:', err);
    res.status(500).json({ error: 'Unable to load student enquiries.' });
  }
});

router.get('/export', requireAuth, requireAdmin, async (req, res) => {
  try {
    const { q = '', university = '', course = '', status = '' } = req.query;
    const result = await listEnquiries({ q, university, course, status });
    const csv = enquiriesToCsv(result.enquiries);
    const filename = `unibuddy-enquiries-${new Date().toISOString().slice(0, 10)}.csv`;

    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
    res.send(csv);
  } catch (err) {
    console.error('Export enquiries error:', err);
    res.status(500).json({ error: 'Unable to export enquiries.' });
  }
});

router.patch('/:id/status', requireAuth, requireAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    const { status, adminNotes } = req.body || {};

    if (!status || !ENQUIRY_STATUSES.includes(status)) {
      return res.status(400).json({
        error: `Invalid status. Allowed values: ${ENQUIRY_STATUSES.join(', ')}`,
      });
    }

    const updated = await updateEnquiryStatus(id, { status, adminNotes });
    if (!updated) {
      return res.status(404).json({ error: 'Student enquiry not found.' });
    }

    res.json({ enquiry: updated });
  } catch (err) {
    console.error('Update enquiry status error:', err);
    res.status(err?.statusCode || 500).json({ error: err?.message || 'Unable to update enquiry status.' });
  }
});

export default router;
