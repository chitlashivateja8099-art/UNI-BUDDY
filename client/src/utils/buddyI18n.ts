import type { University } from '../types';

export interface BuddyUiStrings {
  greetingGeneral: string;
  greetingUni: (uni: University) => string;
  voiceCallGreeting: (uni: University | null) => string;
  universityLabel: string;
  languageLabel: string;
  startCall: string;
  endCall: string;
  muteMic: string;
  unmuteMic: string;
  micMutedBanner: string;
  listeningLabel: string;
  thinkingLabel: string;
  speakingLabel: string;
  connectingMic: string;
  inputPlaceholder: (uni: University | null) => string;
  defaultPrompts: (uni: University | null) => string[];
}

const STRINGS: Record<string, BuddyUiStrings> = {
  'en-IN': {
    greetingGeneral:
      "Hello! I'm Buddy, your personal university counsellor. Ask me anything about admissions, courses, fees, scholarships, hostels, placements, or campus life!",
    greetingUni: (u) =>
      `Hello! I'm Buddy, your dedicated counsellor for ${u.name} (${u.location}). Ask me about admissions, courses, fees, scholarships, hostels, placements, or campus directions!`,
    voiceCallGreeting: (u) =>
      u
        ? `Hello! I'm Buddy, your counsellor for ${u.name}. I'm listening—what would you like to ask?`
        : "Hello! I'm Buddy, your university counsellor. I'm listening—how can I help you today?",
    universityLabel: 'University',
    languageLabel: 'Language',
    startCall: 'Start Live Voice Call',
    endCall: 'End Call',
    muteMic: 'Mute Mic',
    unmuteMic: 'Unmute Mic',
    micMutedBanner: 'Microphone muted. Tap Unmute to continue speaking.',
    listeningLabel: 'Listening... Speak naturally',
    thinkingLabel: 'Buddy is thinking...',
    speakingLabel: 'Buddy is speaking...',
    connectingMic: 'Requesting microphone access...',
    inputPlaceholder: (u) =>
      u ? `Ask Buddy about ${u.shortName}...` : 'Ask Buddy about any university...',
    defaultPrompts: (u) =>
      u
        ? [
            `Admission process & eligibility at ${u.shortName}`,
            `Tuition fees & scholarships at ${u.shortName}`,
            `Where is the library at ${u.shortName}?`,
            `Hostels & placements at ${u.shortName}`,
          ]
        : [
            'Admissions at REVA University',
            'Compare REVA University and Christ University',
            'Scholarships at IIT Bombay',
          ],
  },
  'te-IN': {
    greetingGeneral:
      'నమస్కారం! నేను బడ్డీని (Buddy), మీ వ్యక్తిగత యూనివర్సిటీ కౌన్సిలర్‌ని. అడ్మిషన్లు, కోర్సులు, ఫీజులు, స్కాలర్‌షిప్‌లు, హాస్టల్ లేదా ప్లేస్‌మెంట్స్ గురించి ఏదైనా అడగండి!',
    greetingUni: (u) =>
      `నమస్కారం! నేను బడ్డీని (Buddy), ${u.name} (${u.location}) కోసం మీ కౌన్సిలర్‌ని. అడ్మిషన్లు, కోర్సులు, ఫీజులు, స్కాలర్‌షిప్‌లు, హాస్టల్ లేదా ప్లేస్‌మెంట్స్ గురించి అడగండి!`,
    voiceCallGreeting: (u) =>
      u
        ? `నమస్కారం! నేను బడ్డీని. ${u.name} గురించి మీరు ఏమి తెలుసుకోవాలనుకుంటున్నారు? నేను వింటున్నాను.`
        : 'నమస్కారం! నేను బడ్డీని, మీ యూనివర్సిటీ కౌన్సిలర్‌ని. దయచేసి మీ ప్రశ్న అడగండి, నేను వింటున్నాను.',
    universityLabel: 'యూనివర్సిటీ',
    languageLabel: 'భాష',
    startCall: 'లైవ్ వాయిస్ కాల్ ప్రారంభించండి',
    endCall: 'కాల్ ముగించు',
    muteMic: 'మైక్ మ్యూట్',
    unmuteMic: 'అన్‌మ్యూట్',
    micMutedBanner: 'మైక్రోఫోన్ మ్యూట్‌లో ఉంది. మాట్లాడటానికి అన్‌మ్యూట్ నొక్కండి.',
    listeningLabel: 'వింటున్నాను... స్పష్టంగా మాట్లాడండి',
    thinkingLabel: 'బడ్డీ ఆలోచిస్తున్నారు...',
    speakingLabel: 'బడ్డీ మాట్లాడుతున్నారు...',
    connectingMic: 'మైక్రోఫోన్ అనుమతి కోరుతున్నాము...',
    inputPlaceholder: (u) =>
      u ? `${u.shortName} గురించి తెలుగులో అడగండి...` : 'తెలుగులో మీ ప్రశ్న అడగండి...',
    defaultPrompts: (u) =>
      u
        ? [
            `${u.shortName} అడ్మిషన్ విధానం & అర్హత చెప్పండి`,
            `${u.shortName} ఫీజులు & స్కాలర్‌షిప్‌లు వివరించండి`,
            `${u.shortName} హాస్టల్ & క్యాంపస్ సౌకర్యాలు ఎలా ఉంటాయి?`,
            `${u.shortName} ప్లేస్‌మెంట్స్ వివరాలు చెప్పండి`,
          ]
        : [
            'REVA University అడ్మిషన్ వివరాలు చెప్పండి',
            'REVA University మరియు Christ University పోల్చండి',
            'IIT Bombay స్కాలర్‌షిప్‌లు వివరించండి',
          ],
  },
  'hi-IN': {
    greetingGeneral:
      'नमस्ते! मैं बडी (Buddy) हूँ, आपका व्यक्तिगत यूनिवर्सिटी काउंसलर। एडमिशन, कोर्स, फीस, स्कॉलरशिप, हॉस्टल या प्लेसमेंट के बारे में कुछ भी पूछें!',
    greetingUni: (u) =>
      `नमस्ते! मैं बडी (Buddy) हूँ, ${u.name} (${u.location}) के लिए आपका काउंसलर। एडमिशन, कोर्स, फीस, स्कॉलरशिप, हॉस्टल या प्लेसमेंट के बारे में पूछें!`,
    voiceCallGreeting: (u) =>
      u
        ? `नमस्ते! मैं बडी हूँ। ${u.name} के बारे में आप क्या जानना चाहते हैं? मैं सुन रहा हूँ।`
        : 'नमस्ते! मैं बडी हूँ, आपका यूनिवर्सिटी काउंसलर। कृपया अपना प्रश्न पूछें, मैं सुन रहा हूँ।',
    universityLabel: 'विश्वविद्यालय',
    languageLabel: 'भाषा',
    startCall: 'लाइव वॉइस कॉल शुरू करें',
    endCall: 'कॉल समाप्त करें',
    muteMic: 'माइक म्यूट',
    unmuteMic: 'अनम्यूट',
    micMutedBanner: 'माइक्रोफ़ोन म्यूट है। बोलने के लिए अनम्यूट दबाएँ।',
    listeningLabel: 'सुन रहा हूँ... सहजता से बोलें',
    thinkingLabel: 'बडी सोच रहे हैं...',
    speakingLabel: 'बडी बोल रहे हैं...',
    connectingMic: 'माइक्रोफ़ोन अनुमति का अनुरोध...',
    inputPlaceholder: (u) =>
      u ? `${u.shortName} के बारे में हिन्दी में पूछें...` : 'हिन्दी में अपना प्रश्न पूछें...',
    defaultPrompts: (u) =>
      u
        ? [
            `${u.shortName} में एडमिशन प्रक्रिया और पात्रता बताएं`,
            `${u.shortName} की फीस और छात्रवृत्ति जानकारी दें`,
            `${u.shortName} के हॉस्टल और कैंपस सुविधाएं कैसी हैं?`,
            `${u.shortName} के प्लेसमेंट विवरण बताएं`,
          ]
        : [
            'REVA University एडमिशन प्रक्रिया बताएं',
            'REVA University और Christ University की तुलना करें',
            'IIT Bombay की छात्रवृत्ति योजनाएं बताएं',
          ],
  },
  'kn-IN': {
    greetingGeneral:
      'ನಮಸ್ಕಾರ! ನಾನು ಬಡ್ಡಿ (Buddy), ನಿಮ್ಮ ವೈಯಕ್ತಿಕ ವಿಶ್ವವಿದ್ಯಾಲಯ ಸಲಹೆಗಾರ. ಪ್ರವೇಶಾತಿ, ಕೋರ್ಸ್‌ಗಳು, ಶುಲ್ಕ, ವಿದ್ಯಾರ್ಥಿವೇತನ, ಹಾಸ್ಟೆಲ್ ಅಥವಾ ಪ್ಲೇಸ್‌ಮೆಂಟ್ ಬಗ್ಗೆ ಕೇಳಿ!',
    greetingUni: (u) =>
      `ನಮಸ್ಕಾರ! ನಾನು ಬಡ್ಡಿ (Buddy), ${u.name} (${u.location}) ಗಾಗಿ ನಿಮ್ಮ ಸಲಹೆಗಾರ. ಪ್ರವೇಶ, ಕೋರ್ಸ್‌ಗಳು, ಶುಲ್ಕ, ವಿದ್ಯಾರ್ಥಿವೇತನ, ಹಾಸ್ಟೆಲ್ ಅಥವಾ ಪ್ಲೇಸ್‌ಮೆಂಟ್ ಬಗ್ಗೆ ಕೇಳಿ!`,
    voiceCallGreeting: (u) =>
      u
        ? `ನಮಸ್ಕಾರ! ನಾನು ಬಡ್ಡಿ. ${u.name} ಕುರಿತು ನೀವು ಏನು ತಿಳಿಯಲು ಬಯಸುತ್ತೀರಿ? ನಾನು ಕೇಳುತ್ತಿದ್ದೇನೆ.`
        : 'ನಮಸ್ಕಾರ! ನಾನು ಬಡ್ಡಿ, ನಿಮ್ಮ ವಿಶ್ವವಿದ್ಯಾಲಯ ಸಲಹೆಗಾರ. ದಯವಿಟ್ಟು ನಿಮ್ಮ ಪ್ರಶ್ನೆಯನ್ನು ಕೇಳಿ.',
    universityLabel: 'ವಿಶ್ವವಿದ್ಯಾಲಯ',
    languageLabel: 'ಭಾಷೆ',
    startCall: 'ಲೈವ್ ವಾಯ್ಸ್ ಕಾಲ್ ಪ್ರಾರಂಭಿಸಿ',
    endCall: 'ಕರೆ ಮುಗಿಸಿ',
    muteMic: 'ಮೈಕ್ ಮ್ಯೂಟ್',
    unmuteMic: 'ಅನ್‌ಮ್ಯೂಟ್',
    micMutedBanner: 'ಮೈಕ್ರೋಫೋನ್ ಮ್ಯೂಟ್ ಆಗಿದೆ. ಮಾತನಾಡಲು ಅನ್‌ಮ್ಯೂಟ್ ಒತ್ತಿರಿ.',
    listeningLabel: 'ಕೇಳುತ್ತಿದ್ದೇನೆ... ಸ್ಪಷ್ಟವಾಗಿ ಮಾತನಾಡಿ',
    thinkingLabel: 'ಬಡ್ಡಿ ಯೋಚಿಸುತ್ತಿದ್ದಾರೆ...',
    speakingLabel: 'ಬಡ್ಡಿ ಮಾತನಾಡುತ್ತಿದ್ದಾರೆ...',
    connectingMic: 'ಮೈಕ್ರೋಫೋನ್ ಅನುಮತಿ ಕೋರಲಾಗುತ್ತಿದೆ...',
    inputPlaceholder: (u) =>
      u ? `${u.shortName} ಬಗ್ಗೆ ಕನ್ನಡದಲ್ಲಿ ಕೇಳಿ...` : 'ಕನ್ನಡದಲ್ಲಿ ನಿಮ್ಮ ಪ್ರಶ್ನೆ ಕೇಳಿ...',
    defaultPrompts: (u) =>
      u
        ? [
            `${u.shortName} ಪ್ರವೇಶ ಪ್ರಕ್ರಿಯೆ ಮತ್ತು ಅರ್ಹತೆ ತಿಳಿಸಿ`,
            `${u.shortName} ಶುಲ್ಕ ಮತ್ತು ವಿದ್ಯಾರ್ಥಿವೇತನ ವಿವರ ನೀಡಿ`,
            `${u.shortName} ಹಾಸ್ಟೆಲ್ ಮತ್ತು ಕ್ಯಾಂಪಸ್ ಸೌಲಭ್ಯಗಳು ಹೇಗಿವೆ?`,
            `${u.shortName} ಪ್ಲೇಸ್‌ಮೆಂಟ್ ಮಾಹಿತಿ ತಿಳಿಸಿ`,
          ]
        : [
            'REVA University ಪ್ರವೇಶ ವಿವರಗಳು ತಿಳಿಸಿ',
            'REVA University ಮತ್ತು Christ University ಹೋಲಿಸಿ',
            'RV University ಕೋರ್ಸ್‌ಗಳು ಮತ್ತು ಶುಲ್ಕ ತಿಳಿಸಿ',
          ],
  },
  'ta-IN': {
    greetingGeneral:
      'வணக்கம்! நான் பட்டி (Buddy), உங்கள் பல்கலைக்கழக ஆலோசகர். சேர்க்கை, பாடநெறிகள், கட்டணம், உதவித்தொகை, விடுதி அல்லது வேலைவாய்ப்பு பற்றி எதுவும் கேளுங்கள்!',
    greetingUni: (u) =>
      `வணக்கம்! நான் பட்டி (Buddy), ${u.name} (${u.location}) பல்கலைக்கழகத்திற்கான உங்கள் ஆலோசகர். சேர்க்கை, பாடநெறிகள், கட்டணம், உதவித்தொகை, விடுதி அல்லது வேலைவாய்ப்பு பற்றி கேளுங்கள்!`,
    voiceCallGreeting: (u) =>
      u
        ? `வணக்கம்! நான் பட்டி. ${u.name} பற்றி நீங்கள் என்ன தெரிந்து கொள்ள விரும்புகிறீர்கள்? நான் கேட்கிறேன்.`
        : 'வணக்கம்! நான் பட்டி, உங்கள் பல்கலைக்கழக ஆலோசகர். உங்கள் கேள்வியைக் கேளுங்கள், நான் கேட்கிறேன்.',
    universityLabel: 'பல்கலைக்கழகம்',
    languageLabel: 'மொழி',
    startCall: 'நேரடி குரல் அழைப்பைத் தொடங்கு',
    endCall: 'அழைப்பை முடி',
    muteMic: 'மைக் மியூட்',
    unmuteMic: 'அன்மியூட்',
    micMutedBanner: 'மைக்ரோஃபோன் மியூட் செய்யப்பட்டுள்ளது. பேச அன்மியூட் அழுத்தவும்.',
    listeningLabel: 'கேட்கிறேன்... தெளிவாகப் பேசுங்கள்',
    thinkingLabel: 'பட்டி யோசிக்கிறார்...',
    speakingLabel: 'பட்டி பேசுகிறார்...',
    connectingMic: 'மைக்ரோஃபோன் அனுமதி கோருகிறது...',
    inputPlaceholder: (u) =>
      u ? `${u.shortName} பற்றி தமிழில் கேளுங்கள்...` : 'தமிழில் உங்கள் கேள்வியைக் கேளுங்கள்...',
    defaultPrompts: (u) =>
      u
        ? [
            `${u.shortName} சேர்க்கை செயல்முறை & தகுதி என்ன?`,
            `${u.shortName} கட்டணம் & உதவித்தொகை விவரம் கூறுங்கள்`,
            `${u.shortName} விடுதி & வளாக வசதிகள் எப்படி உள்ளன?`,
            `${u.shortName} வேலைவாய்ப்பு தகவல்கள் கூறுங்கள்`,
          ]
        : [
            'REVA University சேர்க்கை விவரம் கூறுங்கள்',
            'NIT Trichy மற்றும் VIT Vellore ஒப்பிடுங்கள்',
            'IIT Madras உதவித்தொகை விவரங்கள்',
          ],
  },
  'ml-IN': {
    greetingGeneral:
      'നമസ്കാരം! ഞാൻ ബഡ്ഡി (Buddy), നിങ്ങളുടെ യൂണിവേഴ്സിറ്റി കൗൺസിലർ ആണ്. അഡ്മിഷൻ, കോഴ്സുകൾ, ഫീസ്, സ്കോളർഷിപ്പ്, ഹോസ്റ്റൽ അല്ലെങ്കിൽ പ്ലേസ്മെന്റ് എന്നിവയെക്കുറിച്ച് ചോദിക്കൂ!',
    greetingUni: (u) =>
      `നമസ്കാരം! ഞാൻ ബഡ്ഡി (Buddy), ${u.name} (${u.location}) യ്ക്കുള്ള നിങ്ങളുടെ കൗൺസിലർ ആണ്. അഡ്മിഷൻ, കോഴ്സുകൾ, ഫീസ്, സ്കോളർഷിപ്പ്, ഹോസ്റ്റൽ അല്ലെങ്കിൽ പ്ലേസ്മെന്റ് ചോദിക്കൂ!`,
    voiceCallGreeting: (u) =>
      u
        ? `നമസ്കാരം! ഞാൻ ബഡ്ഡി. ${u.name} യെക്കുറിച്ച് നിങ്ങൾക്ക് എന്താണ് അറിയേണ്ടത്? ഞാൻ കേൾക്കുന്നു.`
        : 'നമസ്കാരം! ഞാൻ ബഡ്ഡി, നിങ്ങളുടെ യൂണിവേഴ്സിറ്റി കൗൺസിലർ. ദയവായി നിങ്ങളുടെ ചോദ്യം ചോദിക്കൂ.',
    universityLabel: 'യൂണിവേഴ്സിറ്റി',
    languageLabel: 'ഭാഷ',
    startCall: 'ലൈവ് വോയ്‌സ് കോൾ തുടങ്ങുക',
    endCall: 'കോൾ അവസാനിപ്പിക്കുക',
    muteMic: 'മൈക്ക് മ്യൂട്ട്',
    unmuteMic: 'അൺമ്യൂട്ട്',
    micMutedBanner: 'മൈക്രോഫോൺ മ്യൂട്ട് ആണ്. സംസാരിക്കാൻ അൺമ്യൂട്ട് അമർത്തുക.',
    listeningLabel: 'കേൾക്കുന്നു... വ്യക്തമായി സംസാരിക്കുക',
    thinkingLabel: 'ബഡ്ഡി ചിന്തിക്കുന്നു...',
    speakingLabel: 'ബഡ്ഡി സംസാരിക്കുന്നു...',
    connectingMic: 'മൈക്രോഫോൺ അനുമതി തേടുന്നു...',
    inputPlaceholder: (u) =>
      u ? `${u.shortName} യെക്കുറിച്ച് മലയാളത്തിൽ ചോദിക്കൂ...` : 'മലയാളത്തിൽ ചോദ്യം ചോദിക്കൂ...',
    defaultPrompts: (u) =>
      u
        ? [
            `${u.shortName} അഡ്മിഷൻ പ്രക്രിയയും യോഗ്യതയും പറയൂ`,
            `${u.shortName} ഫീസും സ്കോളർഷിപ്പും വിശദീകരിക്കൂ`,
            `${u.shortName} ഹോസ്റ്റലും ക്യാമ്പസ് സൗകര്യങ്ങളും എങ്ങനെയാണ്?`,
            `${u.shortName} പ്ലേസ്മെന്റ് വിവരങ്ങൾ പറയൂ`,
          ]
        : [
            'REVA University അഡ്മിഷൻ വിവരങ്ങൾ പറയൂ',
            'Amrita Vishwa Vidyapeetham കോഴ്സുകൾ',
            'REVA University ഉം Christ University ഉം താരതമ്യം ചെയ്യൂ',
          ],
  },
};

export function getBuddyUiStrings(languageCode: string): BuddyUiStrings {
  return STRINGS[languageCode] || STRINGS['en-IN'];
}
