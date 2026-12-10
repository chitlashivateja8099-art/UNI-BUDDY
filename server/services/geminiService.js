import { GoogleGenAI } from '@google/genai';
import { db } from '../db/database.js';
import {
  chatWithSarvam,
  getSarvamStatus,
  SUPPORTED_LANGUAGES,
} from './sarvamService.js';
import {
  buildFollowUpSuggestions,
  generateIntelligentLocalReply,
} from './multilingualKnowledge.js';

export function getAiStatus() {
  const sarvam = getSarvamStatus();
  const geminiKey = (process.env.GEMINI_API_KEY || '').trim();
  const geminiModel = (process.env.GEMINI_MODEL || 'gemini-2.5-flash').trim();
  const firebaseConfigured = Boolean((process.env.FIREBASE_API_KEY || '').trim());

  const activeProvider = sarvam.sarvamConfigured
    ? 'sarvam'
    : geminiKey
    ? 'gemini'
    : 'demo';

  return {
    sarvamConfigured: sarvam.sarvamConfigured,
    geminiConfigured: Boolean(geminiKey),
    mode: activeProvider === 'demo' ? 'demo' : 'live',
    provider: activeProvider,
    model:
      activeProvider === 'sarvam'
        ? sarvam.chatModel
        : activeProvider === 'gemini'
        ? geminiModel
        : 'unibuddy-knowledge-engine-v1',
    firebaseConfigured,
  };
}

function formatUniversityRecord(row) {
  if (!row) return null;
  return {
    ...row,
    courses: JSON.parse(row.courses_json || '[]'),
    contactInfo: JSON.parse(row.contact_info_json || '{}'),
  };
}

function detectAllMentionedUniversities(message, allUniversities) {
  const lower = message.toLowerCase();
  const matches = [];
  for (const u of allUniversities) {
    const nameLower = u.name.toLowerCase();
    const shortLower = u.short_name.toLowerCase();
    const slugWords = u.slug.replace(/-/g, ' ');
    const shortParts = shortLower.split('/').map((s) => s.trim()).filter((s) => s.length >= 3);

    const matched =
      lower.includes(nameLower) ||
      lower.includes(slugWords) ||
      new RegExp(`\\b${shortLower.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i').test(lower) ||
      shortParts.some((sp) =>
        new RegExp(`\\b${sp.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i').test(lower)
      );

    if (matched) {
      matches.push(u);
    }
  }
  return matches;
}

function isMapOrNavigationQuery(lower) {
  return /(where is|how (can|do) i (reach|get to|go to|find)|route to|directions? to|navigate to|find the|locate|nearest|map|walking distance|campus layout|which block|building)/i.test(
    lower
  );
}

function matchCampusBuildingForQuery(message, buildings = []) {
  if (!buildings.length) return null;
  const lower = message.toLowerCase();

  const categoryAliases = [
    { regex: /library|knowledge centre|reading hall/i, cat: 'Library' },
    { regex: /canteen|cafeteria|food court|mess|dining|eat|coffee/i, cat: 'Canteen' },
    { regex: /hostel|dorm|bhawan|hall of residence|stay/i, cat: 'Hostel' },
    { regex: /exam|examination|admin|registrar|admissions office|principal|office/i, cat: 'Admin Office' },
    { regex: /auditorium|audi|hall|convocation|theatre/i, cat: 'Auditorium' },
    { regex: /lab|laboratory|research|innovation|workshop/i, cat: 'Laboratory' },
    { regex: /sport|ground|stadium|gym|pool|cricket|football|beach/i, cat: 'Sports Ground' },
    { regex: /park|parking|bike|car/i, cat: 'Parking' },
    { regex: /gate|entrance|exit|metro/i, cat: 'Entrance / Exit' },
    { regex: /main block|academic|block|tower|lecture|classroom/i, cat: 'Academic Block' },
  ];

  let best = null;
  let bestScore = 0;
  const words = lower
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter(
      (w) =>
        w.length > 2 &&
        !['where', 'how', 'can', 'reach', 'route', 'show', 'nearest', 'find', 'the', 'main', 'block'].includes(w)
    );

  for (const b of buildings) {
    const hay = `${b.name} ${b.category} ${b.description}`.toLowerCase();
    let score = 0;
    if (lower.includes(b.name.toLowerCase())) score += 10;
    for (const w of words) {
      if (hay.includes(w)) score += 2;
    }
    if (
      /main block/i.test(lower) &&
      /main block|central block|vivekananda|academic block 1|silver jubilee|golden jubilee|platinum jubilee|university building/i.test(
        b.name
      )
    ) {
      score += 6;
    }
    if (/examination|exam hall/i.test(lower) && /exam|admin|pareeksha|visvesvaraya/i.test(hay)) {
      score += 6;
    }
    if (score > bestScore) {
      bestScore = score;
      best = b;
    }
  }

  if (best && bestScore >= 2) return best;

  for (const alias of categoryAliases) {
    if (alias.regex.test(lower)) {
      const found = buildings.find((b) => b.category === alias.cat);
      if (found) return found;
    }
  }
  return null;
}

function getLanguageInfo(languageCode = 'en-IN') {
  return (
    SUPPORTED_LANGUAGES.find((l) => l.code === languageCode) ||
    SUPPORTED_LANGUAGES[0]
  );
}

function buildSuggestedLinks({ university, comparedUniversities = [], hasMapAction = false }) {
  const links = [];
  if (comparedUniversities.length >= 2) {
    links.push({
      label: `Compare ${comparedUniversities.map((u) => u.short_name).join(' vs ')}`,
      to: `/compare?ids=${comparedUniversities.map((u) => u.slug).join(',')}`,
    });
  }
  if (university) {
    links.push({ label: `${university.short_name} Profile`, to: `/universities/${university.slug}` });
    links.push({
      label: hasMapAction ? `Open ${university.short_name} Map` : `Campus Map`,
      to: `/maps/${university.slug}`,
    });
    links.push({ label: `${university.short_name} FAQs`, to: `/faqs?university=${university.slug}` });
  } else {
    links.push({ label: 'Explore Universities', to: '/universities' });
    links.push({ label: 'Compare Colleges', to: '/compare' });
  }
  return links.slice(0, 3);
}

function buildSystemInstruction({
  university,
  faqs,
  campusBuildings = [],
  campusMapMeta = null,
  comparedUniversities = [],
  languageCode = 'en-IN',
}) {
  const lang = getLanguageInfo(languageCode);
  const langInstruction = `STRICT LANGUAGE LOCK — CRITICAL:
- Selected Language: **${lang.label}** (${lang.nativeLabel}, code: ${lang.code}).
- You MUST write 100% of your response ONLY in **${lang.label}** (${lang.nativeLabel}).
- Do NOT mix English sentences or paragraphs when another language is selected. Only official university names, short technical/exam acronyms (B.Tech, MBA, JEE, KCET, NAAC, CGPA), numbers, and URLs may remain in original form.
- Answer the student's EXACT question directly. Never repeat a generic welcome message if conversation history exists or if a specific question was asked.`;

  if (!university && comparedUniversities.length === 0) {
    return `You are Buddy, Unibuddy's intelligent, warm, and knowledgeable university counsellor.
${langInstruction}
No specific university is currently selected. Answer general higher-education questions helpfully, guide them on picking a university (such as REVA University, Christ University, Manipal University, RV University, PES University, IIT Bombay, NIT Trichy), and NEVER invent university-specific fees, placement figures, or application dates.`;
  }

  const faqText = faqs
    .map((f, i) => `${i + 1}. [${f.category}] Q: ${f.question}\n   A: ${f.answer}`)
    .join('\n');

  const buildingsText = campusBuildings
    .map(
      (b, i) =>
        `${i + 1}. ${b.name} [${b.category}] (${b.lat}, ${b.lng})${b.floorInfo ? ` — ${b.floorInfo}` : ''}: ${b.description}`
    )
    .join('\n');

  const comparisonBlock =
    comparedUniversities.length >= 2
      ? `\n=== COMPARISON CONTEXT ===\n${comparedUniversities
          .map(
            (u) =>
              `- ${u.name} (${u.location}, ${u.state}): Type=${u.type}; Courses=${u.courses.slice(0, 3).join(', ')}; Admissions=${u.admission_process}; Fees(Sample)=${u.fee_structure}; Scholarships=${u.scholarships}; Placements(Sample)=${u.placement_info}`
          )
          .join('\n')}`
      : '';

  return `You are Buddy, Unibuddy's friendly, knowledgeable university counsellor & voice assistant.
${langInstruction}

COUNSELLOR & ACCURACY RULES:
- Speak naturally like a supportive, human university advisor — warm, clear, and concise (ideal for spoken voice output too).
- STRICT UNIVERSITY ACCURACY: You are currently focused on **${university ? university.name : comparedUniversities.map((u) => u.name).join(' & ')}**. Never mix facts across universities.
- If the student asks about a single different university (not a comparison) while ${university?.name || 'one university'} is active, politely explain that Buddy is currently scoped to ${university?.name} and ask them to switch the university selector so details stay accurate.
- NEVER invent fees, placement numbers, cutoffs, or current-year application deadlines. Our dataset does not store live calendar deadline dates — if asked about application deadlines or anything missing, explicitly state that exact dates/unavailable details are not in the reference dataset and direct them to the official portal (${university?.website || 'official university website'}).
- Mention clearly when fee/placement figures are sample reference data.

${
  university
    ? `=== UNIVERSITY RECORD: ${university.name} ===
Type: ${university.type} (Est. ${university.established})
Location: ${university.location}, ${university.state}, ${university.country}
Accreditation: ${university.accreditation}
Official Website: ${university.website}
Courses Offered: ${university.courses.join('; ')}
Admission Process: ${university.admission_process}
Eligibility Criteria: ${university.eligibility}
Fee Structure (Reference/Sample): ${university.fee_structure}
Scholarships: ${university.scholarships}
Hostel Facilities: ${university.hostel_facilities}
Placement Information: ${university.placement_info}
Campus Facilities: ${university.campus_facilities}
Contact: Email ${university.contactInfo.email || 'N/A'}, Phone ${university.contactInfo.phone || 'N/A'}, Address ${university.contactInfo.address || 'N/A'}
Data Note: ${university.data_disclaimer}

=== CAMPUS MAP & BUILDINGS FOR ${university.name} ===
Campus Area: ${campusMapMeta?.campus_area_label || university.location}
Center Coordinates: ${campusMapMeta ? `${campusMapMeta.center_lat}, ${campusMapMeta.center_lng}` : 'N/A'}
Mapped Landmarks & Buildings:
${buildingsText || 'No campus building pins recorded yet.'}

=== VERIFIED & SAMPLE FAQs FOR ${university.name} ===
${faqText || 'No additional FAQs recorded.'}`
    : ''
}${comparisonBlock}`;
}

export async function generateChatReply({
  message,
  universitySlug,
  history = [],
  languageCode = 'en-IN',
}) {
  const allUniversities = db.prepare('SELECT * FROM universities ORDER BY name ASC').all();
  const uniRow = universitySlug
    ? db.prepare('SELECT * FROM universities WHERE slug = ?').get(universitySlug)
    : null;
  const university = formatUniversityRecord(uniRow);
  const faqs = universitySlug
    ? db.prepare('SELECT * FROM university_faqs WHERE university_slug = ?').all(universitySlug)
    : [];
  const campusMapMeta = universitySlug
    ? db.prepare('SELECT * FROM campus_maps WHERE university_slug = ?').get(universitySlug)
    : null;
  const campusBuildings = universitySlug
    ? db
        .prepare(
          'SELECT id, university_slug as universitySlug, name, category, lat, lng, description, floor_info as floorInfo, source FROM campus_buildings WHERE university_slug = ?'
        )
        .all(universitySlug)
    : [];

  const lowerMsg = message.toLowerCase();
  const mentionedList = detectAllMentionedUniversities(message, allUniversities);
  const isCompareIntent = /\b(compare|comparison|versus|vs\.?|difference between)\b/i.test(lowerMsg);
  const comparedUniversities = isCompareIntent
    ? (() => {
        const pool = [...mentionedList];
        if (university && !pool.some((u) => u.slug === university.slug)) {
          pool.unshift(university);
        }
        return pool.slice(0, 3).map(formatUniversityRecord);
      })()
    : [];

  let mapAction = null;
  let matchedBuilding = null;
  if (university && isMapOrNavigationQuery(lowerMsg)) {
    matchedBuilding = matchCampusBuildingForQuery(message, campusBuildings);
    if (matchedBuilding) {
      const wantsRoute = /(route|reach|directions?|get to|go to|walk|navigate)/i.test(lowerMsg);
      mapAction = {
        type: wantsRoute ? 'route' : 'highlight',
        universitySlug: university.slug,
        buildingId: matchedBuilding.id,
        buildingName: matchedBuilding.name,
        category: matchedBuilding.category,
        lat: matchedBuilding.lat,
        lng: matchedBuilding.lng,
      };
    }
  }

  const suggestedLinks = buildSuggestedLinks({
    university,
    comparedUniversities,
    hasMapAction: Boolean(mapAction),
  });
  const followUpSuggestions = buildFollowUpSuggestions({
    languageCode,
    university,
    message,
    history,
  });

  const status = getAiStatus();
  const systemInstruction = buildSystemInstruction({
    university,
    faqs,
    campusBuildings,
    campusMapMeta,
    comparedUniversities,
    languageCode,
  });

  // 1. Primary Live Engine: Sarvam AI Chat Completions (when SARVAM_API_KEY is configured)
  if (status.sarvamConfigured) {
    try {
      const formattedHistory = history.slice(-8).map((m) => ({
        role: m.role === 'assistant' ? 'assistant' : 'user',
        content: m.content,
      }));
      const sarvamRes = await chatWithSarvam({
        systemPrompt: systemInstruction,
        messages: [...formattedHistory, { role: 'user', content: message }],
      });
      if (sarvamRes?.reply) {
        return {
          reply: sarvamRes.reply,
          aiMode: 'live',
          provider: 'sarvam',
          model: sarvamRes.model,
          universitySlug: university?.slug || null,
          universityName: university?.name || null,
          mapAction,
          suggestedLinks,
          followUpSuggestions,
        };
      }
    } catch (err) {
      console.error('Sarvam Chat error, checking fallback:', err?.message || err);
    }
  }

  // 2. Secondary Live Engine: Google Gemini API (when GEMINI_API_KEY is configured)
  if (status.geminiConfigured) {
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY.trim() });
      const formattedHistory = history.slice(-8).map((m) => ({
        role: m.role === 'assistant' ? 'model' : 'user',
        parts: [{ text: m.content }],
      }));

      const response = await ai.models.generateContent({
        model: status.model,
        contents: [...formattedHistory, { role: 'user', parts: [{ text: message }] }],
        config: {
          systemInstruction,
          temperature: 0.35,
          maxOutputTokens: 700,
        },
      });

      const replyText = response?.text?.trim();
      if (replyText) {
        return {
          reply: replyText,
          aiMode: 'live',
          provider: 'gemini',
          model: status.model,
          universitySlug: university?.slug || null,
          universityName: university?.name || null,
          mapAction,
          suggestedLinks,
          followUpSuggestions,
        };
      }
    } catch (err) {
      console.error('Gemini API error, falling back to Demo Knowledge Engine:', err?.message || err);
    }
  }

  // 3. Verified SQLite Multilingual Knowledge Engine
  const demoReply = generateIntelligentLocalReply({
    message,
    university,
    faqs,
    allUniversities,
    history,
    campusBuildings,
    mentionedList,
    comparedUniversities,
    matchedBuilding,
    languageCode,
  });

  return {
    reply: demoReply,
    aiMode: 'demo',
    provider: 'demo',
    model: 'unibuddy-knowledge-engine-v2',
    universitySlug: university?.slug || null,
    universityName: university?.name || null,
    mapAction,
    suggestedLinks,
    followUpSuggestions,
  };
}
