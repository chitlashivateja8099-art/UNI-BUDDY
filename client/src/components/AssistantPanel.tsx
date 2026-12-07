import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  AlertCircle,
  Building2,
  ExternalLink,
  Globe,
  HelpCircle,
  MapPin,
  Mic,
  MicOff,
  Minimize2,
  PhoneCall,
  PhoneOff,
  RotateCcw,
  Send,
  Sparkles,
  Square,
  Trash2,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { useAssistant } from '../context/AssistantContext';
import { apiRequest } from '../services/api';
import { BuddyAvatar, type BuddyState } from './BuddyAvatar';

interface SpeechRecognitionEventLike {
  results: {
    [index: number]: {
      isFinal: boolean;
      [subIndex: number]: { transcript: string };
    };
    length: number;
  };
}

interface SpeechRecognitionLike {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  onresult: ((e: SpeechRecognitionEventLike) => void) | null;
  onerror: ((e: { error: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

function getSpeechRecognitionConstructor(): (new () => SpeechRecognitionLike) | null {
  const w = window as unknown as Record<string, unknown>;
  return (
    (w.SpeechRecognition as (new () => SpeechRecognitionLike) | undefined) ||
    (w.webkitSpeechRecognition as (new () => SpeechRecognitionLike) | undefined) ||
    null
  );
}

function cleanSpeechText(markdown: string): string {
  return markdown
    .replace(/\*\*(.*?)\*\*/g, '$1')
    .replace(/\*(.*?)\*/g, '$1')
    .replace(/\[(.*?)\]\(.*?\)/g, '$1')
    .replace(/[•#`]/g, '')
    .replace(/\n+/g, '. ');
}

function blobToBase64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result);
      } else {
        reject(new Error('Failed to encode recorded audio.'));
      }
    };
    reader.onerror = () => reject(new Error('Failed to read audio blob.'));
    reader.readAsDataURL(blob);
  });
}

function renderInlineFormatting(text: string) {
  return text.split(/(\*\*.*?\*\*|\*.*?\*|\[.*?\]\(.*?\))/g).map((part, pIdx) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return (
        <strong key={pIdx} className="font-semibold text-[#2C1B10]">
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (part.startsWith('*') && part.endsWith('*')) {
      return (
        <em key={pIdx} className="italic text-[#6E5846]">
          {part.slice(1, -1)}
        </em>
      );
    }
    const linkMatch = part.match(/^\[(.*?)\]\((.*?)\)$/);
    if (linkMatch) {
      return (
        <a
          key={pIdx}
          href={linkMatch[2]}
          target="_blank"
          rel="noreferrer"
          className="text-[#9A7430] font-semibold underline hover:text-[#4A2E1B]"
        >
          {linkMatch[1]}
        </a>
      );
    }
    return <React.Fragment key={pIdx}>{part}</React.Fragment>;
  });
}

function FormattedMessage({ text }: { text: string }) {
  const lines = text.split('\n');
  return (
    <div className="space-y-1.5 text-[13px] leading-relaxed">
      {lines.map((line, idx) => {
        const trimmed = line.trim();
        if (!trimmed) return <div key={idx} className="h-1" />;

        if (trimmed.startsWith('•') || trimmed.startsWith('- ')) {
          const content = trimmed.replace(/^[•-]\s*/, '');
          return (
            <div key={idx} className="flex items-start gap-2 pl-1">
              <span className="text-[#9A7430] mt-0.5">•</span>
              <span>{renderInlineFormatting(content)}</span>
            </div>
          );
        }

        return <p key={idx}>{renderInlineFormatting(trimmed)}</p>;
      })}
    </div>
  );
}

const BUDDY_GREETING =
  "Hello! Welcome to Unibuddy. I'm Buddy, your personal university assistant. You can ask me anything about colleges, admissions, courses, fees and placements. How can I help you today?";

export function AssistantPanel() {
  const {
    universities,
    selectedUniversitySlug,
    selectedUniversity,
    setSelectedUniversitySlug,
    languageCode,
    setLanguageCode,
    supportedLanguages,
    messages,
    isPanelOpen,
    setIsPanelOpen,
    isTyping,
    aiStatus,
    latestMapAction,
    sendMessage,
    clearConversation,
  } = useAssistant();
  const navigate = useNavigate();
  const location = useLocation();

  const [input, setInput] = useState('');
  const [isListening, setIsListening] = useState(false);
  const [isProcessingVoice, setIsProcessingVoice] = useState(false);
  const [interimTranscript, setInterimTranscript] = useState('');
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [liveVoiceLoop, setLiveVoiceLoop] = useState(false);
  const [micLevel, setMicLevel] = useState(0);
  const [voiceError, setVoiceError] = useState('');
  const [showSetupInfo, setShowSetupInfo] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const meterFrameRef = useRef<number | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const liveVoiceLoopRef = useRef(false);

  useEffect(() => {
    liveVoiceLoopRef.current = liveVoiceLoop;
  }, [liveVoiceLoop]);

  const sarvamReady = Boolean(aiStatus?.sarvamConfigured);
  const speechRecognitionSupported = Boolean(getSpeechRecognitionConstructor());
  const mediaRecorderSupported =
    typeof navigator !== 'undefined' &&
    Boolean(navigator.mediaDevices?.getUserMedia) &&
    typeof MediaRecorder !== 'undefined';
  const speechSynthesisSupported =
    typeof window !== 'undefined' && 'speechSynthesis' in window;

  const buddyState: BuddyState = isListening
    ? 'listening'
    : isTyping || isProcessingVoice
    ? 'thinking'
    : isSpeaking
    ? 'speaking'
    : 'idle';

  const cleanupMicStream = useCallback(() => {
    if (meterFrameRef.current) {
      cancelAnimationFrame(meterFrameRef.current);
      meterFrameRef.current = null;
    }
    if (audioCtxRef.current) {
      audioCtxRef.current.close().catch(() => {});
      audioCtxRef.current = null;
    }
    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach((t) => t.stop());
      mediaStreamRef.current = null;
    }
    setMicLevel(0);
  }, []);

  const stopSpeaking = useCallback(() => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
      audioRef.current = null;
    }
    if (speechSynthesisSupported) {
      window.speechSynthesis.cancel();
    }
    setIsSpeaking(false);
  }, [speechSynthesisSupported]);

  const stopListening = useCallback(() => {
    if (recognitionRef.current) {
      recognitionRef.current.stop();
      recognitionRef.current = null;
    }
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
    }
    cleanupMicStream();
    setIsListening(false);
  }, [cleanupMicStream]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping, isProcessingVoice, isPanelOpen]);

  useEffect(() => {
    return () => {
      stopListening();
      stopSpeaking();
    };
  }, [stopListening, stopSpeaking]);

  const startLiveTurnIfNeeded = useRef<() => void>(() => {});

  const speakText = useCallback(
    async (rawText: string) => {
      if (isMuted) return;
      stopSpeaking();

      const cleaned = cleanSpeechText(rawText);
      if (!cleaned) return;

      // Primary: Sarvam Bulbul TTS via backend when SARVAM_API_KEY is configured
      if (sarvamReady) {
        try {
          setIsSpeaking(true);
          const ttsRes = await apiRequest<{ audioBase64: string; mimeType: string }>(
            '/api/voice/tts',
            {
              method: 'POST',
              body: JSON.stringify({
                text: cleaned,
                languageCode,
                pace: 1.0,
              }),
            }
          );

          const audio = new Audio(`data:${ttsRes.mimeType};base64,${ttsRes.audioBase64}`);
          audioRef.current = audio;
          audio.onended = () => {
            setIsSpeaking(false);
            audioRef.current = null;
            if (liveVoiceLoopRef.current) {
              startLiveTurnIfNeeded.current();
            }
          };
          audio.onerror = () => {
            setIsSpeaking(false);
            audioRef.current = null;
          };
          await audio.play();
          return;
        } catch (err) {
          setIsSpeaking(false);
          setVoiceError(
            err instanceof Error
              ? `Sarvam TTS failed (${err.message}); falling back to browser speech.`
              : 'Sarvam TTS unavailable; falling back to browser speech.'
          );
        }
      }

      // Fallback: Genuine Browser Web Speech Synthesis
      if (speechSynthesisSupported) {
        const utterance = new SpeechSynthesisUtterance(cleaned);
        utterance.lang = languageCode || 'en-IN';
        utterance.rate = 1.02;
        utterance.pitch = 1.02;

        const voices = window.speechSynthesis.getVoices();
        const langPrefix = (languageCode || 'en-IN').split('-')[0].toLowerCase();
        const matchingVoice =
          voices.find((v) => v.lang.toLowerCase() === (languageCode || 'en-IN').toLowerCase()) ||
          voices.find((v) => v.lang.toLowerCase().startsWith(langPrefix));
        if (matchingVoice) utterance.voice = matchingVoice;

        utterance.onstart = () => setIsSpeaking(true);
        utterance.onend = () => {
          setIsSpeaking(false);
          if (liveVoiceLoopRef.current) {
            startLiveTurnIfNeeded.current();
          }
        };
        utterance.onerror = () => setIsSpeaking(false);
        window.speechSynthesis.speak(utterance);
      }
    },
    [isMuted, languageCode, sarvamReady, speechSynthesisSupported, stopSpeaking]
  );

  const handleVoiceTranscript = useCallback(
    async (spokenText: string) => {
      const cleaned = spokenText
        .trim()
        .replace(/^hey (unibuddy|buddy)[,\s]*/i, '');
      if (!cleaned) return;
      const reply = await sendMessage(cleaned, { autoDetectUniversity: true });
      if (reply && !isMuted) {
        await speakText(reply.content);
      }
    },
    [isMuted, sendMessage, speakText]
  );

  const startVoiceCapture = useCallback(async () => {
    setVoiceError('');

    // Interrupt Buddy immediately if speaking (barge-in)
    if (isSpeaking) {
      stopSpeaking();
    }

    // Path A: Real Sarvam AI Speech-to-Text via MediaRecorder -> /api/voice/stt
    if (sarvamReady) {
      if (!mediaRecorderSupported) {
        setVoiceError('Microphone recording is not supported in this browser.');
        return;
      }

      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        mediaStreamRef.current = stream;

        // Real audio level meter
        const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        if (AudioCtx) {
          const ctx = new AudioCtx();
          audioCtxRef.current = ctx;
          const source = ctx.createMediaStreamSource(stream);
          const analyser = ctx.createAnalyser();
          analyser.fftSize = 64;
          source.connect(analyser);
          const dataArr = new Uint8Array(analyser.frequencyBinCount);
          const tick = () => {
            analyser.getByteFrequencyData(dataArr);
            const avg = dataArr.reduce((a, b) => a + b, 0) / dataArr.length;
            setMicLevel(Math.min(100, Math.round((avg / 128) * 100)));
            meterFrameRef.current = requestAnimationFrame(tick);
          };
          tick();
        }

        const mimeType = MediaRecorder.isTypeSupported('audio/webm;codecs=opus')
          ? 'audio/webm;codecs=opus'
          : MediaRecorder.isTypeSupported('audio/webm')
          ? 'audio/webm'
          : 'audio/mp4';

        const recorder = new MediaRecorder(stream, { mimeType });
        audioChunksRef.current = [];

        recorder.ondataavailable = (ev) => {
          if (ev.data.size > 0) audioChunksRef.current.push(ev.data);
        };

        recorder.onstop = async () => {
          cleanupMicStream();
          setIsListening(false);
          const blob = new Blob(audioChunksRef.current, { type: mimeType });
          audioChunksRef.current = [];
          if (blob.size < 400) return;

          setIsProcessingVoice(true);
          try {
            const audioBase64 = await blobToBase64(blob);
            const sttRes = await apiRequest<{ transcript: string }>('/api/voice/stt', {
              method: 'POST',
              body: JSON.stringify({
                audioBase64,
                mimeType,
                languageCode,
              }),
            });
            if (sttRes.transcript) {
              await handleVoiceTranscript(sttRes.transcript);
            } else {
              setVoiceError('Could not detect speech in your recording. Please try again.');
            }
          } catch (err) {
            setVoiceError(
              err instanceof Error ? err.message : 'Sarvam transcription failed.'
            );
          } finally {
            setIsProcessingVoice(false);
          }
        };

        mediaRecorderRef.current = recorder;
        setIsListening(true);
        recorder.start();
      } catch {
        cleanupMicStream();
        setIsListening(false);
        setVoiceError('Microphone access was denied or unavailable.');
      }
      return;
    }

    // Path B: Browser Web Speech API when SARVAM_API_KEY is not configured
    const RecognitionCtor = getSpeechRecognitionConstructor();
    if (!RecognitionCtor) {
      setVoiceError(
        'Voice input requires Sarvam AI (SARVAM_API_KEY in server/.env) or Chrome/Edge Web Speech API.'
      );
      return;
    }

    const recognition = new RecognitionCtor();
    recognition.lang = languageCode || 'en-IN';
    recognition.interimResults = true;
    recognition.continuous = false;

    let finalSpoken = '';

    recognition.onresult = (event) => {
      let interim = '';
      for (let i = 0; i < event.results.length; i++) {
        const chunk = event.results[i][0].transcript;
        if (event.results[i].isFinal) {
          finalSpoken += chunk + ' ';
        } else {
          interim += chunk;
        }
      }
      setInterimTranscript((finalSpoken + interim).trim());
    };

    recognition.onerror = (event) => {
      setIsListening(false);
      setInterimTranscript('');
      if (event.error !== 'no-speech' && event.error !== 'aborted') {
        setVoiceError(`Microphone error: ${event.error}. Please check browser permissions.`);
      }
    };

    recognition.onend = async () => {
      setIsListening(false);
      const spoken = finalSpoken.trim();
      setInterimTranscript('');
      if (spoken) {
        await handleVoiceTranscript(spoken);
      }
    };

    recognitionRef.current = recognition;
    setIsListening(true);
    recognition.start();
  }, [
    cleanupMicStream,
    handleVoiceTranscript,
    isSpeaking,
    languageCode,
    mediaRecorderSupported,
    sarvamReady,
    stopSpeaking,
  ]);

  useEffect(() => {
    startLiveTurnIfNeeded.current = () => {
      if (liveVoiceLoopRef.current && isPanelOpen && !isMuted) {
        setTimeout(() => {
          startVoiceCapture();
        }, 350);
      }
    };
  }, [isMuted, isPanelOpen, startVoiceCapture]);

  const handleMicButton = () => {
    if (isListening) {
      stopListening();
    } else {
      startVoiceCapture();
    }
  };

  const handleSend = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!input.trim() || isTyping) return;
    if (isSpeaking) stopSpeaking();
    const text = input;
    setInput('');
    const reply = await sendMessage(text);
    if (reply && liveVoiceLoop && !isMuted) {
      await speakText(reply.content);
    }
  };

  const handleRepeatLast = () => {
    const lastAssistant = [...messages].reverse().find((m) => m.role === 'assistant');
    speakText(lastAssistant ? lastAssistant.content : BUDDY_GREETING);
  };

  const handleEndConversation = () => {
    setLiveVoiceLoop(false);
    stopListening();
    stopSpeaking();
    setVoiceError('');
    setIsPanelOpen(false);
  };

  const suggestedPrompts = selectedUniversity
    ? [
        `Admission process & eligibility at ${selectedUniversity.shortName}`,
        `Tuition fees & scholarships at ${selectedUniversity.shortName}`,
        `Where is the library?`,
        `Compare ${selectedUniversity.shortName} and VIT Vellore`,
        `Placement statistics & hostels`,
      ]
    : [
        'Compare REVA University and Christ University',
        'Admissions at IIT Bombay',
        'Scholarships at VIT Vellore',
      ];

  const statusLabel =
    buddyState === 'listening'
      ? sarvamReady
        ? 'Listening (Sarvam STT)... Tap mic to send'
        : 'Listening...'
      : buddyState === 'thinking'
      ? isProcessingVoice
        ? 'Transcribing voice...'
        : 'Buddy is thinking...'
      : buddyState === 'speaking'
      ? sarvamReady
        ? 'Speaking (Sarvam Bulbul)... Tap mic to interrupt'
        : 'Buddy is speaking...'
      : selectedUniversity
      ? `Counsellor for ${selectedUniversity.shortName}`
      : 'University Counsellor';

  return (
    <>
      {/* Floating Bottom-Right Buddy Launcher Button */}
      <AnimatePresence>
        {!isPanelOpen && (
          <motion.button
            key="buddy-fab"
            type="button"
            initial={{ opacity: 0, scale: 0.85, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.85, y: 16 }}
            whileHover={{ scale: 1.04 }}
            whileTap={{ scale: 0.97 }}
            onClick={() => setIsPanelOpen(true)}
            aria-label="Open Buddy AI Assistant"
            className="fixed bottom-5 right-5 z-[600] pl-2.5 pr-4 py-2.5 rounded-full bg-gradient-to-r from-[#3A2212] via-[#4A2E1B] to-[#5C3A21] text-[#FFFDF9] shadow-warm-lg border border-[#C69F59]/60 flex items-center gap-3 cursor-pointer"
          >
            <BuddyAvatar state={buddyState} size="md" />
            <div className="text-left leading-tight">
              <div className="flex items-center gap-1.5">
                <span className="font-editorial text-lg font-bold tracking-tight text-[#FFFDF9]">
                  Buddy
                </span>
                <span className="w-2 h-2 rounded-full bg-[#C69F59] animate-pulse" />
              </div>
              <p className="text-[11px] text-[#E6D9C7] max-w-[155px] truncate">
                {selectedUniversity
                  ? `Voice & Chat • ${selectedUniversity.shortName}`
                  : 'Sarvam AI Voice Companion'}
              </p>
            </div>
          </motion.button>
        )}
      </AnimatePresence>

      {/* Floating Buddy Voice & Chat Interface */}
      <AnimatePresence>
        {isPanelOpen && (
          <motion.aside
            key="buddy-panel"
            initial={{ opacity: 0, y: 24, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 24, scale: 0.96 }}
            transition={{ duration: 0.22, ease: 'easeOut' }}
            aria-label="Buddy AI Voice & Chat Assistant"
            className="fixed z-[650] inset-x-3 bottom-3 top-16 sm:inset-x-auto sm:top-auto sm:bottom-5 sm:right-5 sm:w-[430px] sm:h-[min(690px,calc(100vh-5rem))] bg-[#FFFDF9] border border-[#D8C7B0] rounded-3xl shadow-warm-lg flex flex-col overflow-hidden"
          >
            {/* Header */}
            <div className="p-4 border-b border-[#EFE4D4] bg-gradient-to-r from-[#FAF6F0] via-[#FFFDF9] to-[#F5EDE0]">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-3 min-w-0">
                  <BuddyAvatar state={buddyState} size="md" />
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <h2 className="font-editorial text-xl font-bold text-[#2C1B10] leading-none">
                        Buddy
                      </h2>
                      <button
                        type="button"
                        onClick={() => setShowSetupInfo((v) => !v)}
                        className={`px-2 py-0.5 rounded-full text-[10px] font-semibold border cursor-pointer ${
                          sarvamReady
                            ? 'bg-[#EEF5E6] border-[#B6CFA0] text-[#355218]'
                            : 'bg-[#F8EFE0] border-[#DFC79C] text-[#7A541C]'
                        }`}
                      >
                        {sarvamReady ? 'Sarvam AI Live' : 'Sarvam Key Needed'}
                      </button>
                    </div>
                    <p className="text-[11px] text-[#6E5846] mt-0.5 truncate font-medium">
                      {statusLabel}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      if (!isMuted && isSpeaking) stopSpeaking();
                      setIsMuted((m) => !m);
                    }}
                    title={isMuted ? 'Unmute Buddy voice' : 'Mute Buddy voice'}
                    aria-label={isMuted ? 'Unmute Buddy voice' : 'Mute Buddy voice'}
                    className={`p-2 rounded-lg cursor-pointer ${
                      isMuted
                        ? 'bg-[#FDF2F0] text-[#8C2D19]'
                        : 'text-[#6E5846] hover:bg-[#F4EDE2] hover:text-[#2C1B10]'
                    }`}
                  >
                    {isMuted ? <VolumeX size={16} /> : <Volume2 size={16} />}
                  </button>
                  <button
                    type="button"
                    onClick={handleRepeatLast}
                    title="Repeat last answer"
                    aria-label="Repeat last answer"
                    className="p-2 rounded-lg text-[#6E5846] hover:bg-[#F4EDE2] hover:text-[#2C1B10] cursor-pointer"
                  >
                    <RotateCcw size={15} />
                  </button>
                  <button
                    type="button"
                    onClick={clearConversation}
                    title="Clear chat history"
                    aria-label="Clear chat history"
                    className="p-2 rounded-lg text-[#6E5846] hover:bg-[#FDF2F0] hover:text-[#8C2D19] cursor-pointer"
                  >
                    <Trash2 size={15} />
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsPanelOpen(false)}
                    title="Minimize Buddy"
                    aria-label="Minimize Buddy"
                    className="p-2 rounded-lg text-[#6E5846] hover:bg-[#F4EDE2] hover:text-[#2C1B10] cursor-pointer"
                  >
                    <Minimize2 size={15} />
                  </button>
                </div>
              </div>

              {/* Honest Sarvam AI Credential / Status Info */}
              <AnimatePresence>
                {showSetupInfo && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    className="mt-3 p-3 rounded-xl bg-[#FAF6F0] border border-[#DFC79C] text-[11px] text-[#4A2E1B]"
                  >
                    {sarvamReady ? (
                      <p>
                        <strong>Sarvam AI Voice Agent Active:</strong> Using Sarvam{' '}
                        <code>{aiStatus?.sttModel}</code> (STT),{' '}
                        <code>{aiStatus?.chatModel}</code> (LLM), and{' '}
                        <code>{aiStatus?.ttsModel}</code> ({aiStatus?.speaker}).
                      </p>
                    ) : (
                      <p>
                        <strong>Sarvam API Key Not Configured:</strong> Set{' '}
                        <code>SARVAM_API_KEY</code> in <code>server/.env</code> and restart the
                        server for live Sarvam multilingual voice &amp; Bulbul TTS. Currently using
                        real browser SpeechRecognition/Synthesis fallback where supported.
                      </p>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>

              {/* University Selector + Language Selector + Live Voice Call Toggle */}
              <div className="mt-3 grid grid-cols-12 gap-2">
                <div className="col-span-7">
                  <label className="flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-[#6E5846] mb-1">
                    <Building2 size={11} className="text-[#9A7430]" />
                    University
                  </label>
                  <select
                    aria-label="Select university for Buddy"
                    value={selectedUniversitySlug}
                    onChange={(e) => setSelectedUniversitySlug(e.target.value)}
                    className="w-full px-2.5 py-1.5 rounded-xl bg-[#FFFDF9] border border-[#D8C7B0] text-xs font-semibold text-[#2C1B10] focus:outline-none focus:border-[#9A7430]"
                  >
                    <option value="">All / Compare Universities</option>
                    {universities.map((u) => (
                      <option key={u.slug} value={u.slug}>
                        {u.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="col-span-5">
                  <label className="flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-[#6E5846] mb-1">
                    <Globe size={11} className="text-[#9A7430]" />
                    Language
                  </label>
                  <select
                    aria-label="Select voice language"
                    value={languageCode}
                    onChange={(e) => setLanguageCode(e.target.value)}
                    className="w-full px-2.5 py-1.5 rounded-xl bg-[#FFFDF9] border border-[#D8C7B0] text-xs font-semibold text-[#2C1B10] focus:outline-none focus:border-[#9A7430]"
                  >
                    {supportedLanguages.map((lang) => (
                      <option key={lang.code} value={lang.code}>
                        {lang.nativeLabel} ({lang.short})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Voice Call Controls Bar */}
              <div className="mt-2.5 flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => {
                    const next = !liveVoiceLoop;
                    setLiveVoiceLoop(next);
                    if (next && !isListening && !isSpeaking) {
                      startVoiceCapture();
                    }
                  }}
                  className={`px-3 py-1.5 rounded-xl text-[11px] font-semibold border flex items-center gap-1.5 transition-all cursor-pointer ${
                    liveVoiceLoop
                      ? 'bg-[#4A2E1B] border-[#4A2E1B] text-[#E6C78B]'
                      : 'bg-[#FFFDF9] border-[#D8C7B0] text-[#4A2E1B] hover:bg-[#F4EDE2]'
                  }`}
                >
                  <PhoneCall size={12} />
                  {liveVoiceLoop ? 'Live Voice Call: ON' : 'Start Live Voice Call'}
                </button>

                <div className="flex items-center gap-1.5">
                  {isSpeaking && (
                    <button
                      type="button"
                      onClick={stopSpeaking}
                      className="px-2.5 py-1.5 rounded-xl bg-[#9A7430] text-[#FFFDF9] text-[11px] font-semibold flex items-center gap-1 cursor-pointer"
                    >
                      <Square size={10} fill="currentColor" />
                      Interrupt
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={handleEndConversation}
                    className="px-2.5 py-1.5 rounded-xl bg-[#FDF2F0] hover:bg-[#F7DFDA] border border-[#E5B8B0] text-[#8C2D19] text-[11px] font-semibold flex items-center gap-1 cursor-pointer"
                  >
                    <PhoneOff size={12} />
                    End
                  </button>
                </div>
              </div>
            </div>

            {/* Messages Area */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-[#FAF6F0]/70">
              {/* Welcoming Counsellor Greeting Card */}
              <div className="rounded-2xl bg-[#FFFDF9] border border-[#E6D9C7] p-4 shadow-sm">
                <div className="flex items-start gap-3">
                  <BuddyAvatar state={buddyState} size="sm" />
                  <div className="min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <span className="flex items-center gap-1.5 text-[#4A2E1B] font-bold text-xs">
                        <Sparkles size={13} className="text-[#9A7430]" />
                        Buddy • University Counsellor
                      </span>
                      <button
                        type="button"
                        onClick={() => speakText(BUDDY_GREETING)}
                        className="text-[11px] font-semibold text-[#9A7430] hover:underline flex items-center gap-1 cursor-pointer"
                      >
                        <Volume2 size={12} /> Hear
                      </button>
                    </div>
                    <p className="text-xs font-medium text-[#2C1B10] mt-1.5 leading-relaxed">
                      &ldquo;{BUDDY_GREETING}&rdquo;
                    </p>
                  </div>
                </div>
              </div>

              {messages.map((msg) => {
                const isUser = msg.role === 'user';
                return (
                  <motion.div
                    key={msg.id}
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}
                  >
                    <div
                      className={`max-w-[90%] rounded-2xl px-3.5 py-2.5 shadow-sm ${
                        isUser
                          ? 'bg-[#4A2E1B] text-[#FFFDF9] rounded-br-sm'
                          : 'bg-[#FFFDF9] border border-[#E6D9C7] text-[#2C1B10] rounded-bl-sm'
                      }`}
                    >
                      {isUser ? (
                        <p className="text-[13px] leading-relaxed">{msg.content}</p>
                      ) : (
                        <div>
                          <FormattedMessage text={msg.content} />

                          {/* Clickable Relevant Website Page Links */}
                          {msg.suggestedLinks && msg.suggestedLinks.length > 0 && (
                            <div className="mt-2.5 flex flex-wrap gap-1.5">
                              {msg.suggestedLinks.map((lnk) => (
                                <Link
                                  key={lnk.to + lnk.label}
                                  to={lnk.to}
                                  className="px-2.5 py-1 rounded-lg bg-[#FAF6F0] hover:bg-[#F4EDE2] border border-[#DFC79C] text-[11px] font-semibold text-[#4A2E1B] inline-flex items-center gap-1"
                                >
                                  <span>{lnk.label}</span>
                                  <ExternalLink size={10} className="text-[#9A7430]" />
                                </Link>
                              ))}
                            </div>
                          )}

                          <div className="mt-2 pt-1.5 border-t border-[#F4EDE2] flex items-center justify-between gap-2">
                            <span className="text-[10px] text-[#8C7561]">
                              Buddy • {msg.aiMode === 'live' ? 'Live AI' : 'Verified Knowledge'}
                            </span>
                            <button
                              type="button"
                              onClick={() => speakText(msg.content)}
                              className="text-[11px] font-medium text-[#9A7430] hover:text-[#4A2E1B] flex items-center gap-1 cursor-pointer"
                            >
                              <Volume2 size={12} />
                              Listen
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  </motion.div>
                );
              })}

              {(isTyping || isProcessingVoice) && (
                <div className="flex justify-start items-center gap-2">
                  <div className="bg-[#FFFDF9] border border-[#E6D9C7] rounded-2xl rounded-bl-sm px-4 py-3 flex items-center gap-2 shadow-sm">
                    <span className="text-[11px] font-semibold text-[#6E5846]">
                      {isProcessingVoice ? 'Transcribing audio' : 'Buddy is thinking'}
                    </span>
                    <div className="flex items-center gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#9A7430] animate-bounce [animation-delay:-0.3s]" />
                      <span className="w-1.5 h-1.5 rounded-full bg-[#9A7430] animate-bounce [animation-delay:-0.15s]" />
                      <span className="w-1.5 h-1.5 rounded-full bg-[#9A7430] animate-bounce" />
                    </div>
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Campus Map Action Quick Banner */}
            {latestMapAction && latestMapAction.universitySlug === selectedUniversitySlug && (
              <div className="px-4 py-2 border-t border-[#E6D9C7] bg-[#F8EFE0] flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <MapPin size={14} className="text-[#9A7430] shrink-0" />
                  <span className="text-[11px] font-semibold text-[#4A2E1B] truncate">
                    Map Pin: {latestMapAction.buildingName}
                  </span>
                </div>
                {!location.pathname.startsWith('/maps') && (
                  <button
                    type="button"
                    onClick={() => navigate(`/maps/${latestMapAction.universitySlug}`)}
                    className="px-2.5 py-1 rounded-lg bg-[#4A2E1B] text-[#FFFDF9] text-[10px] font-semibold shrink-0 cursor-pointer"
                  >
                    Open Map →
                  </button>
                )}
              </div>
            )}

            {/* Live Voice Listening / Speaking / Error Status Bar */}
            <AnimatePresence>
              {(isListening || isSpeaking || voiceError) && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className="px-4 py-2.5 border-t border-[#E6D9C7] bg-[#F4EDE2]"
                >
                  {isListening && (
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div className="flex items-end gap-0.5 h-4 shrink-0">
                          {[0.65, 1, 0.75].map((scale, idx) => (
                            <span
                              key={idx}
                              style={{
                                height: `${Math.max(4, Math.round((micLevel || 35) * 0.16 * scale))}px`,
                              }}
                              className="w-1 bg-[#9A7430] rounded-full transition-all duration-75"
                            />
                          ))}
                        </div>
                        <p className="text-xs font-medium text-[#4A2E1B] truncate">
                          {interimTranscript ||
                            (sarvamReady
                              ? 'Recording audio... Tap mic again to send to Sarvam STT'
                              : 'Listening... Speak your question')}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={stopListening}
                        className="text-[11px] font-bold text-[#8C2D19] shrink-0 cursor-pointer"
                      >
                        Done
                      </button>
                    </div>
                  )}

                  {isSpeaking && !isListening && (
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 text-xs font-medium text-[#4A2E1B]">
                        <Volume2 size={15} className="text-[#9A7430] animate-pulse" />
                        <span>
                          {sarvamReady
                            ? 'Buddy is speaking (Sarvam Bulbul)...'
                            : 'Buddy is speaking...'}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={stopSpeaking}
                        className="px-2.5 py-1 rounded-lg bg-[#4A2E1B] text-[#FFFDF9] text-[11px] font-semibold flex items-center gap-1 cursor-pointer"
                      >
                        <Square size={10} fill="currentColor" />
                        Interrupt
                      </button>
                    </div>
                  )}

                  {voiceError && (
                    <div className="flex items-center justify-between gap-2 text-xs text-[#8C2D19]">
                      <div className="flex items-center gap-1.5 min-w-0">
                        <AlertCircle size={14} className="shrink-0" />
                        <span className="truncate">{voiceError}</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => setVoiceError('')}
                        className="cursor-pointer shrink-0"
                      >
                        <X size={13} />
                      </button>
                    </div>
                  )}
                </motion.div>
              )}
            </AnimatePresence>

            {/* Suggested Prompts + Input Composer */}
            <div className="p-3.5 border-t border-[#EFE4D4] bg-[#FFFDF9] space-y-2.5">
              <div className="flex gap-1.5 overflow-x-auto pb-1">
                {suggestedPrompts.map((q) => (
                  <button
                    key={q}
                    type="button"
                    onClick={() => sendMessage(q)}
                    disabled={isTyping}
                    className="shrink-0 px-2.5 py-1 rounded-full bg-[#FAF6F0] hover:bg-[#F4EDE2] border border-[#E2D5C3] text-[11px] font-medium text-[#4A2E1B] transition-colors flex items-center gap-1 cursor-pointer"
                  >
                    <HelpCircle size={11} className="text-[#9A7430]" />
                    {q}
                  </button>
                ))}
              </div>

              <form onSubmit={handleSend} className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleMicButton}
                  title={
                    isListening
                      ? 'Stop & send voice'
                      : isSpeaking
                      ? 'Interrupt Buddy and speak'
                      : sarvamReady
                      ? 'Speak via Sarvam AI Voice'
                      : speechRecognitionSupported
                      ? 'Speak via Browser Voice'
                      : 'Voice input'
                  }
                  className={`p-2.5 rounded-xl border transition-all cursor-pointer shrink-0 ${
                    isListening
                      ? 'bg-[#9A7430] border-[#9A7430] text-[#FFFDF9] shadow-sm animate-pulse'
                      : 'bg-[#FAF6F0] hover:bg-[#F4EDE2] border-[#D8C7B0] text-[#4A2E1B]'
                  }`}
                >
                  {isListening ? <MicOff size={18} /> : <Mic size={18} />}
                </button>

                <input
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder={
                    selectedUniversity
                      ? `Ask Buddy about ${selectedUniversity.shortName}...`
                      : 'Ask Buddy about any university...'
                  }
                  className="flex-1 px-3.5 py-2.5 rounded-xl bg-[#FAF6F0] border border-[#E2D5C3] text-sm text-[#2C1B10] placeholder:text-[#9E8A78] focus:outline-none focus:border-[#9A7430]"
                />

                <button
                  type="submit"
                  disabled={!input.trim() || isTyping}
                  aria-label="Send message to Buddy"
                  className="p-2.5 rounded-xl bg-[#4A2E1B] hover:bg-[#3A2212] disabled:opacity-45 text-[#FFFDF9] transition-colors cursor-pointer shrink-0"
                >
                  <Send size={17} />
                </button>
              </form>
            </div>
          </motion.aside>
        )}
      </AnimatePresence>
    </>
  );
}
