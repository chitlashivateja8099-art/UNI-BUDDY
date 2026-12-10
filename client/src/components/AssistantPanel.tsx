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
import { getBuddyUiStrings } from '../utils/buddyI18n';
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

function formatDuration(totalSeconds: number): string {
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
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
  const [isCallActive, setIsCallActive] = useState(false);
  const [isCallConnecting, setIsCallConnecting] = useState(false);
  const [isMicMuted, setIsMicMuted] = useState(false);
  const [callDurationSec, setCallDurationSec] = useState(0);
  const [micLevel, setMicLevel] = useState(0);
  const [voiceError, setVoiceError] = useState('');
  const [showSetupInfo, setShowSetupInfo] = useState(false);
  const [followUpLanguage, setFollowUpLanguage] = useState(languageCode);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const meterFrameRef = useRef<number | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const speechTimeoutRef = useRef<number | null>(null);
  const vadTimerRef = useRef<number | null>(null);

  const isCallActiveRef = useRef(false);
  const isMicMutedRef = useRef(false);
  const isMutedRef = useRef(false);
  const languageCodeRef = useRef(languageCode);
  const skipRecorderUploadRef = useRef(false);

  useEffect(() => {
    isCallActiveRef.current = isCallActive;
  }, [isCallActive]);

  useEffect(() => {
    isMicMutedRef.current = isMicMuted;
  }, [isMicMuted]);

  useEffect(() => {
    isMutedRef.current = isMuted;
  }, [isMuted]);

  useEffect(() => {
    languageCodeRef.current = languageCode;
  }, [languageCode]);

  // Call duration clock
  useEffect(() => {
    if (!isCallActive) {
      setCallDurationSec(0);
      return;
    }
    const interval = window.setInterval(() => {
      setCallDurationSec((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(interval);
  }, [isCallActive]);

  const sarvamReady = Boolean(aiStatus?.sarvamConfigured);
  const mediaRecorderSupported =
    typeof navigator !== 'undefined' &&
    Boolean(navigator.mediaDevices?.getUserMedia) &&
    typeof MediaRecorder !== 'undefined';
  const speechSynthesisSupported =
    typeof window !== 'undefined' && 'speechSynthesis' in window;

  const uiStrings = getBuddyUiStrings(languageCode);
  const welcomeGreeting = selectedUniversity
    ? uiStrings.greetingUni(selectedUniversity)
    : uiStrings.greetingGeneral;

  const buddyState: BuddyState = isListening
    ? 'listening'
    : isTyping || isProcessingVoice || isCallConnecting
    ? 'thinking'
    : isSpeaking
    ? 'speaking'
    : 'idle';

  const cleanupMicStream = useCallback(() => {
    if (meterFrameRef.current) {
      cancelAnimationFrame(meterFrameRef.current);
      meterFrameRef.current = null;
    }
    if (vadTimerRef.current) {
      window.clearTimeout(vadTimerRef.current);
      vadTimerRef.current = null;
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
    if (speechTimeoutRef.current) {
      window.clearTimeout(speechTimeoutRef.current);
      speechTimeoutRef.current = null;
    }
    if (audioRef.current) {
      audioRef.current.onended = null;
      audioRef.current.onerror = null;
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
      audioRef.current = null;
    }
    if (speechSynthesisSupported) {
      window.speechSynthesis.cancel();
    }
    setIsSpeaking(false);
  }, [speechSynthesisSupported]);

  const stopListening = useCallback(
    (discardAudio = false) => {
      if (vadTimerRef.current) {
        window.clearTimeout(vadTimerRef.current);
        vadTimerRef.current = null;
      }
      if (recognitionRef.current) {
        try {
          recognitionRef.current.onend = null;
          recognitionRef.current.onerror = null;
          recognitionRef.current.stop();
        } catch {
          // ignore
        }
        recognitionRef.current = null;
      }
      if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
        skipRecorderUploadRef.current = discardAudio;
        try {
          mediaRecorderRef.current.stop();
        } catch {
          // ignore
        }
      }
      cleanupMicStream();
      setIsListening(false);
      setInterimTranscript('');
    },
    [cleanupMicStream]
  );

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping, isProcessingVoice, isPanelOpen]);

  useEffect(() => {
    return () => {
      isCallActiveRef.current = false;
      stopListening(true);
      stopSpeaking();
    };
  }, [stopListening, stopSpeaking]);

  const startLiveTurnIfNeeded = useRef<() => void>(() => {});

  const speakText = useCallback(
    async (rawText: string, onComplete?: () => void) => {
      const activeLang = languageCodeRef.current;
      if (isMutedRef.current) {
        onComplete?.();
        if (isCallActiveRef.current && !isMicMutedRef.current) {
          startLiveTurnIfNeeded.current();
        }
        return;
      }

      stopSpeaking();
      const cleaned = cleanSpeechText(rawText);
      if (!cleaned) {
        onComplete?.();
        return;
      }

      const finishSpeech = () => {
        if (speechTimeoutRef.current) {
          window.clearTimeout(speechTimeoutRef.current);
          speechTimeoutRef.current = null;
        }
        setIsSpeaking(false);
        onComplete?.();
        if (isCallActiveRef.current && !isMicMutedRef.current) {
          startLiveTurnIfNeeded.current();
        }
      };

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
                languageCode: activeLang,
                pace: 1.0,
              }),
            }
          );

          if (!isCallActiveRef.current && !isPanelOpen) {
            setIsSpeaking(false);
            return;
          }

          const audio = new Audio(`data:${ttsRes.mimeType};base64,${ttsRes.audioBase64}`);
          audioRef.current = audio;
          audio.onended = () => {
            audioRef.current = null;
            finishSpeech();
          };
          audio.onerror = () => {
            audioRef.current = null;
            finishSpeech();
          };
          await audio.play();
          return;
        } catch (err) {
          setIsSpeaking(false);
          setVoiceError(
            err instanceof Error
              ? `Sarvam TTS notice (${err.message}); using browser speech fallback.`
              : 'Sarvam TTS unavailable; using browser speech fallback.'
          );
        }
      }

      // Fallback: Genuine Browser Web Speech Synthesis in selected language
      if (speechSynthesisSupported) {
        const utterance = new SpeechSynthesisUtterance(cleaned);
        utterance.lang = activeLang || 'en-IN';
        utterance.rate = 1.0;
        utterance.pitch = 1.0;

        const voices = window.speechSynthesis.getVoices();
        const langPrefix = (activeLang || 'en-IN').split('-')[0].toLowerCase();
        const matchingVoice =
          voices.find((v) => v.lang.toLowerCase() === (activeLang || 'en-IN').toLowerCase()) ||
          voices.find((v) => v.lang.toLowerCase().startsWith(langPrefix));
        if (matchingVoice) utterance.voice = matchingVoice;

        let settled = false;
        const settleOnce = () => {
          if (settled) return;
          settled = true;
          finishSpeech();
        };

        utterance.onstart = () => setIsSpeaking(true);
        utterance.onend = settleOnce;
        utterance.onerror = settleOnce;

        // Safety watchdog in case browser speechSynthesis stalls on long responses
        const estimatedMs = Math.min(45000, Math.max(8000, cleaned.length * 90));
        speechTimeoutRef.current = window.setTimeout(settleOnce, estimatedMs);

        setIsSpeaking(true);
        window.speechSynthesis.speak(utterance);
      } else {
        finishSpeech();
      }
    },
    [isPanelOpen, sarvamReady, speechSynthesisSupported, stopSpeaking]
  );

  const handleVoiceTranscript = useCallback(
    async (spokenText: string) => {
      const cleaned = spokenText
        .trim()
        .replace(/^hey (unibuddy|buddy)[,\s]*/i, '');
      if (!cleaned) {
        if (isCallActiveRef.current && !isMicMutedRef.current) {
          startLiveTurnIfNeeded.current();
        }
        return;
      }

      const reply = await sendMessage(cleaned, {
        autoDetectUniversity: true,
        overrideLanguage: languageCodeRef.current,
      });

      if (reply) {
        setFollowUpLanguage(languageCodeRef.current);
        await speakText(reply.content);
      } else if (isCallActiveRef.current && !isMicMutedRef.current) {
        setVoiceError('Network issue reaching Buddy AI. Listening again...');
        startLiveTurnIfNeeded.current();
      }
    },
    [sendMessage, speakText]
  );

  const startVoiceCapture = useCallback(async () => {
    if (isMicMutedRef.current && isCallActiveRef.current) return;
    setVoiceError('');

    if (isSpeaking) {
      stopSpeaking();
    }

    const activeLang = languageCodeRef.current;

    // Path A: Real Sarvam AI Speech-to-Text with automatic Voice Activity Detection (VAD)
    if (sarvamReady) {
      if (!mediaRecorderSupported) {
        setVoiceError('Microphone recording is not supported in this browser.');
        return;
      }

      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        if (isCallActiveRef.current === false && !mediaStreamRef.current) {
          // Single-turn mic press or active call
        }
        mediaStreamRef.current = stream;

        const mimeType = MediaRecorder.isTypeSupported('audio/webm;codecs=opus')
          ? 'audio/webm;codecs=opus'
          : MediaRecorder.isTypeSupported('audio/webm')
          ? 'audio/webm'
          : 'audio/mp4';

        const recorder = new MediaRecorder(stream, { mimeType });
        audioChunksRef.current = [];
        skipRecorderUploadRef.current = false;

        recorder.ondataavailable = (ev) => {
          if (ev.data.size > 0) audioChunksRef.current.push(ev.data);
        };

        recorder.onstop = async () => {
          cleanupMicStream();
          setIsListening(false);

          if (skipRecorderUploadRef.current) {
            audioChunksRef.current = [];
            return;
          }

          const blob = new Blob(audioChunksRef.current, { type: mimeType });
          audioChunksRef.current = [];
          if (blob.size < 450) {
            if (isCallActiveRef.current && !isMicMutedRef.current) {
              startLiveTurnIfNeeded.current();
            }
            return;
          }

          setIsProcessingVoice(true);
          try {
            const audioBase64 = await blobToBase64(blob);
            const sttRes = await apiRequest<{ transcript: string }>('/api/voice/stt', {
              method: 'POST',
              body: JSON.stringify({
                audioBase64,
                mimeType,
                languageCode: activeLang,
              }),
            });
            setIsProcessingVoice(false);
            if (sttRes.transcript) {
              await handleVoiceTranscript(sttRes.transcript);
            } else if (isCallActiveRef.current && !isMicMutedRef.current) {
              startLiveTurnIfNeeded.current();
            } else {
              setVoiceError('Could not detect speech in your recording. Please try again.');
            }
          } catch (err) {
            setIsProcessingVoice(false);
            setVoiceError(
              err instanceof Error ? err.message : 'Network error during speech transcription.'
            );
            if (isCallActiveRef.current && !isMicMutedRef.current) {
              window.setTimeout(() => startLiveTurnIfNeeded.current(), 1200);
            }
          }
        };

        // Audio level meter + automatic silence detection (VAD) in live call mode
        const AudioCtx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        if (AudioCtx) {
          const ctx = new AudioCtx();
          audioCtxRef.current = ctx;
          const source = ctx.createMediaStreamSource(stream);
          const analyser = ctx.createAnalyser();
          analyser.fftSize = 256;
          source.connect(analyser);
          const dataArr = new Uint8Array(analyser.frequencyBinCount);

          let heardSpeech = false;
          let lastSpeechAt = Date.now();
          const startedAt = Date.now();

          const tick = () => {
            if (!mediaStreamRef.current) return;
            analyser.getByteTimeDomainData(dataArr);
            let sumSquares = 0;
            for (let i = 0; i < dataArr.length; i++) {
              const norm = (dataArr[i] - 128) / 128;
              sumSquares += norm * norm;
            }
            const rms = Math.sqrt(sumSquares / dataArr.length);
            setMicLevel(Math.min(100, Math.round(rms * 420)));

            const now = Date.now();
            if (rms > 0.025) {
              heardSpeech = true;
              lastSpeechAt = now;
            }

            // In automatic live call mode, auto-submit 1.4s after user stops speaking
            if (isCallActiveRef.current && recorder.state === 'recording') {
              if (heardSpeech && now - lastSpeechAt > 1400) {
                recorder.stop();
                return;
              }
              if (!heardSpeech && now - startedAt > 9000) {
                skipRecorderUploadRef.current = true;
                recorder.stop();
                if (isCallActiveRef.current && !isMicMutedRef.current) {
                  window.setTimeout(() => startLiveTurnIfNeeded.current(), 250);
                }
                return;
              }
              if (now - startedAt > 16000) {
                recorder.stop();
                return;
              }
            }

            meterFrameRef.current = requestAnimationFrame(tick);
          };
          tick();
        }

        mediaRecorderRef.current = recorder;
        setIsListening(true);
        recorder.start(250);
      } catch (err) {
        cleanupMicStream();
        setIsListening(false);
        const msg =
          err instanceof Error && /denied|permission|notallowed/i.test(err.name + err.message)
            ? 'Microphone permission was denied. Please allow microphone access in your browser.'
            : 'Microphone access is unavailable. Please connect a microphone and try again.';
        setVoiceError(msg);
        if (isCallActiveRef.current) {
          setIsCallActive(false);
        }
      }
      return;
    }

    // Path B: Browser Web Speech API + live microphone audio level meter
    const RecognitionCtor = getSpeechRecognitionConstructor();
    if (!RecognitionCtor) {
      setVoiceError(
        'Voice input requires Sarvam AI (SARVAM_API_KEY in server/.env) or Chrome/Edge Web Speech API.'
      );
      if (isCallActiveRef.current) setIsCallActive(false);
      return;
    }

    // Request mic permission & drive live audio level bars
    if (navigator.mediaDevices?.getUserMedia) {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        mediaStreamRef.current = stream;
        const AudioCtx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        if (AudioCtx) {
          const ctx = new AudioCtx();
          audioCtxRef.current = ctx;
          const source = ctx.createMediaStreamSource(stream);
          const analyser = ctx.createAnalyser();
          analyser.fftSize = 64;
          source.connect(analyser);
          const dataArr = new Uint8Array(analyser.frequencyBinCount);
          const tick = () => {
            if (!mediaStreamRef.current) return;
            analyser.getByteFrequencyData(dataArr);
            const avg = dataArr.reduce((a, b) => a + b, 0) / dataArr.length;
            setMicLevel(Math.min(100, Math.round((avg / 128) * 100)));
            meterFrameRef.current = requestAnimationFrame(tick);
          };
          tick();
        }
      } catch {
        setVoiceError('Microphone permission denied. Please allow microphone access in your browser.');
        setIsCallActive(false);
        return;
      }
    }

    const recognition = new RecognitionCtor();
    recognition.lang = activeLang || 'en-IN';
    recognition.interimResults = true;
    recognition.continuous = false;

    let finalSpoken = '';
    let hadFatalError = false;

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
      if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
        hadFatalError = true;
        setVoiceError('Microphone permission was denied. Please enable mic access and retry.');
        setIsCallActive(false);
      } else if (event.error === 'network') {
        hadFatalError = true;
        setVoiceError('Speech recognition network error. Retrying connection...');
      } else if (event.error !== 'no-speech' && event.error !== 'aborted') {
        setVoiceError(`Microphone error: ${event.error}.`);
      }
    };

    recognition.onend = async () => {
      cleanupMicStream();
      setIsListening(false);
      const spoken = finalSpoken.trim();
      setInterimTranscript('');

      if (hadFatalError) {
        if (isCallActiveRef.current && !isMicMutedRef.current) {
          window.setTimeout(() => startLiveTurnIfNeeded.current(), 1500);
        }
        return;
      }

      if (spoken) {
        await handleVoiceTranscript(spoken);
      } else if (isCallActiveRef.current && !isMicMutedRef.current) {
        window.setTimeout(() => startLiveTurnIfNeeded.current(), 300);
      }
    };

    recognitionRef.current = recognition;
    setIsListening(true);
    try {
      recognition.start();
    } catch {
      cleanupMicStream();
      setIsListening(false);
      setVoiceError('Could not start speech recognition. Please try again.');
    }
  }, [
    cleanupMicStream,
    handleVoiceTranscript,
    isSpeaking,
    mediaRecorderSupported,
    sarvamReady,
    stopSpeaking,
  ]);

  useEffect(() => {
    startLiveTurnIfNeeded.current = () => {
      if (isCallActiveRef.current && !isMicMutedRef.current && isPanelOpen) {
        window.setTimeout(() => {
          if (isCallActiveRef.current && !isMicMutedRef.current) {
            startVoiceCapture();
          }
        }, 300);
      }
    };
  }, [isPanelOpen, startVoiceCapture]);

  const startLiveVoiceCall = async () => {
    setVoiceError('');
    setIsCallConnecting(true);

    // 1. Request microphone permission immediately
    if (!navigator.mediaDevices?.getUserMedia) {
      setIsCallConnecting(false);
      setVoiceError('Microphone access is not supported in this browser.');
      return;
    }

    try {
      const testStream = await navigator.mediaDevices.getUserMedia({ audio: true });
      testStream.getTracks().forEach((t) => t.stop());
    } catch {
      setIsCallConnecting(false);
      setVoiceError(
        'Microphone permission denied. Please grant mic access in your browser address bar and try again.'
      );
      return;
    }

    setIsCallConnecting(false);
    setIsMicMuted(false);
    isMicMutedRef.current = false;
    setIsCallActive(true);
    isCallActiveRef.current = true;

    // 2. Greet the student in the selected language, then automatically begin listening
    const callGreeting = getBuddyUiStrings(languageCodeRef.current).voiceCallGreeting(
      selectedUniversity
    );
    await speakText(callGreeting);
  };

  const endLiveVoiceCall = useCallback(() => {
    isCallActiveRef.current = false;
    setIsCallActive(false);
    setIsCallConnecting(false);
    setIsMicMuted(false);
    isMicMutedRef.current = false;
    stopListening(true);
    stopSpeaking();
    setVoiceError('');
  }, [stopListening, stopSpeaking]);

  const toggleMicMute = () => {
    const nextMuted = !isMicMuted;
    setIsMicMuted(nextMuted);
    isMicMutedRef.current = nextMuted;
    if (nextMuted) {
      stopListening(true);
    } else if (isCallActive && !isSpeaking && !isTyping && !isProcessingVoice) {
      startVoiceCapture();
    }
  };

  const handleLanguageChange = (newLang: string) => {
    setLanguageCode(newLang);
    languageCodeRef.current = newLang;
    if (isSpeaking) stopSpeaking();
    if (isListening) {
      stopListening(true);
      if (isCallActive && !isMicMuted) {
        window.setTimeout(() => startVoiceCapture(), 200);
      }
    }
  };

  const handleMicButton = () => {
    if (isListening) {
      stopListening(false);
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
    setFollowUpLanguage(languageCode);
    const reply = await sendMessage(text);
    if (reply && isCallActive && !isMuted) {
      await speakText(reply.content);
    }
  };

  const handleRepeatLast = () => {
    const lastAssistant = [...messages].reverse().find((m) => m.role === 'assistant');
    speakText(lastAssistant ? lastAssistant.content : welcomeGreeting);
  };

  const handleMinimizePanel = () => {
    if (isCallActive) {
      endLiveVoiceCall();
    }
    setIsPanelOpen(false);
  };

  const lastAssistantMessage = [...messages].reverse().find((m) => m.role === 'assistant');
  const suggestedPrompts =
    followUpLanguage === languageCode &&
    lastAssistantMessage?.followUpSuggestions &&
    lastAssistantMessage.followUpSuggestions.length > 0 &&
    lastAssistantMessage.universitySlug === (selectedUniversitySlug || null)
      ? lastAssistantMessage.followUpSuggestions
      : uiStrings.defaultPrompts(selectedUniversity);

  const statusLabel = isCallConnecting
    ? uiStrings.connectingMic
    : buddyState === 'listening'
    ? uiStrings.listeningLabel
    : buddyState === 'thinking'
    ? isProcessingVoice
      ? 'Transcribing...'
      : uiStrings.thinkingLabel
    : buddyState === 'speaking'
    ? uiStrings.speakingLabel
    : selectedUniversity
    ? `${selectedUniversity.shortName}`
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
              <p className="text-[11px] text-[#E6D9C7] max-w-[165px] truncate">
                {selectedUniversity
                  ? `Voice & Chat • ${selectedUniversity.shortName}`
                  : 'Multilingual Voice Counsellor'}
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
            className="fixed z-[650] inset-x-2 bottom-2 top-14 sm:inset-x-auto sm:top-auto sm:bottom-5 sm:right-5 sm:w-[440px] sm:h-[min(710px,calc(100vh-5rem))] bg-[#FFFDF9] border border-[#D8C7B0] rounded-3xl shadow-warm-lg flex flex-col overflow-hidden"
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
                        {sarvamReady ? 'Sarvam AI Live' : 'Browser Voice + KB'}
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
                    onClick={handleMinimizePanel}
                    title="Minimize Buddy"
                    aria-label="Minimize Buddy"
                    className="p-2 rounded-lg text-[#6E5846] hover:bg-[#F4EDE2] hover:text-[#2C1B10] cursor-pointer"
                  >
                    <Minimize2 size={15} />
                  </button>
                </div>
              </div>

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
                        <strong>Voice Mode:</strong> Using browser SpeechRecognition &amp; Synthesis
                        plus our multilingual university knowledge engine. Add{' '}
                        <code>SARVAM_API_KEY</code> in server environment variables for Sarvam
                        Bulbul neural voice.
                      </p>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>

              {/* University Selector + Strict Language Selector */}
              <div className="mt-3 grid grid-cols-12 gap-2">
                <div className="col-span-7">
                  <label className="flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-[#6E5846] mb-1">
                    <Building2 size={11} className="text-[#9A7430]" />
                    {uiStrings.universityLabel}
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
                    {uiStrings.languageLabel}
                  </label>
                  <select
                    aria-label="Select voice language"
                    value={languageCode}
                    onChange={(e) => handleLanguageChange(e.target.value)}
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

              {/* Start / End Live Voice Call Bar */}
              <div className="mt-2.5 flex items-center justify-between gap-2">
                {!isCallActive ? (
                  <button
                    type="button"
                    disabled={isCallConnecting}
                    onClick={startLiveVoiceCall}
                    className="px-3.5 py-1.5 rounded-xl bg-[#4A2E1B] hover:bg-[#3A2212] disabled:opacity-60 text-[#E6C78B] text-[11px] font-semibold border border-[#4A2E1B] flex items-center gap-1.5 transition-all cursor-pointer shadow-xs"
                  >
                    <PhoneCall size={12} />
                    {isCallConnecting ? uiStrings.connectingMic : uiStrings.startCall}
                  </button>
                ) : (
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={toggleMicMute}
                      className={`px-3 py-1.5 rounded-xl text-[11px] font-semibold border flex items-center gap-1.5 cursor-pointer ${
                        isMicMuted
                          ? 'bg-[#FDF2F0] border-[#E5B8B0] text-[#8C2D19]'
                          : 'bg-[#EEF5E6] border-[#B6CFA0] text-[#355218]'
                      }`}
                    >
                      {isMicMuted ? <MicOff size={12} /> : <Mic size={12} />}
                      {isMicMuted ? uiStrings.unmuteMic : uiStrings.muteMic}
                    </button>

                    <button
                      type="button"
                      onClick={endLiveVoiceCall}
                      className="px-3 py-1.5 rounded-xl bg-[#8C2D19] hover:bg-[#6E2212] text-[#FFFDF9] text-[11px] font-semibold flex items-center gap-1 cursor-pointer"
                    >
                      <PhoneOff size={12} />
                      {uiStrings.endCall}
                    </button>
                  </div>
                )}

                <div className="flex items-center gap-1.5">
                  {isCallActive && (
                    <span className="px-2 py-1 rounded-lg bg-[#4A2E1B] text-[#E6C78B] font-mono text-[11px] font-bold">
                      {formatDuration(callDurationSec)}
                    </span>
                  )}
                  {isSpeaking && (
                    <button
                      type="button"
                      onClick={stopSpeaking}
                      className="px-2.5 py-1.5 rounded-xl bg-[#9A7430] text-[#FFFDF9] text-[11px] font-semibold flex items-center gap-1 cursor-pointer"
                    >
                      <Square size={10} fill="currentColor" />
                      Stop
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* Live Voice Call Interactive Overlay Card */}
            <AnimatePresence>
              {isCallActive && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className="bg-gradient-to-r from-[#3A2212] via-[#4A2E1B] to-[#3A2212] text-[#FAF6F0] px-4 py-3 border-b border-[#C69F59]/40"
                >
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="relative shrink-0">
                        <BuddyAvatar state={buddyState} size="sm" />
                        {isListening && !isMicMuted && (
                          <span className="absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full bg-emerald-400 border-2 border-[#3A2212] animate-ping" />
                        )}
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-bold text-[#E6C78B]">
                            Live Voice Call • {formatDuration(callDurationSec)}
                          </span>
                          <span className="text-[10px] px-1.5 py-0.5 rounded bg-[#FAF6F0]/10 text-[#FAF6F0]">
                            {supportedLanguages.find((l) => l.code === languageCode)?.nativeLabel}
                          </span>
                        </div>
                        <p className="text-[11px] text-[#DFD2C0] truncate mt-0.5">
                          {isMicMuted
                            ? uiStrings.micMutedBanner
                            : interimTranscript || statusLabel}
                        </p>
                      </div>
                    </div>

                    {/* Live Waveform / Speaking Bars */}
                    <div className="flex items-end gap-0.5 h-5 shrink-0">
                      {[0.55, 0.9, 1, 0.75, 0.5].map((scale, idx) => {
                        const activeHeight = isMicMuted
                          ? 4
                          : isListening
                          ? Math.max(4, Math.round((micLevel || 28) * 0.2 * scale))
                          : isSpeaking
                          ? Math.round(16 * scale)
                          : 5;
                        return (
                          <span
                            key={idx}
                            style={{ height: `${activeHeight}px` }}
                            className={`w-1 rounded-full transition-all duration-100 ${
                              isSpeaking
                                ? 'bg-[#E6C78B] animate-pulse'
                                : isListening && !isMicMuted
                                ? 'bg-emerald-400'
                                : 'bg-[#8C7561]'
                            }`}
                          />
                        );
                      })}
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Messages Area */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-[#FAF6F0]/70">
              {/* Language-Synced Counsellor Greeting Card */}
              <div className="rounded-2xl bg-[#FFFDF9] border border-[#E6D9C7] p-4 shadow-sm">
                <div className="flex items-start gap-3">
                  <BuddyAvatar state={buddyState} size="sm" />
                  <div className="min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <span className="flex items-center gap-1.5 text-[#4A2E1B] font-bold text-xs">
                        <Sparkles size={13} className="text-[#9A7430]" />
                        Buddy • {selectedUniversity?.shortName || 'UniBuddy'}
                      </span>
                      <button
                        type="button"
                        onClick={() => speakText(welcomeGreeting)}
                        className="text-[11px] font-semibold text-[#9A7430] hover:underline flex items-center gap-1 cursor-pointer"
                      >
                        <Volume2 size={12} /> Hear
                      </button>
                    </div>
                    <p className="text-xs font-medium text-[#2C1B10] mt-1.5 leading-relaxed">
                      &ldquo;{welcomeGreeting}&rdquo;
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
                      {isProcessingVoice ? 'Transcribing audio' : uiStrings.thinkingLabel}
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

            {/* Error or Single-Turn Voice Status Bar */}
            <AnimatePresence>
              {((isListening && !isCallActive) || voiceError) && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className="px-4 py-2.5 border-t border-[#E6D9C7] bg-[#F4EDE2]"
                >
                  {isListening && !isCallActive && (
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
                          {interimTranscript || uiStrings.listeningLabel}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => stopListening(false)}
                        className="text-[11px] font-bold text-[#8C2D19] shrink-0 cursor-pointer"
                      >
                        Send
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

            {/* Contextual Follow-Up Suggestions + Composer */}
            <div className="p-3.5 border-t border-[#EFE4D4] bg-[#FFFDF9] space-y-2.5">
              <div className="flex gap-1.5 overflow-x-auto pb-1">
                {suggestedPrompts.map((q) => (
                  <button
                    key={q}
                    type="button"
                    onClick={() => {
                      setFollowUpLanguage(languageCode);
                      sendMessage(q);
                    }}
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
                  title={isListening ? 'Stop & send voice' : uiStrings.listeningLabel}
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
                  placeholder={uiStrings.inputPlaceholder(selectedUniversity)}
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
