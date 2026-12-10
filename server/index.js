import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { initDatabase } from './db/database.js';
import { getEnquiryStorageMode, initEnquiryStore } from './db/enquiryStore.js';
import { getAiStatus } from './services/geminiService.js';
import authRoutes from './routes/auth.js';
import universitiesRoutes from './routes/universities.js';
import faqsRoutes from './routes/faqs.js';
import chatRoutes from './routes/chat.js';
import feedbackRoutes from './routes/feedback.js';
import mapsRoutes from './routes/maps.js';
import voiceRoutes from './routes/voice.js';
import enquiriesRoutes from './routes/enquiries.js';
import { getSarvamStatus } from './services/sarvamService.js';
import { db } from './db/database.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

initDatabase();
await initEnquiryStore();

export const app = express();
const PORT = Number(process.env.PORT || 5000);

app.use(
  cors({
    origin: true,
    credentials: true,
  })
);
app.use(express.json({ limit: '10mb' }));

app.get('/api/health', (_req, res) => {
  res.json({
    ok: true,
    service: 'unibuddy-api',
    timestamp: new Date().toISOString(),
  });
});

app.get('/api/status', (_req, res) => {
  const row = db.prepare('SELECT COUNT(*) as cnt FROM universities').get();
  const sarvam = getSarvamStatus();
  res.json({
    ...getAiStatus(),
    ...sarvam,
    database: 'sqlite',
    enquiryDatabase: getEnquiryStorageMode(),
    universitiesCount: row?.cnt || 0,
  });
});

app.use('/api/auth', authRoutes);
app.use('/api/universities', universitiesRoutes);
app.use('/api/faqs', faqsRoutes);
app.use('/api/chat', chatRoutes);
app.use('/api/feedback', feedbackRoutes);
app.use('/api/maps', mapsRoutes);
app.use('/api/voice', voiceRoutes);
app.use('/api/enquiries', enquiriesRoutes);

// Serve built React frontend in production when dist exists
const clientDist = path.resolve(__dirname, '../client/dist');
if (fs.existsSync(clientDist)) {
  app.use(express.static(clientDist));
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api/')) return next();
    res.sendFile(path.join(clientDist, 'index.html'));
  });
}

app.use((err, _req, res, _next) => {
  console.error('Unhandled server error:', err);
  res.status(500).json({ error: 'Internal server error.' });
});

const isMainModule =
  process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);

if (isMainModule) {
  app.listen(PORT, () => {
    const status = getAiStatus();
    console.log(`UniBuddy API server listening on http://localhost:${PORT}`);
    console.log(
      `AI Mode: ${status.mode.toUpperCase()} (${status.model}) | Firebase Auth Verify: ${status.firebaseConfigured ? 'ENABLED' : 'LOCAL DEMO'}`
    );
  });
}
