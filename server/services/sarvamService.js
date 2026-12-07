export const SUPPORTED_LANGUAGES = [
  { code: 'en-IN', label: 'English (India)', nativeLabel: 'English', short: 'EN' },
  { code: 'te-IN', label: 'Telugu', nativeLabel: 'తెలుగు', short: 'TE' },
  { code: 'hi-IN', label: 'Hindi', nativeLabel: 'हिन्दी', short: 'HI' },
  { code: 'kn-IN', label: 'Kannada', nativeLabel: 'ಕನ್ನಡ', short: 'KN' },
  { code: 'ta-IN', label: 'Tamil', nativeLabel: 'தமிழ்', short: 'TA' },
  { code: 'ml-IN', label: 'Malayalam', nativeLabel: 'മലയാളം', short: 'ML' },
  { code: 'mr-IN', label: 'Marathi', nativeLabel: 'मराठी', short: 'MR' },
  { code: 'bn-IN', label: 'Bengali', nativeLabel: 'বাংলা', short: 'BN' },
  { code: 'gu-IN', label: 'Gujarati', nativeLabel: 'ગુજરાતી', short: 'GU' },
  { code: 'pa-IN', label: 'Punjabi', nativeLabel: 'ਪੰਜਾਬੀ', short: 'PA' },
];

export function getSarvamStatus() {
  const apiKey = (process.env.SARVAM_API_KEY || '').trim();
  const chatModel = (process.env.SARVAM_CHAT_MODEL || 'sarvam-105b-conversations').trim();
  const sttModel = (process.env.SARVAM_STT_MODEL || 'saaras:v4').trim();
  const ttsModel = (process.env.SARVAM_TTS_MODEL || 'bulbul:v3').trim();
  const speaker = (process.env.SARVAM_TTS_SPEAKER || 'priya').trim();

  return {
    sarvamConfigured: Boolean(apiKey),
    missingCredentials: apiKey ? [] : ['SARVAM_API_KEY'],
    chatModel,
    sttModel,
    ttsModel,
    speaker,
    supportedLanguages: SUPPORTED_LANGUAGES,
  };
}

export async function transcribeWithSarvam({ audioBuffer, mimeType = 'audio/webm', languageCode = 'en-IN' }) {
  const apiKey = (process.env.SARVAM_API_KEY || '').trim();
  if (!apiKey) {
    const err = new Error('SARVAM_API_KEY is not configured on the server.');
    err.statusCode = 503;
    err.missingCredentials = ['SARVAM_API_KEY'];
    throw err;
  }

  const sttModel = (process.env.SARVAM_STT_MODEL || 'saaras:v4').trim();
  const ext = mimeType.includes('wav')
    ? 'wav'
    : mimeType.includes('mp4') || mimeType.includes('m4a')
    ? 'm4a'
    : mimeType.includes('ogg')
    ? 'ogg'
    : 'webm';

  const form = new FormData();
  const blob = new Blob([audioBuffer], { type: mimeType });
  form.append('file', blob, `recording.${ext}`);
  form.append('model', sttModel);
  form.append('language_code', languageCode || 'unknown');
  form.append('mode', 'transcribe');

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 15000);
  try {
    const res = await fetch('https://api.sarvam.ai/speech-to-text', {
      method: 'POST',
      headers: {
        'api-subscription-key': apiKey,
      },
      body: form,
      signal: controller.signal,
    });
    clearTimeout(timer);

    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      const msg = data?.error?.message || data?.message || `Sarvam STT HTTP ${res.status}`;
      const err = new Error(msg);
      err.statusCode = res.status;
      throw err;
    }

    return {
      transcript: (data.transcript || '').trim(),
      languageCode: data.language_code || languageCode,
      model: sttModel,
      engine: 'sarvam-stt',
    };
  } catch (err) {
    clearTimeout(timer);
    throw err;
  }
}

export async function synthesizeWithSarvam({ text, languageCode = 'en-IN', pace = 1.0 }) {
  const apiKey = (process.env.SARVAM_API_KEY || '').trim();
  if (!apiKey) {
    const err = new Error('SARVAM_API_KEY is not configured on the server.');
    err.statusCode = 503;
    err.missingCredentials = ['SARVAM_API_KEY'];
    throw err;
  }

  const ttsModel = (process.env.SARVAM_TTS_MODEL || 'bulbul:v3').trim();
  const speaker = (process.env.SARVAM_TTS_SPEAKER || 'priya').trim();

  // Sarvam TTS limit is ~2500 chars; keep spoken output concise and natural
  const cleanText = String(text || '')
    .replace(/\*\*(.*?)\*\*/g, '$1')
    .replace(/\*(.*?)\*/g, '$1')
    .replace(/\[(.*?)\]\(.*?\)/g, '$1')
    .replace(/[•#`]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 1400);

  if (!cleanText) {
    const err = new Error('Text for speech synthesis cannot be empty.');
    err.statusCode = 400;
    throw err;
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 15000);
  try {
    const res = await fetch('https://api.sarvam.ai/text-to-speech', {
      method: 'POST',
      headers: {
        'api-subscription-key': apiKey,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        text: cleanText,
        target_language_code: languageCode || 'en-IN',
        language_code: languageCode || 'en-IN',
        speaker,
        model: ttsModel,
        pace: Math.min(1.5, Math.max(0.75, Number(pace) || 1.0)),
        speech_sample_rate: 22050,
        enable_preprocessing: true,
      }),
      signal: controller.signal,
    });
    clearTimeout(timer);

    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      const msg = data?.error?.message || data?.message || `Sarvam TTS HTTP ${res.status}`;
      const err = new Error(msg);
      err.statusCode = res.status;
      throw err;
    }

    const base64Audio = data?.audios?.[0];
    if (!base64Audio) {
      throw new Error('Sarvam TTS did not return audio data.');
    }

    return {
      audioBase64: base64Audio,
      mimeType: 'audio/wav',
      languageCode,
      speaker,
      model: ttsModel,
      engine: 'sarvam-bulbul',
    };
  } catch (err) {
    clearTimeout(timer);
    throw err;
  }
}

export async function chatWithSarvam({ systemPrompt, messages = [], temperature = 0.35 }) {
  const apiKey = (process.env.SARVAM_API_KEY || '').trim();
  if (!apiKey) return null;

  const model = (process.env.SARVAM_CHAT_MODEL || 'sarvam-105b-conversations').trim();
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 18000);

  try {
    const res = await fetch('https://api.sarvam.ai/v2/chat/completions', {
      method: 'POST',
      headers: {
        'api-subscription-key': apiKey,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model,
        messages: [
          { role: 'system', content: systemPrompt },
          ...messages,
        ],
        temperature,
        max_tokens: 750,
      }),
      signal: controller.signal,
    });
    clearTimeout(timer);

    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(data?.error?.message || data?.message || `Sarvam Chat HTTP ${res.status}`);
    }

    const content = data?.choices?.[0]?.message?.content?.trim();
    if (!content) {
      throw new Error('Sarvam Chat returned an empty response.');
    }

    return {
      reply: content,
      model,
      engine: 'sarvam-llm',
    };
  } catch (err) {
    clearTimeout(timer);
    throw err;
  }
}
