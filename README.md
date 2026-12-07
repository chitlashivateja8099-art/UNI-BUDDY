# UniBuddy – Your Smart University Assistant

UniBuddy is a full-stack, AI-powered university FAQ and voice assistant built with React, TypeScript, Tailwind CSS, Framer Motion, Node.js, Express, built-in SQLite (`node:sqlite`), and Google Gemini AI.

## Features

- **Classic Warm Academic UI**: Cream, ivory, soft beige, dark chocolate brown, and muted gold palette with editorial typography.
- **Authentication & Role Support**: Sign in, registration, role selection (`Student`, `Parent`, `Applicant`), password visibility toggle, password reset, and Google sign-in (live Firebase Auth when configured, or local SQLite Demo OAuth).
- **12 Indian Universities Included**: REVA University, IIT Bombay, IIT Delhi, IIT Madras, NIT Trichy, VIT Vellore, SRM University (SRMIST), BITS Pilani, Christ University, Amity University, Manipal University (MAHE), and Anna University.
- **University-Scoped AI Chatbot**: Persistent right-side conversational assistant locked to the active university so information is never mixed across campuses.
- **Alexa-Like Voice Assistant**: Web Speech API speech-to-text, natural university switching (`"Hey UniBuddy, tell me about scholarships at IIT Bombay"`), animated listening indicator, and text-to-speech playback with Stop Speaking control.
- **Dedicated FAQ & Comparison Pages**: 9-category FAQ filtering, unanswered question submission, and 2–4 university side-by-side comparison table.

## Running Locally

1. Install dependencies:
   ```bash
   npm --prefix server install
   npm --prefix client install
   ```

2. (Optional) Enable Live Gemini AI in `server/.env`:
   ```env
   PORT=5000
   JWT_SECRET=your-secret-key
   GEMINI_API_KEY=your_gemini_api_key
   GEMINI_MODEL=gemini-2.5-flash
   ```
   Without `GEMINI_API_KEY`, UniBuddy transparently operates in **Demo Knowledge Mode** powered by the SQLite university dataset.

3. (Optional) Enable Firebase Authentication in `client/.env`:
   ```env
   VITE_FIREBASE_API_KEY=...
   VITE_FIREBASE_AUTH_DOMAIN=...
   VITE_FIREBASE_PROJECT_ID=...
   VITE_FIREBASE_APP_ID=...
   ```

4. Start both backend and frontend in development:
   ```bash
   npm run dev
   ```
   - Frontend: `http://localhost:5173`
   - Backend API: `http://localhost:5000`

5. Or build frontend and run unified production server:
   ```bash
   npm run build
   npm start
   ```

6. Run API integration tests:
   ```bash
   npm run test:api
   ```
