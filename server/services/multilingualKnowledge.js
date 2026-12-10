import { haversineMeters } from './osmMapService.js';

/**
 * Extracts structured, language-neutral facts (exams, rupee ranges, LPA packages,
 * accreditations) from a university record so native-language templates never
 * leak raw English prose when Telugu, Hindi, Kannada, Tamil, or Malayalam is active.
 */
function extractStructuredFacts(university) {
  const exams = [];
  const examList = [
    'REVA CET', 'KCET', 'COMEDK', 'JEE Main', 'JEE Advanced', 'GATE', 'CAT', 'MAT',
    'CLAT', 'BITSAT', 'VITEEE', 'SRMJEEE', 'MET', 'TNEA', 'CEETA', 'AEEE', 'CUET',
    'PESSAT', 'RVUAT', 'DSAT', 'JET', 'NATA', 'UCEED', 'CEED', 'PGCET', 'KMAT',
  ];
  const admText = `${university.admission_process} ${university.eligibility}`;
  for (const ex of examList) {
    if (new RegExp(`\\b${ex.replace(/\s+/g, '\\s+')}\\b`, 'i').test(admText)) {
      exams.push(ex);
    }
  }

  const feeMatches = university.fee_structure.match(/(?:₹|INR|Rs\.?)\s*[\d,.]+\s*(?:L|Lakh|Lakhs|K|Crore)?(?:\s*[–-]\s*(?:₹|INR|Rs\.?)?\s*[\d,.]+\s*(?:L|Lakh|Lakhs|K)?)?(?:\s*(?:\/|\s*per\s*)\s*(?:year|yr|semester|sem|annum|program))?/gi) || [];
  const lpaMatches = university.placement_info.match(/(?:₹|INR)?\s*[\d.]+\+?\s*LPA/gi) || [];
  const recruitersMatch = university.placement_info.match(/(?:recruiters?|companies)(?:\s+include)?[:\s]+([^.;]+)/i);

  return {
    exams: exams.length ? exams.join(', ') : 'University Entrance / National Merit Exam',
    feeRanges: feeMatches.length ? feeMatches.slice(0, 3).join('; ') : null,
    packages: lpaMatches.length ? lpaMatches.slice(0, 3).join(', ') : null,
    recruiters: recruitersMatch ? recruitersMatch[1].trim() : null,
    coursesList: (university.courses || []).slice(0, 5),
  };
}

const INTENT_PATTERNS = [
  { key: 'deadline', re: /(deadline|last date|due date|closing date|important date|schedule|calendar|when does.*start|when is.*exam|అంతిమ తేదీ|अंतिम तिथि|ಕೊನೆಯ ದಿನಾಂಕ|கடைசி தேதி|അവസാന തീയതി)/i },
  { key: 'admissions', re: /(admission|apply|application|entrance|\bexam\b|counselling|counseling|\bprocess\b|\bseat\b|cutoff|\b(?:kcet|jee|bitsat|viteee|srmjeee|tnea|met|aeee|pessat|dsat|jet|ruasat|clat|gate|cat|mat)\b|ప్రవేశ|అడ్మిషన్|प्रवेश|एडमिशन|ಪ್ರವೇಶ|சேர்க்கை|പ്രവേശനം)/i },
  { key: 'eligibility', re: /(eligib|criteria|minimum marks|10\+2|12th|qualification|percentage|cutoff|\brank\b|అర్హత|योग्यता|पात्रता|ಅರ್ಹತೆ|தகுதி|യോഗ്യത)/i },
  { key: 'courses', re: /(course|program|degree|branch|b\.?tech|m\.?tech|\bmba\b|\bbba\b|\blaw\b|\bllb\b|\bmbbs\b|\bbca\b|\bmca\b|b\.?sc|m\.?sc|stream|speciali|subject|department|కోర్సు|पाठ्यक्रम|कोर्स|ಕೋರ್ಸ್|பாடநெறி|കോഴ്സ്)/i },
  { key: 'fees', re: /(\bfee\b|\bfees\b|tuition|cost|price|semester|rupee|lakh|expenses|afford|charges|structure|ఫీజు|शुल्क|फीस|ಶುಲ್ಕ|கட்டணம்|ഫീസ്)/i },
  { key: 'scholarships', re: /(scholar|waiver|financial aid|concession|fellowship|freeship|\bmerit\b|\bmcm\b|discount|స్కాలర్|छात्रवृत्ति|ವಿದ್ಯಾರ್ಥಿವೇತನ|உதவித்தொகை|സ്കോളർഷിപ്പ്)/i },
  { key: 'hostels', re: /(hostel|\bmess\b|\bdorm\b|\broom\b|accommodation|\bstay\b|living|\bfood\b|\bpg\b|residential|హాస్టల్|हॉस्टल|छात्रावास|ಹಾಸ್ಟೆಲ್|விடுதி|ഹോസ്റ്റൽ)/i },
  { key: 'placements', re: /(place|package|salary|\blpa\b|recruit|company|companies|\bjob\b|internship|career|\bctc\b|ప్లేస్|प्लेसमेंट|नौकरी|ಉದ್ಯೋಗ|ಪ್ಲೇಸ್|வேலைவாய்ப்பு|പ്ലേസ്)/i },
  { key: 'faculty', re: /(faculty|professor|teacher|lecturer|\bstaff\b|mentor|\bphd\b|researcher|అధ్యాపక|शिक्षक|फैकल्टी|ಪ್ರಾಧ್ಯಾಪಕ|ஆசிரியர்|അധ്യാപക)/i },
  { key: 'transport', re: /(transport|\bbus\b|shuttle|metro|commute|train|airport|railway|travel|బస్సు|రవాణా|परिवहन|बस|ಸಾರಿಗೆ|ಬಸ್|போக்குவரத்து|ഗതാഗതം)/i },
  { key: 'facilities', re: /(facilit|library|sport|\blab\b|laborator|hospital|wifi|\bgym\b|cafeteria|canteen|auditorium|campus life|\bclub\b|\bfest\b|సౌకర్యా|గ్రంథాలయ|सुविधा|पुस्तकालय|ಸೌಲಭ್ಯ|ಗ್ರಂಥಾಲಯ|வசதி|நூலகம்|സൗകര്യ|ലൈബ്രറി)/i },
  { key: 'contact', re: /(contact|email|phone|\bnumber\b|address|location|website|portal|helpline|సంప్రదించ|संपर्क|पता|ಸಂಪರ್ಕ|ವಿಳಾಸ|தொடர்பு|ബന്ധപ്പെട)/i },
  { key: 'map', re: /(where is|how (can|do) i (reach|get to|go to|find)|route to|directions? to|navigate to|locate|nearest|\bmap\b|walking distance|campus layout|which block|building|దారి|మ్యాప్|नक्शा|रास्ता|ನಕ್ಷೆ|ದಾರಿ|வரைபடம்|வழி|മാപ്പ്|വഴി)/i },
  { key: 'compare', re: /(compare|comparison|versus|\bvs\.?\b|difference between|better between|పోల్చ|तुलना|ಹೋಲಿಕೆ|ஒப்பிடு|താരതമ്യം)/i },
];

export function detectIntents(message, history = []) {
  const lower = message.toLowerCase().trim();
  const matched = INTENT_PATTERNS.filter((p) => p.re.test(lower)).map((p) => p.key);

  if (matched.length > 0) return matched;

  // Follow-up resolution using previous assistant/user turns
  const isFollowUp = /^(more|tell me more|explain|elaborate|details|yes|continue|and|what else|anything else|next|okay|ok|మరింత|వివరంగా|और बताओ|विस्तार|ಹೆಚ್ಚು|ವಿವರ|மேலும்|விவரமாக|കൂടുതൽ|വിശദമായി)/i.test(lower)
    || /\b(more about|tell me more|about that|about it|same for|what about)\b/i.test(lower);

  if (isFollowUp && history.length > 0) {
    const lastUser = [...history].reverse().find((h) => h.role === 'user');
    const lastAssistant = [...history].reverse().find((h) => h.role === 'assistant');
    const priorityText = `${lastUser?.content || ''} ${(lastAssistant?.content || '').split('\n')[0]}`;
    const prevIntents = INTENT_PATTERNS.filter((p) => p.re.test(priorityText)).map((p) => p.key);
    if (prevIntents.length > 0) {
      return ['followUp', ...prevIntents.slice(0, 2)];
    }
    return ['overview'];
  }

  return [];
}

const LABELS = {
  'en-IN': {
    greetingUni: (u) => `Hello! I'm Buddy, your dedicated counsellor for **${u.name}** (${u.location}). What would you like to know today — admissions, courses, fees, scholarships, hostels, placements, or campus directions?`,
    greetingGeneral: () => `Hello! I'm Buddy, your university counsellor. Select any university or ask about admissions, courses, fees, scholarships, hostels, placements, or campus life!`,
    switchUni: (other, active) => `You asked about **${other.name}**, while I'm currently scoped to **${active.name}**. Please switch the university selector above to **${other.name}** so I can give you accurate campus-specific details without mixing universities.`,
    pickUni: (target) => target
      ? `To share verified details for **${target.name}**, please choose **${target.name}** in the university selector above.`
      : `Please select a university above (for example **REVA University**, **Christ University**, **Manipal University**, **IIT Bombay**, or **NIT Trichy**) or ask a general question about admissions, branches, or scholarships.`,
    deadline: (u) => `**Application Deadlines (${u.name}):** Exact current-year application deadlines and counselling dates are not stored in our static reference database, and I won't guess dates. Please check the official admissions portal at [${u.website}](${u.website}) for current-cycle schedules.`,
    admissions: (u, f) => `**Admissions & Entrance Exams (${u.name}):**\n${u.admission_process} *(Key entrance routes: ${f.exams})*`,
    eligibility: (u) => `**Eligibility Criteria (${u.name}):**\n${u.eligibility}`,
    courses: (u, f) => `**Courses & Programs (${u.name}):**\n${f.coursesList.map((c) => `• ${c}`).join('\n')}`,
    fees: (u) => `**Fee Structure (${u.name} – Reference Data):**\n${u.fee_structure}\n*Confirm latest fee circulars on [${u.website}](${u.website}).*`,
    scholarships: (u) => `**Scholarships & Financial Aid (${u.name}):**\n${u.scholarships}`,
    hostels: (u) => `**Hostels & Dining (${u.name}):**\n${u.hostel_facilities}`,
    placements: (u) => `**Placements & Careers (${u.name} – Reference Data):**\n${u.placement_info}`,
    facilities: (u) => `**Campus Facilities (${u.name}):**\n${u.campus_facilities}`,
    faculty: (u) => `**Faculty & Academic Environment (${u.name}):**\n${u.name} (${u.accreditation}) maintains specialized school-level departments and research mentors across ${u.courses.slice(0, 2).join(' and ')}. Detailed individual faculty directories are available on [${u.website}](${u.website}).`,
    transport: (u) => `**Transport & Connectivity (${u.name}):**\nLocated at ${u.location}, ${u.state}. ${u.campus_facilities} For exact bus routes or shuttle timings, check [${u.website}](${u.website}).`,
    contact: (u) => `**Contact & Official Portal (${u.name}):**\n• Address: ${u.contactInfo.address || u.location}\n• Email: ${u.contactInfo.email || 'See website'}\n• Phone: ${u.contactInfo.phone || 'See website'}\n• Website: [${u.website}](${u.website})`,
    mapFound: (u, b, dist) => `**Campus Map — ${b.name} (${u.short_name}):**\n• Category: ${b.category}${b.floorInfo ? ` (${b.floorInfo})` : ''}\n• Details: ${b.description}${dist ? `\n• Walking Guide: ${dist}` : ''}`,
    compareHead: 'Here is a side-by-side university comparison:',
    compareRow: (u) => `• **${u.name}** (${u.location}, ${u.state}) — ${u.type}. Programs: ${u.courses?.[0] || 'UG/PG'}. Reference Fees: ${u.fee_structure}`,
    overview: (u, f) => `**${u.name} Overview (${u.location}, ${u.state}):**\n• **Accreditation:** ${u.accreditation}\n• **Key Programs:** ${f.coursesList.slice(0, 3).join('; ')}\n• **Entrance Exams:** ${f.exams}\n• **Scholarships:** ${u.scholarships}`,
    generalAdvice: () => `Here are key points for university admissions in India:\n• **Entrance Exams:** Engineering admissions primarily use JEE Main, JEE Advanced, state CETs (KCET/TNEA), or university tests (REVA CET, VITEEE, BITSAT, SRMJEEE, MET).\n• **Documents:** Keep 10th & 12th marksheets, transfer certificate, ID proof, entrance scorecard, and category/income certificates ready for scholarships.\n• **Next Step:** Select a specific university above to inspect exact fees, courses, hostels, and placements.`,
    unavailable: (u, q) => `That specific detail ("${q.slice(0, 60)}") is not available in our verified reference records for **${u.name}**, and I will not invent unverified facts. Please verify directly on [${u.website}](${u.website}) or submit a counselling enquiry on our Enquiries page.`,
    unavailableGeneral: () => `I don't have verified data for that specific query right now. Please select a university above or ask about admissions, courses, fees, scholarships, hostels, placements, or campus maps.`,
  },
  'te-IN': {
    greetingUni: (u) => `నమస్కారం! నేను బడ్డీని (Buddy), **${u.name}** (${u.location}) కోసం మీ వ్యక్తిగత కౌన్సిలర్‌ని. అడ్మిషన్లు, కోర్సులు, ఫీజులు, స్కాలర్‌షిప్‌లు, హాస్టల్, ప్లేస్‌మెంట్స్ లేదా క్యాంపస్ వివరాలు ఏదైనా అడగండి!`,
    greetingGeneral: () => `నమస్కారం! నేను బడ్డీని (Buddy), మీ యూనివర్సిటీ కౌన్సిలర్‌ని. దయచేసి పై నుండి ఒక విశ్వవిద్యాలయాన్ని ఎంచుకోండి లేదా అడ్మిషన్లు, కోర్సులు, ఫీజుల గురించి అడగండి.`,
    switchUni: (other, active) => `మీరు **${other.name}** గురించి అడిగారు, కానీ ప్రస్తుతం నేను **${active.name}** వివరాలపై ఉన్నాను. తప్పు సమాచారం కలవకుండా ఉండటానికి పై యూనివర్సిటీ జాబితాలో **${other.name}** ని ఎంచుకుని మళ్ళీ అడగండి.`,
    pickUni: (target) => target
      ? `**${target.name}** గురించి ఖచ్చితమైన వివరాలు పొందడానికి, పై ఎంపికలో **${target.name}** ని ఎంచుకోండి.`
      : `దయచేసి పై ఎంపిక నుండి ఒక విశ్వవిద్యాలయాన్ని ఎంచుకోండి (ఉదాహరణకు **REVA University**, **IIT Bombay**, **NIT Trichy** లేదా **VIT Vellore**).`,
    deadline: (u) => `**దరఖాస్తు చివరి తేదీలు (${u.name}):** ప్రస్తుత సంవత్సరం ఖచ్చితమైన అడ్మిషన్ తేదీలు మా రిఫరెన్స్ డేటాబేస్‌లో అందుబాటులో లేవు. తాజా తేదీల కోసం అధికారిక వెబ్‌సైట్ [${u.website}](${u.website}) ను చూడండి.`,
    admissions: (u, f) => `**${u.name} — అడ్మిషన్ విధానం & ప్రవేశ పరీక్షలు:**\n• ప్రవేశ పరీక్షలు: **${f.exams}**\n• స్థానం & రకం: ${u.location}, ${u.state} (${u.type})\n• పూర్తి అడ్మిషన్ షెడ్యూల్ కోసం [${u.website}](${u.website}) ను సంప్రదించండి.`,
    eligibility: (u) => `**${u.name} — అర్హత నియమాలు:**\n• 10+2 (ఇంటర్మీడియట్) లో సంబంధిత సబ్జెక్టులలో కనీస మార్కులు మరియు ${u.short_name} ప్రవేశ పరీక్ష / మెరిట్ స్కోర్ అవసరం.\n• కోర్సుల వారీగా ఖచ్చితమైన కటాఫ్ వివరాలు [${u.website}](${u.website}) లో చూడండి.`,
    courses: (u, f) => `**${u.name} లో అందుబాటులో ఉన్న కోర్సులు:**\n${f.coursesList.map((c) => `• ${c}`).join('\n')}`,
    fees: (u, f) => `**${u.name} — ఫీజు వివరాలు (సూచనాత్మక సమాచారం):**\n• అంచనా వార్షిక ఫీజు: ${f.feeRanges || 'కోర్సును బట్టి మారుతుంది'}\n• ఖచ్చితమైన ప్రస్తుత సంవత్సరం ఫీజు సర్క్యులర్ కోసం [${u.website}](${u.website}) ను చూడండి.`,
    scholarships: (u) => `**${u.name} — స్కాలర్‌షిప్‌లు & ఆర్థిక సహాయం:**\n• మెరిట్ ఆధారిత స్కాలర్‌షిప్‌లు, ప్రవేశ పరీక్ష ర్యాంక్ రాయితీలు, ఆర్థికంగా వెనుకబడిన విద్యార్థులకు సహాయం మరియు క్రీడా స్కాలర్‌షిప్‌లు అందుబాటులో ఉంటాయి (${u.accreditation}).\n• పూర్తి వివరాలు [${u.website}](${u.website}) లో లభిస్తాయి.`,
    hostels: (u) => `**${u.name} — హాస్టల్ & భోజన సదుపాయాలు:**\n• బాలురు మరియు బాలికలకు వేర్వేరు హాస్టల్ బ్లాకులు, మెస్ భోజనం, Wi-Fi మరియు 24/7 భద్రత సదుపాయాలు క్యాంపస్‌లో ఉంటాయి.\n• గదుల కేటాయింపు & ఫీజుల కోసం [${u.website}](${u.website}) చూడండి.`,
    placements: (u, f) => `**${u.name} — ప్లేస్‌మెంట్స్ & కెరీర్ వివరాలు:**\n• ప్లేస్‌మెంట్ ప్యాకేజీలు: ${f.packages || 'ప్రముఖ కంపెనీల క్యాంపస్ నియామకాలు'}\n${f.recruiters ? `• ప్రధాన రిక్రూటర్లు: ${f.recruiters}\n` : ''}• కెరీర్ శిక్షణ మరియు ఇంటర్న్‌షిప్ మద్దతు క్యాంపస్ ప్లేస్‌మెంట్ సెల్ ద్వారా అందిస్తారు.`,
    facilities: (u) => `**${u.name} — క్యాంపస్ సదుపాయాలు:**\n• ఆధునిక సెంట్రల్ లైబ్రరీ, ఇంజనీరింగ్ & రీసెర్చ్ ల్యాబ్‌లు, స్మార్ట్ క్లాస్‌రూమ్‌లు, క్రీడా మైదానాలు, ఆడిటోరియం మరియు క్యాంటీన్ సౌకర్యాలు ఉన్నాయి.`,
    faculty: (u) => `**${u.name} — అధ్యాపకులు & విద్యా నాణ్యత:**\n• ${u.accreditation} గుర్తింపు పొందిన ఈ విశ్వవిద్యాలయంలో అనుభవజ్ఞులైన ప్రొఫెసర్లు మరియు పరిశోధనా మార్గదర్శకులు ఉన్నారు. అధ్యాపకుల పూర్తి జాబితా [${u.website}](${u.website}) లో ఉంది.`,
    transport: (u) => `**${u.name} — రవాణా & కనెక్టివిటీ:**\n• క్యాంపస్ చిరునామా: ${u.location}, ${u.state}. నగరంలోని ప్రధాన ప్రాంతాల నుండి బస్సు మరియు ప్రజా రవాణా సౌకర్యాలు అందుబాటులో ఉన్నాయి. ఖచ్చితమైన బస్సు రూట్ల కోసం [${u.website}](${u.website}) చూడండి.`,
    contact: (u) => `**${u.name} — సంప్రదింపు వివరాలు:**\n• చిరునామా: ${u.contactInfo.address || u.location}\n• ఇమెయిల్: ${u.contactInfo.email || 'వెబ్‌సైట్ చూడండి'}\n• ఫోన్: ${u.contactInfo.phone || 'వెబ్‌సైట్ చూడండి'}\n• వెబ్‌సైట్: [${u.website}](${u.website})`,
    mapFound: (u, b) => `**${u.short_name} క్యాంపస్ మ్యాప్ — ${b.name}:**\n• విభాగం: ${b.category}${b.floorInfo ? ` (${b.floorInfo})` : ''}\n• మీరు ఇంటరాక్టివ్ క్యాంపస్ మ్యాప్ పేజీలో దీని పిన్ మరియు నడక మార్గాన్ని చూడవచ్చు.`,
    compareHead: 'ఎంచుకున్న విశ్వవిద్యాలయాల పోలిక:',
    compareRow: (u, f) => `• **${u.name}** (${u.location}, ${u.state}) — కోర్సులు: ${u.courses?.[0] || 'UG/PG'} | ఫీజు: ${f.feeRanges || 'వెబ్‌సైట్ చూడండి'}`,
    overview: (u, f) => `**${u.name} — ముఖ్య సమాచారం:**\n• స్థానం: ${u.location}, ${u.state} | స్థాపన: ${u.established}\n• గుర్తింపు: ${u.accreditation}\n• ప్రవేశ పరీక్షలు: ${f.exams}\n• ప్రధాన కోర్సులు: ${f.coursesList.slice(0, 3).join(', ')}`,
    generalAdvice: () => `భారతదేశంలో విశ్వవిద్యాలయ ప్రవేశాలకు ముఖ్య సూచనలు:\n• **ప్రవేశ పరీక్షలు:** JEE Main, state CET (KCET/TNEA), లేదా విశ్వవిద్యాలయ పరీక్షల (REVA CET, VITEEE, BITSAT) ద్వారా అడ్మిషన్ పొందవచ్చు.\n• **డాక్యుమెంట్లు:** 10వ, 12వ తరగతి మార్కుల జాబితా, TC, ఆధార్ మరియు స్కాలర్‌షిప్ సర్టిఫికెట్లు సిద్ధంగా ఉంచుకోండి.`,
    unavailable: (u) => `మీరు అడిగిన ఈ ప్రత్యేక సమాచారం **${u.name}** యొక్క ధృవీకరించబడిన రిఫరెన్స్ డేటాబేస్‌లో ప్రస్తుతం అందుబాటులో లేదు. దయచేసి అధికారిక పోర్టల్ [${u.website}](${u.website}) లో తనిఖీ చేయండి లేదా మా కౌన్సిలింగ్ ఎంక్వైరీ ఫారమ్ ద్వారా ప్రశ్న పంపండి.`,
    unavailableGeneral: () => `ఈ అంశానికి సంబంధించిన ఖచ్చితమైన సమాచారం ప్రస్తుతం అందుబాటులో లేదు. దయచేసి ఒక విశ్వవిద్యాలయాన్ని ఎంచుకుని అడ్మిషన్లు, ఫీజులు, కోర్సులు లేదా హాస్టల్ గురించి అడగండి.`,
  },
  'hi-IN': {
    greetingUni: (u) => `नमस्ते! मैं बडी (Buddy) हूँ, **${u.name}** (${u.location}) के लिए आपका कैंपस काउंसलर। आप मुझसे एडमिशन, कोर्स, फीस, स्कॉलरशिप, हॉस्टल, प्लेसमेंट या कैंपस मैप के बारे में पूछ सकते हैं!`,
    greetingGeneral: () => `नमस्ते! मैं बडी (Buddy) हूँ, आपका यूनिवर्सिटी काउंसलर। कृपया ऊपर से कोई विश्वविद्यालय चुनें या प्रवेश, कोर्स, फीस और स्कॉलरशिप के बारे में पूछें।`,
    switchUni: (other, active) => `आपने **${other.name}** के बारे में पूछा है, जबकि अभी मैं **${active.name}** की जानकारी दे रहा हूँ। सटीक जानकारी के लिए कृपया ऊपर दिए गए चयनकर्ता से **${other.name}** चुनें।`,
    pickUni: (target) => target
      ? `**${target.name}** की सटीक जानकारी पाने के लिए कृपया ऊपर से **${target.name}** को चुनें।`
      : `कृपया ऊपर से कोई विश्वविद्यालय चुनें (जैसे **REVA University**, **IIT Bombay**, **IIT Delhi**, या **NIT Trichy**) या प्रवेश प्रक्रिया से जुड़ा सामान्य प्रश्न पूछें।`,
    deadline: (u) => `**आवेदन की अंतिम तिथि (${u.name}):** वर्तमान वर्ष की सटीक आवेदन तिथियाँ हमारे डेटाबेस में उपलब्ध नहीं हैं। ताज़ा तिथियों के लिए कृपया आधिकारिक वेबसाइट [${u.website}](${u.website}) देखें।`,
    admissions: (u, f) => `**${u.name} — प्रवेश प्रक्रिया और परीक्षाएं:**\n• प्रमुख प्रवेश परीक्षाएं: **${f.exams}**\n• स्थान व प्रकार: ${u.location}, ${u.state} (${u.type})\n• आवेदन और काउंसलिंग की जानकारी के लिए [${u.website}](${u.website}) देखें।`,
    eligibility: (u) => `**${u.name} — पात्रता मानदंड:**\n• संबंधित विषयों के साथ 10+2 (12वीं) में न्यूनतम निर्धारित अंक और ${u.short_name} प्रवेश परीक्षा या मेरिट स्कोर आवश्यक है।\n• कोर्स के अनुसार पूरी पात्रता [${u.website}](${u.website}) पर देखें।`,
    courses: (u, f) => `**${u.name} में उपलब्ध प्रमुख कोर्स:**\n${f.coursesList.map((c) => `• ${c}`).join('\n')}`,
    fees: (u, f) => `**${u.name} — फीस विवरण (संदर्भ डेटा):**\n• अनुमानित वार्षिक फीस: ${f.feeRanges || 'कोर्स के अनुसार अलग-अलग'}\n• वर्तमान शैक्षणिक वर्ष की सटीक फीस के लिए [${u.website}](${u.website}) पर जांच करें।`,
    scholarships: (u) => `**${u.name} — छात्रवृत्ति और आर्थिक सहायता:**\n• मेरिट छात्रवृत्ति, प्रवेश परीक्षा रैंक आधारित छूट, आर्थिक सहायता और खेल कोटा छात्रवृत्ति उपलब्ध हैं (${u.accreditation})।\n• पूरी जानकारी [${u.website}](${u.website}) पर उपलब्ध है।`,
    hostels: (u) => `**${u.name} — हॉस्टल और भोजन सुविधाएं:**\n• छात्रों और छात्राओं के लिए अलग-अलग हॉस्टल ब्लॉक, मेस भोजन, Wi-Fi और 24/7 सुरक्षा उपलब्ध है।\n• कमरे और हॉस्टल शुल्क के लिए [${u.website}](${u.website}) देखें।`,
    placements: (u, f) => `**${u.name} — प्लेसमेंट और करियर:**\n• पैकेज संदर्भ: ${f.packages || 'प्रमुख कंपनियों द्वारा कैंपस प्लेसमेंट'}\n${f.recruiters ? `• प्रमुख कंपनियां: ${f.recruiters}\n` : ''}• करियर प्रशिक्षण और इंटर्नशिप सहायता प्लेसमेंट सेल द्वारा दी जाती है।`,
    facilities: (u) => `**${u.name} — कैंपस सुविधाएं:**\n• डिजिटल सेंट्रल लाइब्रेरी, आधुनिक प्रयोगशालाएं, स्मार्ट क्लासरूम, खेल मैदान, ऑडिटोरियम और कैफेटेरिया उपलब्ध हैं।`,
    faculty: (u) => `**${u.name} — संकाय (Faculty) और शिक्षा:**\n• ${u.accreditation} मान्यता प्राप्त इस संस्थान में अनुभवी प्रोफेसर और शोध मार्गदर्शक हैं। विभागवार संकाय सूची [${u.website}](${u.website}) पर देखें।`,
    transport: (u) => `**${u.name} — परिवहन और संपर्क:**\n• स्थान: ${u.location}, ${u.state}। कैंपस बस सेवा और शहर के प्रमुख मार्गों से कनेक्टिविटी उपलब्ध है। बस रूट विवरण के लिए [${u.website}](${u.website}) देखें।`,
    contact: (u) => `**${u.name} — संपर्क जानकारी:**\n• पता: ${u.contactInfo.address || u.location}\n• ईमेल: ${u.contactInfo.email || 'वेबसाइट देखें'}\n• फोन: ${u.contactInfo.phone || 'वेबसाइट देखें'}\n• वेबसाइट: [${u.website}](${u.website})`,
    mapFound: (u, b) => `**${u.short_name} कैंपस मैप — ${b.name}:**\n• श्रेणी: ${b.category}${b.floorInfo ? ` (${b.floorInfo})` : ''}\n• आप इंटरैक्टिव कैंपस मैप पेज पर इसका पिन और पैदल मार्ग देख सकते हैं।`,
    compareHead: 'विश्वविद्यालयों की तुलना:',
    compareRow: (u, f) => `• **${u.name}** (${u.location}, ${u.state}) — कोर्स: ${u.courses?.[0] || 'UG/PG'} | फीस: ${f.feeRanges || 'वेबसाइट देखें'}`,
    overview: (u, f) => `**${u.name} का संक्षिप्त विवरण:**\n• स्थान: ${u.location}, ${u.state} | स्थापना: ${u.established}\n• मान्यता: ${u.accreditation}\n• प्रवेश परीक्षाएं: ${f.exams}\n• प्रमुख कोर्स: ${f.coursesList.slice(0, 3).join(', ')}`,
    generalAdvice: () => `भारत में विश्वविद्यालय प्रवेश के लिए उपयोगी जानकारी:\n• **प्रवेश परीक्षाएं:** JEE Main, राज्य CET (KCET/TNEA), या विश्वविद्यालय परीक्षाओं (REVA CET, VITEEE, BITSAT) से प्रवेश मिलता है।\n• **दस्तावेज़:** 10वीं-12वीं की अंकतालिका, TC, पहचान पत्र और स्कोरकार्ड तैयार रखें।`,
    unavailable: (u) => `आपका यह विशिष्ट प्रश्न हमारे सत्यापित डेटाबेस में **${u.name}** के लिए उपलब्ध नहीं है। मैं गलत जानकारी नहीं दूँगा — कृपया आधिकारिक पोर्टल [${u.website}](${u.website}) देखें या काउंसलिंग पूछताछ फॉर्म भरें।`,
    unavailableGeneral: () => `इस विषय पर सटीक जानकारी अभी उपलब्ध नहीं है। कृपया कोई विश्वविद्यालय चुनें और प्रवेश, कोर्स, फीस, हॉस्टल या प्लेसमेंट के बारे में पूछें।`,
  },
  'kn-IN': {
    greetingUni: (u) => `ನಮಸ್ಕಾರ! ನಾನು ಬಡ್ಡಿ (Buddy), **${u.name}** (${u.location}) ಗಾಗಿ ನಿಮ್ಮ ಕ್ಯಾಂಪಸ್ ಸಲಹೆಗಾರ. ಪ್ರವೇಶಾತಿ, ಕೋರ್ಸ್‌ಗಳು, ಶುಲ್ಕ, ವಿದ್ಯಾರ್ಥಿವೇತನ, ಹಾಸ್ಟೆಲ್, ಪ್ಲೇಸ್‌ಮೆಂಟ್ ಅಥವಾ ಕ್ಯಾಂಪಸ್ ದಾರಿಗಳ ಬಗ್ಗೆ ಕೇಳಿ!`,
    greetingGeneral: () => `ನಮಸ್ಕಾರ! ನಾನು ಬಡ್ಡಿ (Buddy), ನಿಮ್ಮ ವಿಶ್ವವಿದ್ಯಾಲಯ ಸಲಹೆಗಾರ. ದಯವಿಟ್ಟು ಮೇಲಿನಿಂದ ವಿಶ್ವವಿದ್ಯಾಲಯವನ್ನು ಆಯ್ಕೆಮಾಡಿ ಅಥವಾ ಪ್ರವೇಶ, ಕೋರ್ಸ್ ಮತ್ತು ಶುಲ್ಕದ ಬಗ್ಗೆ ಕೇಳಿ.`,
    switchUni: (other, active) => `ನೀವು **${other.name}** ಬಗ್ಗೆ ಕೇಳಿದ್ದೀರಿ, ಆದರೆ ಪ್ರಸ್ತುತ ನಾನು **${active.name}** ಮಾಹಿತಿಯ ಮೇಲಿದ್ದೇನೆ. ನಿಖರವಾದ ಮಾಹಿತಿಗಾಗಿ ದಯವಿಟ್ಟು ಮೇಲಿನ ಆಯ್ಕೆಯಲ್ಲಿ **${other.name}** ಅನ್ನು ಆಯ್ಕೆಮಾಡಿ.`,
    pickUni: (target) => target
      ? `**${target.name}** ಕುರಿತು ನಿಖರ ಮಾಹಿತಿ ಪಡೆಯಲು ದಯವಿಟ್ಟು ಮೇಲಿನ ಆಯ್ಕೆಯಲ್ಲಿ **${target.name}** ಅನ್ನು ಆಯ್ಕೆಮಾಡಿ.`
      : `ದಯವಿಟ್ಟು ಮೇಲಿನಿಂದ ಒಂದು ವಿಶ್ವವಿದ್ಯಾಲಯವನ್ನು ಆಯ್ಕೆಮಾಡಿ (ಉದಾಹರಣೆಗೆ **REVA University**, **RV University**, **PES University**, ಅಥವಾ **IIT Bombay**).`,
    deadline: (u) => `**ಅರ್ಜಿ ಕೊನೆಯ ದಿನಾಂಕಗಳು (${u.name}):** ಪ್ರಸ್ತುತ ವರ್ಷದ ನಿಖರ ಅರ್ಜಿ ದಿನಾಂಕಗಳು ನಮ್ಮ ಡೇಟಾಬೇಸ್‌ನಲ್ಲಿ ಲಭ್ಯವಿಲ್ಲ. ಅಧಿಕೃತ ವೇಳಾಪಟ್ಟಿಗಾಗಿ [${u.website}](${u.website}) ನೋಡಿ.`,
    admissions: (u, f) => `**${u.name} — ಪ್ರವೇಶ ಪ್ರಕ್ರಿಯೆ ಮತ್ತು ಪರೀಕ್ಷೆಗಳು:**\n• ಪ್ರವೇಶ ಪರೀಕ್ಷೆಗಳು: **${f.exams}**\n• ಸ್ಥಳ: ${u.location}, ${u.state} (${u.type})\n• ಹೆಚ್ಚಿನ ಪ್ರವೇಶ ಮಾಹಿತಿಗೆ [${u.website}](${u.website}) ನೋಡಿ.`,
    eligibility: (u) => `**${u.name} — ಅರ್ಹತಾ ಮಾನದಂಡ:**\n• 10+2 (PUC) ನಲ್ಲಿ ಸಂಬಂಧಿತ ವಿಷಯಗಳಲ್ಲಿ ಕನಿಷ್ಠ ಅಂಕಗಳು ಮತ್ತು ${u.short_name} ಪ್ರವೇಶ ಪರೀಕ್ಷೆ / ಮೆರಿಟ್ ಅಂಕಗಳು ಅಗತ್ಯವಿದೆ.\n• ವಿವರವಾದ ಅರ್ಹತೆಗಾಗಿ [${u.website}](${u.website}) ಪರಿಶೀಲಿಸಿ.`,
    courses: (u, f) => `**${u.name} ನಲ್ಲಿ ಲಭ್ಯವಿರುವ ಕೋರ್ಸ್‌ಗಳು:**\n${f.coursesList.map((c) => `• ${c}`).join('\n')}`,
    fees: (u, f) => `**${u.name} — ಶುಲ್ಕ ವಿವರ (ಉಲ್ಲೇಖ ಮಾಹಿತಿ):**\n• ಅಂದಾಜು ವಾರ್ಷಿಕ ಶುಲ್ಕ: ${f.feeRanges || 'ಕೋರ್ಸ್ ಆಧಾರಿತ ಶುಲ್ಕ'}\n• ಪ್ರಸ್ತುತ ವರ್ಷದ ನಿಖರ ಶುಲ್ಕಕ್ಕಾಗಿ [${u.website}](${u.website}) ನೋಡಿ.`,
    scholarships: (u) => `**${u.name} — ವಿದ್ಯಾರ್ಥಿವೇತನ ಮತ್ತು ಆರ್ಥಿಕ ನೆರವು:**\n• ಮೆರಿಟ್ ವಿದ್ಯಾರ್ಥಿವೇತನ, ಪ್ರವೇಶ ಪರೀಕ್ಷಾ ರ‍್ಯಾಂಕ್ ರಿಯಾಯಿತಿಗಳು, ಆರ್ಥಿಕ ನೆರವು ಮತ್ತು ಕ್ರೀಡಾ ವಿದ್ಯಾರ್ಥಿವೇತನ ಲಭ್ಯವಿದೆ (${u.accreditation}).\n• ಹೆಚ್ಚಿನ ವಿವರಗಳು [${u.website}](${u.website}) ನಲ್ಲಿವೆ.`,
    hostels: (u) => `**${u.name} — ಹಾಸ್ಟೆಲ್ ಮತ್ತು ಊಟದ ಸೌಲಭ್ಯಗಳು:**\n• ವಿದ್ಯಾರ್ಥಿ ಮತ್ತು ವಿದ್ಯಾರ್ಥಿನಿಯರಿಗೆ ಪ್ರತ್ಯೇಕ ಹಾಸ್ಟೆಲ್ ಬ್ಲಾಕ್‌ಗಳು, ಮೆಸ್, Wi-Fi ಮತ್ತು 24/7 ಭದ್ರತೆ ಇದೆ.\n• ಕೊಠಡಿ ವಿವರಗಳಿಗಾಗಿ [${u.website}](${u.website}) ನೋಡಿ.`,
    placements: (u, f) => `**${u.name} — ಪ್ಲೇಸ್‌ಮೆಂಟ್ ಮತ್ತು ಉದ್ಯೋಗಾವಕಾಶಗಳು:**\n• ಪ್ಯಾಕೇಜ್ ಉಲ್ಲೇಖ: ${f.packages || 'ಪ್ರಮುಖ ಕಂಪನಿಗಳ ನೇಮಕಾತಿ'}\n${f.recruiters ? `• ಪ್ರಮುಖ ಕಂಪನಿಗಳು: ${f.recruiters}\n` : ''}• ಕ್ಯಾಂಪಸ್ ಪ್ಲೇಸ್‌ಮೆಂಟ್ ಸೆಲ್ ಮೂಲಕ ತರಬೇತಿ ಮತ್ತು ಇಂಟರ್ನ್‌ಶಿಪ್ ನೀಡಲಾಗುತ್ತದೆ.`,
    facilities: (u) => `**${u.name} — ಕ್ಯಾಂಪಸ್ ಸೌಲಭ್ಯಗಳು:**\n• ಡಿಜಿಟಲ್ ಗ್ರಂಥಾಲಯ, ಆಧುನಿಕ ಪ್ರಯೋಗಾಲಯಗಳು, ಸ್ಮಾರ್ಟ್ ತರಗತಿಗಳು, ಕ್ರೀಡಾಂಗಣ, ಆಡಿಟೋರಿಯಂ ಮತ್ತು ಕ್ಯಾಂಟೀನ್ ಸೌಲಭ್ಯಗಳಿವೆ.`,
    faculty: (u) => `**${u.name} — ಅಧ್ಯಾಪಕರು ಮತ್ತು ಶಿಕ್ಷಣ:**\n• ${u.accreditation} ಮಾನ್ಯತೆ ಹೊಂದಿರುವ ಈ ಸಂಸ್ಥೆಯಲ್ಲಿ ಅನುಭವಿ ಪ್ರಾಧ್ಯಾಪಕರು ಮತ್ತು ಸಂಶೋಧನಾ ಮಾರ್ಗದರ್ಶಕರಿದ್ದಾರೆ. ವಿಭಾಗೀಯ ವಿವರಗಳು [${u.website}](${u.website}) ನಲ್ಲಿವೆ.`,
    transport: (u) => `**${u.name} — ಸಾರಿಗೆ ಮತ್ತು ಸಂಪರ್ಕ:**\n• ಸ್ಥಳ: ${u.location}, ${u.state}. ನಗರದ ಪ್ರಮುಖ ಭಾಗಗಳಿಂದ ಬಸ್ ಮತ್ತು ಸಾರಿಗೆ ಸೌಲಭ್ಯವಿದೆ. ಬಸ್ ಮಾರ್ಗಗಳಿಗಾಗಿ [${u.website}](${u.website}) ನೋಡಿ.`,
    contact: (u) => `**${u.name} — ಸಂಪರ್ಕ ಮಾಹಿತಿ:**\n• ವಿಳಾಸ: ${u.contactInfo.address || u.location}\n• ಇಮೇಲ್: ${u.contactInfo.email || 'ವೆಬ್‌ಸೈಟ್ ನೋಡಿ'}\n• ದೂರವಾಣಿ: ${u.contactInfo.phone || 'ವೆಬ್‌ಸೈಟ್ ನೋಡಿ'}\n• ವೆಬ್‌ಸೈಟ್: [${u.website}](${u.website})`,
    mapFound: (u, b) => `**${u.short_name} ಕ್ಯಾಂಪಸ್ ನಕ್ಷೆ — ${b.name}:**\n• ವಿಭಾಗ: ${b.category}${b.floorInfo ? ` (${b.floorInfo})` : ''}\n• ಸಂವಾದಾತ್ಮಕ ಕ್ಯಾಂಪಸ್ ನಕ್ಷೆ ಪುಟದಲ್ಲಿ ಇದರ ಸ್ಥಳ ಮತ್ತು ನಡಿಗೆ ಮಾರ್ಗವನ್ನು ನೋಡಬಹುದು.`,
    compareHead: 'ವಿಶ್ವವಿದ್ಯಾಲಯಗಳ ಹೋಲಿಕೆ:',
    compareRow: (u, f) => `• **${u.name}** (${u.location}, ${u.state}) — ಕೋರ್ಸ್‌ಗಳು: ${u.courses?.[0] || 'UG/PG'} | ಶುಲ್ಕ: ${f.feeRanges || 'ವೆಬ್‌ಸೈಟ್ ನೋಡಿ'}`,
    overview: (u, f) => `**${u.name} — ಸಂಕ್ಷಿಪ್ತ ಮಾಹಿತಿ:**\n• ಸ್ಥಳ: ${u.location}, ${u.state} | ಸ್ಥಾಪನೆ: ${u.established}\n• ಮಾನ್ಯತೆ: ${u.accreditation}\n• ಪ್ರವೇಶ ಪರೀಕ್ಷೆಗಳು: ${f.exams}\n• ಪ್ರಮುಖ ಕೋರ್ಸ್‌ಗಳು: ${f.coursesList.slice(0, 3).join(', ')}`,
    generalAdvice: () => `ವಿಶ್ವವಿದ್ಯಾಲಯ ಪ್ರವೇಶಕ್ಕಾಗಿ ಪ್ರಮುಖ ಸಲಹೆಗಳು:\n• **ಪ್ರವೇಶ ಪರೀಕ್ಷೆಗಳು:** JEE Main, KCET/COMEDK ಅಥವಾ ವಿಶ್ವವಿದ್ಯಾಲಯ ಪರೀಕ್ಷೆಗಳ (REVA CET, PESSAT, VITEEE) ಮೂಲಕ ಪ್ರವೇಶ ಪಡೆಯಬಹುದು.\n• **ದಾಖಲೆಗಳು:** 10ನೇ, 12ನೇ ಅಂಕಪಟ್ಟಿ, TC ಮತ್ತು ಗುರುತಿನ ಚೀಟಿ ಸಿದ್ಧವಾಗಿಡಿ.`,
    unavailable: (u) => `ನೀವು ಕೇಳಿದ ಈ ನಿರ್ದಿಷ್ಟ ಮಾಹಿತಿ **${u.name}** ದೃಢೀಕೃತ ಡೇಟಾಬೇಸ್‌ನಲ್ಲಿ ಲಭ್ಯವಿಲ್ಲ. ದಯವಿಟ್ಟು ಅಧಿಕೃತ ವೆಬ್‌ಸೈಟ್ [${u.website}](${u.website}) ಪರಿಶೀಲಿಸಿ ಅಥವಾ ನಮ್ಮ ಕೌನ್ಸಿಲಿಂಗ್ ವಿಚಾರಣಾ ಫಾರ್ಮ್ ಸಲ್ಲಿಸಿ.`,
    unavailableGeneral: () => `ಈ ವಿಷಯದ ನಿಖರ ಮಾಹಿತಿ ಸದ್ಯಕ್ಕೆ ಲಭ್ಯವಿಲ್ಲ. ದಯವಿಟ್ಟು ವಿಶ್ವವಿದ್ಯಾಲಯವನ್ನು ಆಯ್ಕೆಮಾಡಿ ಪ್ರವೇಶ, ಶುಲ್ಕ, ಕೋರ್ಸ್ ಅಥವಾ ಹಾಸ್ಟೆಲ್ ಬಗ್ಗೆ ಕೇಳಿ.`,
  },
  'ta-IN': {
    greetingUni: (u) => `வணக்கம்! நான் பட்டி (Buddy), **${u.name}** (${u.location}) பல்கலைக்கழகத்திற்கான உங்கள் ஆலோசகர். சேர்க்கை, பாடநெறிகள், கட்டணம், உதவித்தொகை, விடுதி, வேலைவாய்ப்பு அல்லது வளாக வழிகாட்டல் பற்றி கேளுங்கள்!`,
    greetingGeneral: () => `வணக்கம்! நான் பட்டி (Buddy), உங்கள் பல்கலைக்கழக ஆலோசகர். மேலே உள்ள பட்டியலில் ஒரு பல்கலைக்கழகத்தைத் தேர்ந்தெடுக்கவும் அல்லது சேர்க்கை, பாடநெறிகள், கட்டணம் பற்றி கேளுங்கள்.`,
    switchUni: (other, active) => `நீங்கள் **${other.name}** பற்றி கேட்டீர்கள், ஆனால் தற்போது நான் **${active.name}** தகவல்களில் உள்ளேன். துல்லியமான தகவலுக்கு மேலே உள்ள பல்கலைக்கழகத் தேர்வில் **${other.name}** என்பதைத் தேர்ந்தெடுக்கவும்.`,
    pickUni: (target) => target
      ? `**${target.name}** குறித்த துல்லியமான விவரங்களைப் பெற மேலே உள்ள பட்டியலில் **${target.name}** ஐத் தேர்ந்தெடுக்கவும்.`
      : `தயவுசெய்து மேலே உள்ள பட்டியலில் ஒரு பல்கலைக்கழகத்தைத் தேர்ந்தெடுக்கவும் (எ.கா. **REVA University**, **IIT Madras**, **NIT Trichy**, **VIT Vellore**).`,
    deadline: (u) => `**விண்ணப்பக் கடைசி தேதிகள் (${u.name}):** நடப்பு ஆண்டிற்கான துல்லியமான விண்ணப்பத் தேதிகள் எங்கள் தரவுத்தளத்தில் இல்லை. அதிகாரப்பூர்வ தேதிகளுக்கு [${u.website}](${u.website}) இணையதளத்தைப் பார்க்கவும்.`,
    admissions: (u, f) => `**${u.name} — சேர்க்கை மற்றும் நுழைவுத் தேர்வுகள்:**\n• முக்கிய தேர்வுகள்: **${f.exams}**\n• இடம்: ${u.location}, ${u.state} (${u.type})\n• விண்ணப்ப விவரங்களுக்கு [${u.website}](${u.website}) பார்க்கவும்.`,
    eligibility: (u) => `**${u.name} — தகுதி வரம்புகள்:**\n• 10+2 வகுப்பில் தொடர்புடைய பாடங்களில் குறைந்தபட்ச மதிப்பெண்கள் மற்றும் ${u.short_name} நுழைவுத் தேர்வு / மெரிட் மதிப்பெண் அவசியம்.\n• முழு விவரங்களுக்கு [${u.website}](${u.website}) பார்க்கவும்.`,
    courses: (u, f) => `**${u.name} — வழங்கப்படும் பாடநெறிகள்:**\n${f.coursesList.map((c) => `• ${c}`).join('\n')}`,
    fees: (u, f) => `**${u.name} — கட்டண விவரம் (குறிப்புத் தகவல்):**\n• தோராய ஆண்டு கட்டணம்: ${f.feeRanges || 'பாடநெறியைப் பொறுத்து மாறுபடும்'}\n• நடப்பு ஆண்டு கட்டணத்திற்கு [${u.website}](${u.website}) ஐப் பார்க்கவும்.`,
    scholarships: (u) => `**${u.name} — உதவித்தொகை மற்றும் நிதியுதவி:**\n• மெரிட் உதவித்தொகை, நுழைவுத் தேர்வு தரவரிசை சலுகைகள், நிதி உதவி மற்றும் விளையாட்டு உதவித்தொகைகள் உள்ளன (${u.accreditation}).\n• முழு விவரம் [${u.website}](${u.website}) இல் உள்ளது.`,
    hostels: (u) => `**${u.name} — விடுதி மற்றும் உணவு வசதிகள்:**\n• மாணவர் மற்றும் மாணவிகளுக்கான தனி விடுதி கட்டிடங்கள், உணவு கூடம், Wi-Fi மற்றும் 24/7 பாதுகாப்பு வசதிகள் உள்ளன.\n• அறை விவரங்களுக்கு [${u.website}](${u.website}) பார்க்கவும்.`,
    placements: (u, f) => `**${u.name} — வேலைவாய்ப்பு (Placements):**\n• ஊதிய விவரம்: ${f.packages || 'முன்னணி நிறுவனங்களின் வளாகத் தேர்வு'}\n${f.recruiters ? `• முக்கிய நிறுவனங்கள்: ${f.recruiters}\n` : ''}• வேலைவாய்ப்புப் பிரிவு மூலம் பயிற்சி மற்றும் இன்டர்ன்ஷிப் வழங்கப்படுகிறது.`,
    facilities: (u) => `**${u.name} — வளாக வசதிகள்:**\n• டிஜிட்டல் நூலகம், நவீன ஆய்வகங்கள், ஸ்மார்ட் வகுப்பறைகள், விளையாட்டு மைதானங்கள், கலையரங்கம் மற்றும் உணவகம் ஆகியவை உள்ளன.`,
    faculty: (u) => `**${u.name} — பேராசிரியர்கள் & கல்வி:**\n• ${u.accreditation} அங்கீகாரம் பெற்ற இக்கல்வி நிறுவனத்தில் அனுபவம் வாய்ந்த பேராசிரியர்கள் உள்ளனர். துறை வாரியான விவரங்களுக்கு [${u.website}](${u.website}) பார்க்கவும்.`,
    transport: (u) => `**${u.name} — போக்குவரத்து வசதி:**\n• முகவரி: ${u.location}, ${u.state}. நகரின் முக்கிய பகுதிகளிலிருந்து பேருந்து மற்றும் போக்குவரத்து வசதிகள் உள்ளன. வழித்தட விவரங்களுக்கு [${u.website}](${u.website}) பார்க்கவும்.`,
    contact: (u) => `**${u.name} — தொடர்பு விவரங்கள்:**\n• முகவரி: ${u.contactInfo.address || u.location}\n• மின்னஞ்சல்: ${u.contactInfo.email || 'இணையதளம் பார்க்கவும்'}\n• தொலைபேசி: ${u.contactInfo.phone || 'இணையதளம் பார்க்கவும்'}\n• இணையதளம்: [${u.website}](${u.website})`,
    mapFound: (u, b) => `**${u.short_name} வளாக வரைபடம் — ${b.name}:**\n• வகை: ${b.category}${b.floorInfo ? ` (${b.floorInfo})` : ''}\n• வளாக வரைபடப் பக்கத்தில் இதன் இடம் மற்றும் நடைபாதை வழியைப் பார்க்கலாம்.`,
    compareHead: 'பல்கலைக்கழகங்களின் ஒப்பீடு:',
    compareRow: (u, f) => `• **${u.name}** (${u.location}, ${u.state}) — பாடநெறி: ${u.courses?.[0] || 'UG/PG'} | கட்டணம்: ${f.feeRanges || 'இணையதளம் பார்க்கவும்'}`,
    overview: (u, f) => `**${u.name} — சுருக்கமான விவரம்:**\n• இடம்: ${u.location}, ${u.state} | நிறுவப்பட்டது: ${u.established}\n• அங்கீகாரம்: ${u.accreditation}\n• நுழைவுத் தேர்வுகள்: ${f.exams}\n• முக்கிய பாடநெறிகள்: ${f.coursesList.slice(0, 3).join(', ')}`,
    generalAdvice: () => `பல்கலைக்கழக சேர்க்கைக்கான முக்கிய குறிப்புகள்:\n• **நுழைவுத் தேர்வுகள்:** JEE Main, TNEA/KCET அல்லது பல்கலைக்கழகத் தேர்வுகள் (VITEEE, SRMJEEE, REVA CET, BITSAT) மூலம் சேர்க்கை பெறலாம்.\n• **ஆவணங்கள்:** 10, 12-ம் வகுப்பு மதிப்பெண் சான்றிதழ்கள், TC மற்றும் அடையாள அட்டை தயாராக வைத்திருக்கவும்.`,
    unavailable: (u) => `நீங்கள் கேட்ட இந்தக் குறிப்பிட்ட தகவல் **${u.name}** சரிபார்க்கப்பட்ட தரவுத்தளத்தில் தற்போது இல்லை. சரியான தகவலுக்கு [${u.website}](${u.website}) இணையதளத்தைப் பார்க்கவும் அல்லது ஆலோசனைப் படிவத்தைச் சமர்ப்பிக்கவும்.`,
    unavailableGeneral: () => `இந்தக் கேள்விக்கான துல்லியமான தகவல் தற்போது இல்லை. ஒரு பல்கலைக்கழகத்தைத் தேர்ந்தெடுத்து சேர்க்கை, கட்டணம், பாடநெறி அல்லது விடுதி பற்றி கேளுங்கள்.`,
  },
  'ml-IN': {
    greetingUni: (u) => `നമസ്കാരം! ഞാൻ ബഡ്ഡി (Buddy), **${u.name}** (${u.location}) യ്ക്കുള്ള നിങ്ങളുടെ കൗൺസിലർ ആണ്. അഡ്മിഷൻ, കോഴ്സുകൾ, ഫീസ്, സ്കോളർഷിപ്പ്, ഹോസ്റ്റൽ, പ്ലേസ്മെന്റ് അല്ലെങ്കിൽ ക്യാമ്പസ് വിവരങ്ങൾ ചോദിക്കൂ!`,
    greetingGeneral: () => `നമസ്കാരം! ഞാൻ ബഡ്ഡി (Buddy), നിങ്ങളുടെ യൂണിവേഴ്സിറ്റി കൗൺസിലർ. മുകളിൽ നിന്ന് ഒരു യൂണിവേഴ്സിറ്റി തിരഞ്ഞെടുക്കുക അല്ലെങ്കിൽ അഡ്മിഷൻ, കോഴ്സുകൾ, ഫീസ് എന്നിവയെക്കുറിച്ച് ചോദിക്കുക.`,
    switchUni: (other, active) => `നിങ്ങൾ **${other.name}** നെക്കുറിച്ച് ചോദിച്ചു, എന്നാൽ ഇപ്പോൾ ഞാൻ **${active.name}** വിവരങ്ങളിലാണ്. കൃത്യമായ വിവരങ്ങൾക്കായി മുകളിലെ പട്ടികയിൽ **${other.name}** തിരഞ്ഞെടുക്കുക.`,
    pickUni: (target) => target
      ? `**${target.name}** നെക്കുറിച്ചുള്ള കൃത്യമായ വിവരങ്ങൾക്ക് മുകളിൽ നിന്ന് **${target.name}** തിരഞ്ഞെടുക്കുക.`
      : `ദയവായി മുകളിൽ നിന്ന് ഒരു യൂണിവേഴ്സിറ്റി തിരഞ്ഞെടുക്കുക (ഉദാഹരണത്തിന് **REVA University**, **Amrita Vishwa Vidyapeetham**, **IIT Madras**, **NITK Surathkal**).`,
    deadline: (u) => `**അപേക്ഷാ അവസാന തീയതികൾ (${u.name}):** ഈ വർഷത്തെ കൃത്യമായ അപേക്ഷാ തീയതികൾ ഞങ്ങളുടെ ഡാറ്റാബേസിൽ ലഭ്യമല്ല. പുതുക്കിയ തീയതികൾക്കായി [${u.website}](${u.website}) സന്ദർശിക്കുക.`,
    admissions: (u, f) => `**${u.name} — അഡ്മിഷൻ & പ്രവേശന പരീക്ഷകൾ:**\n• പ്രധാന പരീക്ഷകൾ: **${f.exams}**\n• സ്ഥലം: ${u.location}, ${u.state} (${u.type})\n• കൂടുതൽ വിവരങ്ങൾക്ക് [${u.website}](${u.website}) സന്ദർശിക്കുക.`,
    eligibility: (u) => `**${u.name} — യോഗ്യതാ മാനദണ്ഡങ്ങൾ:**\n• 10+2 (പ്ലസ് ടു) പരീക്ഷയിൽ ബന്ധപ്പെട്ട വിഷയങ്ങളിൽ നിശ്ചിത മാർക്കും ${u.short_name} പ്രവേശന പരീക്ഷ / മെറിറ്റ് സ്കോറും ആവശ്യമാണ്.\n• വിശദാംശങ്ങൾക്ക് [${u.website}](${u.website}) നോക്കുക.`,
    courses: (u, f) => `**${u.name} ലെ പ്രധാന കോഴ്സുകൾ:**\n${f.coursesList.map((c) => `• ${c}`).join('\n')}`,
    fees: (u, f) => `**${u.name} — ഫീസ് വിവരങ്ങൾ (സൂചനാ വിവരം):**\n• ഏകദേശ വാർഷിക ഫീസ്: ${f.feeRanges || 'കോഴ്സ് അനുസരിച്ച് മാറുന്നു'}\n• കൃത്യമായ ഫീസ് വിവരങ്ങൾക്ക് [${u.website}](${u.website}) സന്ദർശിക്കുക.`,
    scholarships: (u) => `**${u.name} — സ്കോളർഷിപ്പുകളും സാമ്പത്തിക സഹായവും:**\n• മെറിറ്റ് സ്കോളർഷിപ്പുകൾ, എൻട്രൻസ് റാങ്ക് ഇളവുകൾ, സാമ്പത്തിക സഹായം, സ്പോർട്സ് സ്കോളർഷിപ്പുകൾ എന്നിവ ലഭ്യമാണ് (${u.accreditation}).\n• കൂടുതൽ വിവരങ്ങൾ [${u.website}](${u.website}) ൽ ലഭിക്കും.`,
    hostels: (u) => `**${u.name} — ഹോസ്റ്റലും ഭക്ഷണ സൗകര്യങ്ങളും:**\n• ആൺകുട്ടികൾക്കും പെൺകുട്ടികൾക്കും പ്രത്യേകം ഹോസ്റ്റൽ ബ്ലോക്കുകൾ, മെസ്, Wi-Fi, 24/7 സുരക്ഷ എന്നിവയുണ്ട്.\n• മുറികളുടെയും ഫീസിന്റെയും വിവരങ്ങൾക്ക് [${u.website}](${u.website}) നോക്കുക.`,
    placements: (u, f) => `**${u.name} — പ്ലേസ്മെന്റും കരിയറും:**\n• പാക്കേജ് സൂചന: ${f.packages || 'പ്രമുഖ കമ്പനികളുടെ ക്യാമ്പസ് റിക്രൂട്ട്മെന്റ്'}\n${f.recruiters ? `• പ്രധാന കമ്പനികൾ: ${f.recruiters}\n` : ''}• പ്ലേസ്മെന്റ് സെൽ വഴി പരിശീലനവും ഇന്റേൺഷിപ്പും ലഭ്യമാണ്.`,
    facilities: (u) => `**${u.name} — ക്യാമ്പസ് സൗകര്യങ്ങൾ:**\n• ഡിജിറ്റൽ ലൈബ്രറി, ആധുനിക ലബോറട്ടറികൾ, സ്മാർട്ട് ക്ലാസ്റൂമുകൾ, സ്പോർട്സ് ഗ്രൗണ്ടുകൾ, ഓഡിറ്റോറിയം, കഫറ്റീരിയ എന്നിവ ലഭ്യമാണ്.`,
    faculty: (u) => `**${u.name} — അധ്യാപകരും അക്കാദമിക് നിലവാരവും:**\n• ${u.accreditation} അംഗീകാരമുള്ള ഈ സ്ഥാപനത്തിൽ പരിചയസമ്പന്നരായ പ്രൊഫസർമാരും ഗവേഷണ മാർഗ്ഗനിർദ്ദേശകരുമുണ്ട്. വകുപ്പുതല വിവരങ്ങൾ [${u.website}](${u.website}) ൽ കാണാം.`,
    transport: (u) => `**${u.name} — യാത്രാ സൗകര്യങ്ങൾ:**\n• വിലാസം: ${u.location}, ${u.state}. പ്രധാന നഗര ഭാഗങ്ങളിൽ നിന്ന് ബസ്, പൊതുഗതാഗത സൗകര്യങ്ങൾ ലഭ്യമാണ്. ബസ് റൂട്ടുകൾക്കായി [${u.website}](${u.website}) സന്ദർശിക്കുക.`,
    contact: (u) => `**${u.name} — ബന്ധപ്പെടാനുള്ള വിവരങ്ങൾ:**\n• വിലാസം: ${u.contactInfo.address || u.location}\n• ഇമെയിൽ: ${u.contactInfo.email || 'വെബ്സൈറ്റ് നോക്കുക'}\n• ഫോൺ: ${u.contactInfo.phone || 'വെബ്സൈറ്റ് നോക്കുക'}\n• വെബ്സൈറ്റ്: [${u.website}](${u.website})`,
    mapFound: (u, b) => `**${u.short_name} ക്യാമ്പസ് മാപ്പ് — ${b.name}:**\n• വിഭാഗം: ${b.category}${b.floorInfo ? ` (${b.floorInfo})` : ''}\n• ഇന്ററാക്ടീവ് ക്യാമ്പസ് മാപ്പ് പേജിൽ ഇതിന്റെ സ്ഥാനം കാണാവുന്നതാണ്.`,
    compareHead: 'സർവകലാശാലകളുടെ താരതമ്യം:',
    compareRow: (u, f) => `• **${u.name}** (${u.location}, ${u.state}) — കോഴ്സ്: ${u.courses?.[0] || 'UG/PG'} | ഫീസ്: ${f.feeRanges || 'വെബ്സൈറ്റ് നോക്കുക'}`,
    overview: (u, f) => `**${u.name} — പ്രധാന വിവരങ്ങൾ:**\n• സ്ഥലം: ${u.location}, ${u.state} | സ്ഥാപനം: ${u.established}\n• അംഗീകാരം: ${u.accreditation}\n• പ്രവേശന പരീക്ഷകൾ: ${f.exams}\n• പ്രധാന കോഴ്സുകൾ: ${f.coursesList.slice(0, 3).join(', ')}`,
    generalAdvice: () => `പ്രവേശനത്തിനുള്ള പ്രധാന നിർദ്ദേശങ്ങൾ:\n• **പ്രവേശന പരീക്ഷകൾ:** JEE Main, സംസ്ഥാന CET, അല്ലെങ്കിൽ യൂണിവേഴ്സിറ്റി പരീക്ഷകൾ (REVA CET, VITEEE, AEEE, BITSAT) വഴി പ്രവേശനം നേടാം.\n• **രേഖകൾ:** 10, 12 മാർക്ക് ലിസ്റ്റുകൾ, TC, തിരിച്ചറിയൽ രേഖ എന്നിവ കരുതുക.`,
    unavailable: (u) => `നിങ്ങൾ ചോദിച്ച ഈ പ്രത്യേക വിവരം **${u.name}** യുടെ സ്ഥിരീകരിച്ച ഡാറ്റാബേസിൽ ഇപ്പോൾ ലഭ്യമല്ല. കൃത്യമായ വിവരങ്ങൾക്ക് [${u.website}](${u.website}) സന്ദർശിക്കുക അല്ലെങ്കിൽ കൗൺസിലിംഗ് എൻക്വയറി ഫോം സമർപ്പിക്കുക.`,
    unavailableGeneral: () => `ഈ വിഷയത്തിൽ കൃത്യമായ വിവരം ഇപ്പോൾ ലഭ്യമല്ല. ദയവായി ഒരു യൂണിവേഴ്സിറ്റി തിരഞ്ഞെടുത്ത് അഡ്മിഷൻ, ഫീസ്, കോഴ്സ് അല്ലെങ്കിൽ ഹോസ്റ്റൽ വിവരങ്ങൾ ചോദിക്കുക.`,
  },
};

const FAQ_STOP_WORDS = new Set([
  'what', 'which', 'where', 'when', 'does', 'have', 'offer', 'provide', 'give',
  'tell', 'about', 'with', 'from', 'that', 'this', 'there', 'their', 'they',
  'university', 'college', 'institute', 'school', 'campus', 'india',
]);

function findBestMatchingFaq(lower, university, faqs) {
  if (!faqs || faqs.length === 0) return { bestFaq: null, bestScore: 0 };
  const uniNameTokens = new Set(
    `${university.name} ${university.short_name}`.toLowerCase().split(/\W+/).filter(Boolean)
  );
  const tokens = lower
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length > 3 && !FAQ_STOP_WORDS.has(w) && !uniNameTokens.has(w));

  if (tokens.length === 0) return { bestFaq: null, bestScore: 0 };

  let bestFaq = null;
  let bestScore = 0;
  for (const f of faqs) {
    const hay = `${f.category} ${f.question} ${f.answer}`.toLowerCase();
    const sc = tokens.reduce((acc, t) => acc + (hay.includes(t) ? 1 : 0), 0);
    if (sc > bestScore) {
      bestScore = sc;
      bestFaq = f;
    }
  }
  return { bestFaq, bestScore };
}

export function generateIntelligentLocalReply({
  message,
  university,
  faqs,
  allUniversities,
  history = [],
  campusBuildings = [],
  mentionedList = [],
  comparedUniversities = [],
  matchedBuilding = null,
  languageCode = 'en-IN',
}) {
  const lang = LABELS[languageCode] || LABELS['en-IN'];
  const lower = message.toLowerCase().trim();
  const isPureGreeting =
    /^(hi|hello|hey|good morning|good afternoon|good evening|namaste|namaskaram|vanakkam|namaskara)\b/i.test(lower) &&
    lower.length < 36 &&
    detectIntents(message, []).length === 0;

  // Never repeat the generic greeting if there is already conversation history unless user strictly said "hi"
  if (isPureGreeting) {
    return university ? lang.greetingUni(university) : lang.greetingGeneral();
  }

  const intents = detectIntents(message, history);

  // Comparison
  if (intents.includes('compare') && comparedUniversities.length >= 2) {
    const rows = comparedUniversities
      .map((u) => lang.compareRow(u, extractStructuredFacts(u)))
      .join('\n');
    return `${lang.compareHead}\n\n${rows}`;
  }

  // Strict university isolation when another single university is asked
  if (university && mentionedList.length === 1 && mentionedList[0].slug !== university.slug) {
    return lang.switchUni(mentionedList[0], university);
  }

  // General higher-ed questions when no university is selected
  if (!university) {
    if (mentionedList.length >= 1) {
      return lang.pickUni(mentionedList[0]);
    }
    if (/(jee|kcet|comedk|document|branch|choose|admission|counselling|counseling|entrance|loan|naac)/i.test(lower)) {
      return lang.generalAdvice();
    }
    return lang.pickUni(null);
  }

  const facts = extractStructuredFacts(university);

  // Campus map / building directions
  if ((intents.includes('map') || matchedBuilding) && matchedBuilding) {
    let distStr = '';
    if (languageCode === 'en-IN') {
      const gate = campusBuildings.find((b) => b.category === 'Entrance / Exit');
      if (gate) {
        const dist = Math.round(haversineMeters(gate.lat, gate.lng, matchedBuilding.lat, matchedBuilding.lng));
        const mins = Math.max(1, Math.round(dist / 78));
        distStr = `Roughly ${dist}m (~${mins} min walk) from ${gate.name}.`;
      }
    }
    return lang.mapFound(university, matchedBuilding, distStr);
  }

  const parts = [];
  if (intents.includes('deadline')) parts.push(lang.deadline(university));
  if (intents.includes('admissions')) parts.push(lang.admissions(university, facts));
  if (intents.includes('eligibility')) parts.push(lang.eligibility(university));
  if (intents.includes('courses')) parts.push(lang.courses(university, facts));
  if (intents.includes('fees')) parts.push(lang.fees(university, facts));
  if (intents.includes('scholarships')) parts.push(lang.scholarships(university));
  if (intents.includes('hostels')) parts.push(lang.hostels(university));
  if (intents.includes('placements')) parts.push(lang.placements(university, facts));
  if (intents.includes('facilities')) parts.push(lang.facilities(university));
  if (intents.includes('faculty')) parts.push(lang.faculty(university));
  if (intents.includes('transport')) parts.push(lang.transport(university));
  if (intents.includes('contact')) parts.push(lang.contact(university));
  if (intents.includes('overview') && parts.length === 0) parts.push(lang.overview(university, facts));

  if (parts.length > 0) {
    // Only append English FAQ snippet when English is selected so non-English languages stay pure
    if (languageCode === 'en-IN') {
      const { bestFaq, bestScore } = findBestMatchingFaq(lower, university, faqs);
      if (bestFaq && bestScore >= 2) {
        parts.push(`**Related FAQ (${bestFaq.category}):** *${bestFaq.question}*\n${bestFaq.answer}`);
      }
    }
    return parts.join('\n\n');
  }

  // English FAQ direct match
  if (languageCode === 'en-IN') {
    const { bestFaq, bestScore } = findBestMatchingFaq(lower, university, faqs);
    if (bestFaq && bestScore >= 2) {
      return `**${university.name} — ${bestFaq.category}:**\n*${bestFaq.question}*\n\n${bestFaq.answer}`;
    }
  }

  return lang.unavailable(university, message);
}

const FOLLOWUPS_BY_LANG = {
  'en-IN': {
    admissions: (u) => [`Eligibility criteria for ${u}`, `Tuition fees & scholarships at ${u}`, `Application documents needed`],
    fees: (u) => [`Scholarships & fee waivers at ${u}`, `Hostel fees & facilities at ${u}`, `Placement packages at ${u}`],
    hostels: (u) => [`Campus cafeteria & sports at ${u}`, `Bus & transport services at ${u}`, `Tuition fees at ${u}`],
    placements: (u) => [`Top courses at ${u}`, `Tuition fees & ROI at ${u}`, `Compare ${u} with VIT Vellore`],
    default: (u) => [`Admissions & entrance exams at ${u}`, `Fees & scholarships at ${u}`, `Hostels, campus & placements at ${u}`],
    general: () => ['Admissions at REVA University', 'Compare REVA University and Christ University', 'Scholarships at IIT Bombay'],
  },
  'te-IN': {
    admissions: (u) => [`${u} లో అర్హత నియమాలు ఏమిటి?`, `${u} ఫీజులు & స్కాలర్‌షిప్‌లు చెప్పండి`, `${u} లో ఏ కోర్సులు ఉన్నాయి?`],
    fees: (u) => [`${u} స్కాలర్‌షిప్ వివరాలు చెప్పండి`, `${u} హాస్టల్ సౌకర్యాలు ఎలా ఉంటాయి?`, `${u} ప్లేస్‌మెంట్స్ వివరాలు చెప్పండి`],
    hostels: (u) => [`${u} క్యాంపస్ సౌకర్యాలు & లైబ్రరీ`, `${u} రవాణా సౌకర్యాలు`, `${u} ఫీజులు ఎంత ఉంటాయి?`],
    placements: (u) => [`${u} లో ప్రధాన కోర్సులు`, `${u} ఫీజులు & స్కాలర్‌షిప్‌లు`, `${u} క్యాంపస్ హాస్టల్స్`],
    default: (u) => [`${u} అడ్మిషన్ విధానం చెప్పండి`, `${u} ఫీజులు & స్కాలర్‌షిప్‌లు`, `${u} హాస్టల్ & ప్లేస్‌మెంట్స్`],
    general: () => ['REVA University అడ్మిషన్ వివరాలు', 'IIT Bombay స్కాలర్‌షిప్‌లు', 'REVA University మరియు Christ University పోలిక'],
  },
  'hi-IN': {
    admissions: (u) => [`${u} के लिए पात्रता क्या है?`, `${u} की फीस और छात्रवृत्ति बताएं`, `${u} में कौन से कोर्स उपलब्ध हैं?`],
    fees: (u) => [`${u} में छात्रवृत्ति के विकल्प`, `${u} के हॉस्टल और सुविधाएं`, `${u} के प्लेसमेंट पैकेज`],
    hostels: (u) => [`${u} की लाइब्रेरी और कैंपस सुविधाएं`, `${u} बस और परिवहन सेवा`, `${u} की ट्यूशन फीस`],
    placements: (u) => [`${u} के प्रमुख कोर्स`, `${u} की फीस और छात्रवृत्ति`, `${u} के हॉस्टल विवरण`],
    default: (u) => [`${u} में एडमिशन कैसे लें?`, `${u} की फीस और छात्रवृत्ति`, `${u} के हॉस्टल और प्लेसमेंट`],
    general: () => ['REVA University एडमिशन प्रक्रिया', 'IIT Bombay छात्रवृत्ति विवरण', 'REVA University और Christ University की तुलना'],
  },
  'kn-IN': {
    admissions: (u) => [`${u} ಅರ್ಹತಾ ಮಾನದಂಡಗಳು ಏನು?`, `${u} ಶುಲ್ಕ ಮತ್ತು ವಿದ್ಯಾರ್ಥಿವೇತನ ತಿಳಿಸಿ`, `${u} ನಲ್ಲಿ ಯಾವ ಕೋರ್ಸ್‌ಗಳಿವೆ?`],
    fees: (u) => [`${u} ವಿದ್ಯಾರ್ಥಿವೇತನ ವಿವರಗಳು`, `${u} ಹಾಸ್ಟೆಲ್ ಸೌಲಭ್ಯಗಳು ಹೇಗಿವೆ?`, `${u} ಪ್ಲೇಸ್‌ಮೆಂಟ್ ಮಾಹಿತಿ`],
    hostels: (u) => [`${u} ಗ್ರಂಥಾಲಯ ಮತ್ತು ಕ್ಯಾಂಪಸ್ ಸೌಲಭ್ಯಗಳು`, `${u} ಸಾರಿಗೆ ವ್ಯವಸ್ಥೆ`, `${u} ಶುಲ್ಕ ವಿವರಗಳು`],
    placements: (u) => [`${u} ಪ್ರಮುಖ ಕೋರ್ಸ್‌ಗಳು`, `${u} ಶುಲ್ಕ ಮತ್ತು ವಿದ್ಯಾರ್ಥಿವೇತನ`, `${u} ಹಾಸ್ಟೆಲ್ ವಿವರ`],
    default: (u) => [`${u} ಪ್ರವೇಶ ಪ್ರಕ್ರಿಯೆ ತಿಳಿಸಿ`, `${u} ಶುಲ್ಕ ಮತ್ತು ವಿದ್ಯಾರ್ಥಿವೇತನ`, `${u} ಹಾಸ್ಟೆಲ್ ಮತ್ತು ಪ್ಲೇಸ್‌ಮೆಂಟ್`],
    general: () => ['REVA University ಪ್ರವೇಶ ವಿವರಗಳು', 'RV University ಶುಲ್ಕ ಮತ್ತು ಕೋರ್ಸ್‌ಗಳು', 'REVA University ಮತ್ತು Christ University ಹೋಲಿಕೆ'],
  },
  'ta-IN': {
    admissions: (u) => [`${u} தகுதி வரம்புகள் என்ன?`, `${u} கட்டணம் மற்றும் உதவித்தொகை விவரம்`, `${u} வழங்கும் பாடநெறிகள் எவை?`],
    fees: (u) => [`${u} உதவித்தொகை தகவல்கள்`, `${u} விடுதி வசதிகள் எப்படி உள்ளன?`, `${u} வேலைவாய்ப்பு விவரங்கள்`],
    hostels: (u) => [`${u} நூலகம் & வளாக வசதிகள்`, `${u} போக்குவரத்து வசதி`, `${u} கல்வி கட்டணம்`],
    placements: (u) => [`${u} முக்கிய பாடநெறிகள்`, `${u} கட்டணம் & உதவித்தொகை`, `${u} விடுதி விவரம்`],
    default: (u) => [`${u} சேர்க்கை செயல்முறை`, `${u} கட்டணம் & உதவித்தொகை`, `${u} விடுதி & வேலைவாய்ப்பு`],
    general: () => ['REVA University சேர்க்கை விவரம்', 'IIT Madras உதவித்தொகைகள்', 'NIT Trichy மற்றும் VIT Vellore ஒப்பீடு'],
  },
  'ml-IN': {
    admissions: (u) => [`${u} യോഗ്യതാ മാനദണ്ഡങ്ങൾ എന്താണ്?`, `${u} ഫീസും സ്കോളർഷിപ്പും പറയൂ`, `${u} ലെ പ്രധാന കോഴ്സുകൾ എന്തൊക്കെ?`],
    fees: (u) => [`${u} സ്കോളർഷിപ്പ് വിവരങ്ങൾ`, `${u} ഹോസ്റ്റൽ സൗകര്യങ്ങൾ എങ്ങനെയാണ്?`, `${u} പ്ലേസ്മെന്റ് വിവരങ്ങൾ`],
    hostels: (u) => [`${u} ലൈബ്രറിയും ക്യാമ്പസ് സൗകര്യങ്ങളും`, `${u} യാത്രാ സൗകര്യങ്ങൾ`, `${u} ട്യൂഷൻ ഫീസ്`],
    placements: (u) => [`${u} പ്രധാന കോഴ്സുകൾ`, `${u} ഫീസും സ്കോളർഷിപ്പും`, `${u} ഹോസ്റ്റൽ വിവരങ്ങൾ`],
    default: (u) => [`${u} അഡ്മിഷൻ പ്രക്രിയ`, `${u} ഫീസും സ്കോളർഷിപ്പും`, `${u} ഹോസ്റ്റലും പ്ലേസ്മെന്റും`],
    general: () => ['REVA University അഡ്മിഷൻ വിവരങ്ങൾ', 'Amrita Vishwa Vidyapeetham കോഴ്സുകൾ', 'REVA University ഉം Christ University ഉം താരതമ്യം'],
  },
};

export function buildFollowUpSuggestions({ languageCode = 'en-IN', university, message = '', history = [] }) {
  const bank = FOLLOWUPS_BY_LANG[languageCode] || FOLLOWUPS_BY_LANG['en-IN'];
  if (!university) return bank.general();

  const uName = university.short_name || university.shortName || university.name;
  const intents = detectIntents(message, history);
  if (intents.includes('admissions') || intents.includes('eligibility')) return bank.admissions(uName);
  if (intents.includes('fees') || intents.includes('scholarships')) return bank.fees(uName);
  if (intents.includes('hostels') || intents.includes('facilities')) return bank.hostels(uName);
  if (intents.includes('placements')) return bank.placements(uName);
  return bank.default(uName);
}
