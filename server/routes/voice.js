import express from 'express';
import { requireAuth } from '../middleware/auth.js';
import {
  getSarvamStatus,
  synthesizeWithSarvam,
  transcribeWithSarvam,
} from '../services/sarvamService.js';

const router = express.Router();

router.get('/status', (_req, res) => {
  res.json(getSarvamStatus());
});

router.post('/stt', requireAuth, async (req, res) => {
  try {
    const { audioBase64, mimeType = 'audio/webm', languageCode = 'en-IN' } = req.body || {};
    if (!audioBase64 || typeof audioBase64 !== 'string') {
      return res.status(400).json({ error: 'Recorded audio data (audioBase64) is required.' });
    }

    const base64Clean = audioBase64.includes(',') ? audioBase64.split(',')[1] : audioBase64;
    const audioBuffer = Buffer.from(base64Clean, 'base64');
    if (audioBuffer.length === 0) {
      return res.status(400).json({ error: 'Audio recording appears to be empty.' });
    }

    const result = await transcribeWithSarvam({
      audioBuffer,
      mimeType,
      languageCode,
    });

    res.json(result);
  } catch (err) {
    const status = err?.statusCode || 500;
    res.status(status).json({
      error: err?.message || 'Speech-to-text transcription failed.',
      missingCredentials: err?.missingCredentials || undefined,
    });
  }
});

router.post('/tts', requireAuth, async (req, res) => {
  try {
    const { text, languageCode = 'en-IN', pace = 1.0 } = req.body || {};
    if (!text || !String(text).trim()) {
      return res.status(400).json({ error: 'Text is required for speech synthesis.' });
    }

    const result = await synthesizeWithSarvam({
      text: String(text),
      languageCode,
      pace,
    });

    res.json(result);
  } catch (err) {
    const status = err?.statusCode || 500;
    res.status(status).json({
      error: err?.message || 'Text-to-speech synthesis failed.',
      missingCredentials: err?.missingCredentials || undefined,
    });
  }
});

export default router;
