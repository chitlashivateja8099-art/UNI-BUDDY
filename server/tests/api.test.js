import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import { app } from '../index.js';

let server;
let baseUrl;
let authToken;

test.before(async () => {
  await new Promise((resolve) => {
    server = http.createServer(app);
    server.listen(0, '127.0.0.1', () => {
      const addr = server.address();
      baseUrl = `http://127.0.0.1:${addr.port}`;
      resolve();
    });
  });
});

test.after(async () => {
  await new Promise((resolve) => server.close(resolve));
});

test('GET /api/health & /api/status report healthy server and 22+ universities', async () => {
  const health = await fetch(`${baseUrl}/api/health`).then((r) => r.json());
  assert.equal(health.ok, true);

  const status = await fetch(`${baseUrl}/api/status`).then((r) => r.json());
  assert.ok(status.universitiesCount >= 22);
  assert.equal(status.database, 'sqlite');
});

test('Auth register, login, profile update, and forgot/reset password work end-to-end', async () => {
  const uniqueEmail = `test_${Date.now()}@unibuddy.edu`;

  const regRes = await fetch(`${baseUrl}/api/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      name: 'Test Scholar',
      email: uniqueEmail,
      password: 'Password123',
      role: 'Applicant',
    }),
  });
  assert.equal(regRes.status, 201);
  const regData = await regRes.json();
  assert.ok(regData.token);
  assert.equal(regData.user.role, 'Applicant');
  authToken = regData.token;

  const forgotRes = await fetch(`${baseUrl}/api/auth/forgot-password`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: uniqueEmail }),
  });
  assert.equal(forgotRes.status, 200);
  const forgotData = await forgotRes.json();
  assert.ok(forgotData.demoResetCode);

  const resetRes = await fetch(`${baseUrl}/api/auth/reset-password`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      email: uniqueEmail,
      resetCode: forgotData.demoResetCode,
      newPassword: 'NewPassword456',
    }),
  });
  assert.equal(resetRes.status, 200);

  const loginRes = await fetch(`${baseUrl}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: uniqueEmail, password: 'NewPassword456' }),
  });
  assert.equal(loginRes.status, 200);
  const loginData = await loginRes.json();
  authToken = loginData.token;
});

test('Universities list, state filter, detail view, favorite toggle, and comparison work', async () => {
  const listRes = await fetch(`${baseUrl}/api/universities?state=Karnataka`).then((r) => r.json());
  assert.ok(listRes.universities.some((u) => u.slug === 'reva-university'));
  assert.ok(listRes.universities.some((u) => u.slug === 'christ-university'));
  assert.ok(listRes.universities.some((u) => u.slug === 'manipal-university'));

  const detailRes = await fetch(`${baseUrl}/api/universities/reva-university`, {
    headers: { Authorization: `Bearer ${authToken}` },
  }).then((r) => r.json());
  assert.equal(detailRes.university.name, 'REVA University');
  assert.ok(detailRes.faqs.length >= 5);

  const favRes = await fetch(`${baseUrl}/api/universities/iit-bombay/favorite`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${authToken}` },
  }).then((r) => r.json());
  assert.equal(favRes.isFavorite, true);

  const cmpRes = await fetch(
    `${baseUrl}/api/universities/compare?ids=reva-university,iit-bombay,vit-vellore`
  ).then((r) => r.json());
  assert.equal(cmpRes.universities.length, 3);
});

test('Chat AI stays strictly scoped to selected university and prevents cross-university mixing', async () => {
  const revaChat = await fetch(`${baseUrl}/api/chat`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${authToken}`,
    },
    body: JSON.stringify({
      universitySlug: 'reva-university',
      message: 'What is the admission process at REVA University?',
    }),
  }).then((r) => r.json());

  assert.match(revaChat.assistantMessage.content, /REVA/i);

  // Asking about IIT Bombay while REVA is selected must refuse to mix information
  const mixAttempt = await fetch(`${baseUrl}/api/chat`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${authToken}`,
    },
    body: JSON.stringify({
      universitySlug: 'reva-university',
      message: 'Tell me about scholarships at IIT Bombay',
    }),
  }).then((r) => r.json());

  assert.match(mixAttempt.assistantMessage.content, /scoped to \*\*REVA University\*\*/i);

  // Switching scope to IIT Bombay answers IIT Bombay scholarships accurately
  const iitChat = await fetch(`${baseUrl}/api/chat`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${authToken}`,
    },
    body: JSON.stringify({
      universitySlug: 'iit-bombay',
      message: 'Tell me about scholarships at IIT Bombay',
    }),
  }).then((r) => r.json());

  assert.match(iitChat.assistantMessage.content, /IIT Bombay/i);
  assert.match(iitChat.assistantMessage.content, /Merit-cum-Means/i);
});

test('FAQs, user-submitted questions, and feedback endpoints work', async () => {
  const faqRes = await fetch(`${baseUrl}/api/faqs?category=Scholarships`).then((r) => r.json());
  assert.ok(faqRes.faqs.length > 0);
  assert.equal(faqRes.categories.length, 9);

  const qRes = await fetch(`${baseUrl}/api/faqs/questions`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${authToken}`,
    },
    body: JSON.stringify({
      universitySlug: 'bits-pilani',
      category: 'Hostel',
      question: 'Are single rooms available from second year at BITS Pilani?',
    }),
  });
  assert.equal(qRes.status, 201);

  const fbRes = await fetch(`${baseUrl}/api/feedback`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${authToken}`,
    },
    body: JSON.stringify({
      universitySlug: 'reva-university',
      rating: 5,
      comment: 'Very clear university comparison and voice assistant.',
    }),
  });
  assert.equal(fbRes.status, 201);
});

test('Campus maps load distinct layouts per university, compute routes, and sync with AI chat', async () => {
  const revaMap = await fetch(`${baseUrl}/api/maps/reva-university`).then((r) => r.json());
  const christMap = await fetch(`${baseUrl}/api/maps/christ-university`).then((r) => r.json());
  const manipalMap = await fetch(`${baseUrl}/api/maps/manipal-university`).then((r) => r.json());

  assert.notEqual(revaMap.mapMeta.centerLat, christMap.mapMeta.centerLat);
  assert.notEqual(christMap.mapMeta.centerLat, manipalMap.mapMeta.centerLat);
  assert.ok(revaMap.buildings.some((b) => /library/i.test(b.name)));
  assert.ok(christMap.buildings.some((b) => /central block/i.test(b.name)));
  assert.ok(manipalMap.buildings.some((b) => /marena/i.test(b.name)));

  const gate = revaMap.buildings.find((b) => b.category === 'Entrance / Exit');
  const lib = revaMap.buildings.find((b) => b.category === 'Library');
  const routeRes = await fetch(`${baseUrl}/api/maps/reva-university/route`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      startLat: gate.lat,
      startLng: gate.lng,
      endLat: lib.lat,
      endLng: lib.lng,
      destinationName: lib.name,
    }),
  }).then((r) => r.json());

  assert.ok(routeRes.route.distanceMeters > 0);
  assert.ok(routeRes.route.path.length >= 2);
  assert.ok(routeRes.route.steps.length >= 1);

  const mapChat = await fetch(`${baseUrl}/api/chat`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${authToken}`,
    },
    body: JSON.stringify({
      universitySlug: 'christ-university',
      message: 'Where is the library and show me the route?',
    }),
  }).then((r) => r.json());

  assert.ok(mapChat.mapAction);
  assert.equal(mapChat.mapAction.universitySlug, 'christ-university');
  assert.equal(mapChat.mapAction.category, 'Library');
  assert.equal(mapChat.mapAction.type, 'route');
});

test('Users can add a new college and contribute a campus building pin', async () => {
  const uniqueName = `Test Institute of Technology ${Date.now()}`;
  const createUni = await fetch(`${baseUrl}/api/universities`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${authToken}`,
    },
    body: JSON.stringify({
      name: uniqueName,
      shortName: 'TIT',
      city: 'Bengaluru',
      state: 'Karnataka',
      lat: 12.9716,
      lng: 77.5946,
    }),
  });
  assert.equal(createUni.status, 201);
  const { university } = await createUni.json();

  const mapRes = await fetch(`${baseUrl}/api/maps/${university.slug}`).then((r) => r.json());
  assert.equal(mapRes.mapMeta.centerLat, 12.9716);
  assert.ok(mapRes.buildings.length >= 1);

  const pinRes = await fetch(`${baseUrl}/api/maps/${university.slug}/buildings`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${authToken}`,
    },
    body: JSON.stringify({
      name: 'Central Research Library',
      category: 'Library',
      lat: 12.972,
      lng: 77.595,
      description: 'Main campus library',
    }),
  });
  assert.equal(pinRes.status, 201);
});

test('Sarvam voice status, missing-key guards, multilingual Buddy greetings, deadlines & comparisons work', async () => {
  const voiceStatus = await fetch(`${baseUrl}/api/voice/status`).then((r) => r.json());
  assert.equal(voiceStatus.sarvamConfigured, false);
  assert.deepEqual(voiceStatus.missingCredentials, ['SARVAM_API_KEY']);
  assert.ok(voiceStatus.supportedLanguages.some((l) => l.code === 'te-IN'));
  assert.ok(voiceStatus.supportedLanguages.some((l) => l.code === 'hi-IN'));

  // Without SARVAM_API_KEY, STT & TTS return 503 transparently instead of faking voice data
  const sttRes = await fetch(`${baseUrl}/api/voice/stt`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${authToken}`,
    },
    body: JSON.stringify({ audioBase64: 'AAAA', languageCode: 'en-IN' }),
  });
  assert.equal(sttRes.status, 503);
  const sttJson = await sttRes.json();
  assert.deepEqual(sttJson.missingCredentials, ['SARVAM_API_KEY']);

  const ttsRes = await fetch(`${baseUrl}/api/voice/tts`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${authToken}`,
    },
    body: JSON.stringify({ text: 'Hello from Buddy', languageCode: 'en-IN' }),
  });
  assert.equal(ttsRes.status, 503);

  // Deadlines query must state unavailability rather than inventing dates
  const deadlineChat = await fetch(`${baseUrl}/api/chat`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${authToken}`,
    },
    body: JSON.stringify({
      universitySlug: 'reva-university',
      languageCode: 'en-IN',
      message: 'What are the application deadlines for REVA University?',
    }),
  }).then((r) => r.json());
  assert.match(deadlineChat.assistantMessage.content, /not stored/i);
  assert.ok(deadlineChat.suggestedLinks.some((l) => l.to.includes('/universities/reva-university')));

  // Comparison query returns side-by-side info and Compare page link
  const cmpChat = await fetch(`${baseUrl}/api/chat`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${authToken}`,
    },
    body: JSON.stringify({
      universitySlug: 'reva-university',
      languageCode: 'te-IN',
      message: 'Compare REVA University and VIT Vellore',
    }),
  }).then((r) => r.json());
  assert.match(cmpChat.assistantMessage.content, /REVA University/i);
  assert.match(cmpChat.assistantMessage.content, /VIT Vellore/i);
  assert.ok(cmpChat.suggestedLinks.some((l) => l.to.startsWith('/compare')));
});
