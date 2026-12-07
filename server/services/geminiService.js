import { GoogleGenAI } from '@google/genai';
import { db } from '../db/database.js';
import { haversineMeters } from './osmMapService.js';
import {
  chatWithSarvam,
  getSarvamStatus,
  SUPPORTED_LANGUAGES,
} from './sarvamService.js';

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
  const langInstruction = `Respond naturally in **${lang.label}** (${lang.code}), keeping university acronyms (B.Tech, JEE, KCET, NAAC, CGPA, etc.) clear and easy to understand for voice playback.`;

  if (!university && comparedUniversities.length === 0) {
    return `You are Buddy, Unibuddy's warm, conversational, and knowledgeable university counsellor.
${langInstruction}
No specific university is currently selected. Greet the student warmly, help them pick a university (such as REVA University, Christ University, Manipal University, RV University, PES University, IIT Bombay, NIT Trichy, etc.), and answer general higher-education questions concisely without inventing university-specific facts, fees, placement figures, or application dates.`;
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

function getNativeGreetingPrefix(languageCode) {
  switch (languageCode) {
    case 'te-IN':
      return 'నమస్కారం! నేను బడ్డీని (Buddy). ';
    case 'hi-IN':
      return 'नमस्ते! मैं बडी (Buddy) हूँ, आपका कैंपस काउंसलर। ';
    case 'kn-IN':
      return 'ನಮಸ್ಕಾರ! ನಾನು ಬಡ್ಡಿ (Buddy). ';
    case 'ta-IN':
      return 'வணக்கம்! நான் பட்டி (Buddy). ';
    default:
      return '';
  }
}

function generateDemoResponse({
  message,
  university,
  faqs,
  allUniversities,
  history,
  campusBuildings = [],
  languageCode = 'en-IN',
}) {
  const lower = message.toLowerCase().trim();
  const langPrefix = getNativeGreetingPrefix(languageCode);
  const langNote =
    languageCode !== 'en-IN'
      ? `\n\n*(Voice/Language Note: Full native ${getLanguageInfo(languageCode).label} Sarvam AI responses & Bulbul TTS activate automatically when \`SARVAM_API_KEY\` is configured in \`server/.env\`.)*`
      : '';

  // Greeting
  if (/^(hi|hello|hey|good morning|good afternoon|good evening|namaste|namaskaram)\b/i.test(lower) && lower.length < 40) {
    if (university) {
      return `${langPrefix}Hello! Welcome to Unibuddy. I'm **Buddy**, your personal university assistant. Right now I'm focused on **${university.name}** (${university.location}). You can ask me anything about admissions, courses, fees, scholarships, hostels, placements, or campus directions!${langNote}`;
    }
    return `${langPrefix}Hello! Welcome to Unibuddy. I'm **Buddy**, your personal university assistant. You can ask me anything about colleges, admissions, courses, fees and placements. How can I help you today?${langNote}`;
  }

  // Detect university comparisons (e.g., "Compare REVA and VIT" or two universities mentioned)
  const mentionedList = detectAllMentionedUniversities(message, allUniversities);
  const isCompareIntent = /\b(compare|comparison|versus|vs\.?|difference between|better between)\b/i.test(lower);

  if (isCompareIntent) {
    const comparePool = [...mentionedList];
    if (university && !comparePool.some((u) => u.slug === university.slug)) {
      comparePool.unshift(university);
    }
    const pair = comparePool.slice(0, 3).map((u) => (u.courses ? u : formatUniversityRecord(u)));
    if (pair.length >= 2) {
      const summary = pair
        .map(
          (u) =>
            `• **${u.name}** (${u.location}, ${u.state}): ${u.type}. Key programs: ${u.courses?.[0] || 'Engineering & Degree Programs'}. Sample Fees: ${u.fee_structure}`
        )
        .join('\n');
      return `${langPrefix}Here is a side-by-side reference comparison:\n\n${summary}\n\nYou can also inspect full scholarships, hostels, and placements on our Compare page!${langNote}`;
    }
  }

  // Strict single-university isolation check if user asks about a different single university
  if (university && mentionedList.length === 1 && mentionedList[0].slug !== university.slug) {
    const other = mentionedList[0];
    return `${langPrefix}I noticed you asked about **${other.name}**, while your assistant is currently scoped to **${university.name}**. To keep university information strictly accurate and never mix details across campuses, please switch the university selector at the top of this panel to **${other.name}** and ask again!${langNote}`;
  }

  if (!university) {
    if (mentionedList.length >= 1) {
      const target = mentionedList[0];
      return `${langPrefix}To answer questions specifically for **${target.name}**, please select **${target.name}** in the university selector above. That guarantees all fees, courses, and admission details stay strictly scoped to ${target.name}.${langNote}`;
    }
    return `${langPrefix}Please choose a university from the selector above (for example **REVA University**, **Christ University**, **Manipal University**, **IIT Bombay**, or **NIT Trichy**). Once selected, I can guide you on admissions, courses, fees, scholarships, hostels, placements, and campus navigation!${langNote}`;
  }

  // Campus navigation / building location queries
  if (isMapOrNavigationQuery(lower)) {
    const matchedBuilding = matchCampusBuildingForQuery(message, campusBuildings);
    if (matchedBuilding) {
      const gate = campusBuildings.find((b) => b.category === 'Entrance / Exit');
      const distText = gate
        ? (() => {
            const dist = Math.round(
              haversineMeters(gate.lat, gate.lng, matchedBuilding.lat, matchedBuilding.lng)
            );
            const mins = Math.max(1, Math.round(dist / 78));
            return `From **${gate.name}**, it's roughly **${dist} meters** (about a ${mins}-minute walk).`;
          })()
        : '';

      return `${langPrefix}Sure! At **${university.name}**, here is where you'll find **${matchedBuilding.name}** (${matchedBuilding.category})${
        matchedBuilding.floorInfo ? ` — ${matchedBuilding.floorInfo}` : ''
      }:\n• ${matchedBuilding.description}\n${
        distText ? `• **Walking Guide:** ${distText}\n` : ''
      }• I've also linked it to the interactive Campus Map so you can view the pin and walking route.${langNote}`;
    }
  }

  // Match against university FAQs
  const tokens = lower
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter(
      (w) =>
        w.length > 2 &&
        !['what', 'are', 'the', 'for', 'how', 'does', 'can', 'you', 'tell', 'about', 'with', 'and', 'this', 'that'].includes(w)
    );

  let bestFaq = null;
  let bestScore = 0;
  for (const faq of faqs) {
    const haystack = `${faq.category} ${faq.question} ${faq.answer}`.toLowerCase();
    let score = 0;
    for (const t of tokens) {
      if (haystack.includes(t)) score += 1;
    }
    if (score > bestScore) {
      bestScore = score;
      bestFaq = faq;
    }
  }

  const sections = [];

  if (/(deadline|last date|due date|when does|closing date|important date|schedule|calendar)/i.test(lower)) {
    sections.push(
      `**Application Deadlines (${university.name}):**\nExact current-year application deadlines and counselling dates are not stored in our static reference database, and I won't guess a date. Please check the official admissions portal at [${university.website}](${university.website}) for verified current-cycle dates.`
    );
  }

  if (/(admission|apply|entrance|exam|counselling|counseling|process|seat|cutoff|kcet|jee|bitsat|viteee|srmjeee|tnea|met|aeee|ruasat|dsat|jet)/i.test(lower)) {
    sections.push(`**Admissions & Entrance Exams at ${university.name}:**\n${university.admission_process}`);
    if (/eligib|criteria|percent|12th|10\+2|marks|qualif/i.test(lower)) {
      sections.push(`**Eligibility Criteria:**\n${university.eligibility}`);
    }
  }

  if (/(eligib|criteria|minimum marks|qualification|10\+2|12th)/i.test(lower) && sections.length === 0) {
    sections.push(`**Eligibility Criteria for ${university.name}:**\n${university.eligibility}`);
  }

  if (/(course|program|degree|branch|b\.tech|btech|mba|bba|law|mbbs|stream|speciali|available)/i.test(lower)) {
    sections.push(
      `**Courses & Programs at ${university.name}:**\n${university.courses.map((c) => `• ${c}`).join('\n')}`
    );
  }

  if (/(fee|tuition|cost|price|semester|rupee|lakh|expenses|afford)/i.test(lower)) {
    sections.push(
      `**Fee Structure (${university.name} – Sample Reference Data):**\n${university.fee_structure}\n\n*Please verify current academic-year fee circulars on [${university.website}](${university.website}).*`
    );
  }

  if (/(scholar|waiver|financial aid|concession|fellowship|freeship|merit|mcm)/i.test(lower)) {
    sections.push(`**Scholarships & Financial Aid at ${university.name}:**\n${university.scholarships}`);
  }

  if (/(hostel|mess|dorm|room|accommodation|stay|living|food|pg)/i.test(lower)) {
    sections.push(`**Hostel & Residential Facilities at ${university.name}:**\n${university.hostel_facilities}`);
  }

  if (/(place|package|salary|lpa|recruit|company|companies|job|internship|career|ctc)/i.test(lower)) {
    sections.push(
      `**Placements & Career Support (${university.name} – Sample Reference):**\n${university.placement_info}`
    );
  }

  if (/(campus|facilit|library|sport|lab|hospital|transport|bus|metro|wifi|gym)/i.test(lower)) {
    sections.push(`**Campus Facilities at ${university.name}:**\n${university.campus_facilities}`);
  }

  if (/(contact|email|phone|address|location|where|reach|website)/i.test(lower)) {
    sections.push(
      `**Contact & Location (${university.name}):**\n• Address: ${university.contactInfo.address}\n• Email: ${university.contactInfo.email}\n• Phone: ${university.contactInfo.phone}\n• Official Website: ${university.website}`
    );
  }

  if (sections.length > 0) {
    if (bestFaq && bestScore >= 2) {
      sections.push(`**Related FAQ (${bestFaq.category}):**\n*${bestFaq.question}*\n${bestFaq.answer}`);
    }
    return `${langPrefix}${sections.join('\n\n')}${langNote}`;
  }

  if (bestFaq && bestScore >= 2) {
    return `${langPrefix}**From ${university.name} FAQs (${bestFaq.category}):**\n*${bestFaq.question}*\n\n${bestFaq.answer}${langNote}`;
  }

  const lastAssistantMsg = [...(history || [])].reverse().find((m) => m.role === 'assistant');
  if (/(more|detail|explain|elaborate|else|tell me more)/i.test(lower) && lastAssistantMsg) {
    return `${langPrefix}Here is a quick counsellor overview of **${university.name}** (${university.location}):\n\n• **Programs:** ${university.courses.slice(0, 3).join('; ')}\n• **Admissions:** ${university.admission_process}\n• **Scholarships:** ${university.scholarships}\n\nYou can also explore the full profile, campus map, or official portal at ${university.website}.${langNote}`;
  }

  return `${langPrefix}I'm Buddy, your counsellor for **${university.name}** (${university.location}, ${university.state})! I don't have a match for that specific phrase in our verified reference notes, so let me know if you'd like details on:\n• **Admissions, Entrance Exams & Eligibility**\n• **Courses Offered**\n• **Tuition Fees & Scholarships**\n• **Hostels, Campus Facilities & Interactive Map Directions**\n• **Placements** or **Official Contact Info**${langNote}`;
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
  if (university && isMapOrNavigationQuery(lowerMsg)) {
    const matched = matchCampusBuildingForQuery(message, campusBuildings);
    if (matched) {
      const wantsRoute = /(route|reach|directions?|get to|go to|walk|navigate)/i.test(lowerMsg);
      mapAction = {
        type: wantsRoute ? 'route' : 'highlight',
        universitySlug: university.slug,
        buildingId: matched.id,
        buildingName: matched.name,
        category: matched.category,
        lat: matched.lat,
        lng: matched.lng,
      };
    }
  }

  const suggestedLinks = buildSuggestedLinks({
    university,
    comparedUniversities,
    hasMapAction: Boolean(mapAction),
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
        };
      }
    } catch (err) {
      console.error('Gemini API error, falling back to Demo Knowledge Engine:', err?.message || err);
    }
  }

  // 3. Verified SQLite Demo Knowledge Engine
  const demoReply = generateDemoResponse({
    message,
    university,
    faqs,
    allUniversities,
    history,
    campusBuildings,
    languageCode,
  });

  return {
    reply: demoReply,
    aiMode: 'demo',
    provider: 'demo',
    model: 'unibuddy-knowledge-engine-v1',
    universitySlug: university?.slug || null,
    universityName: university?.name || null,
    mapAction,
    suggestedLinks,
  };
}
