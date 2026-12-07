import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { apiRequest } from '../services/api';
import { useAuth } from './AuthContext';
import type {
  ChatMessage,
  LanguageOption,
  MapAction,
  SuggestedLink,
  SystemStatus,
  University,
} from '../types';

export const DEFAULT_LANGUAGES: LanguageOption[] = [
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

interface AssistantContextValue {
  universities: University[];
  refreshUniversities: () => Promise<void>;
  selectedUniversitySlug: string;
  selectedUniversity: University | null;
  setSelectedUniversitySlug: (slug: string) => void;
  languageCode: string;
  setLanguageCode: (code: string) => void;
  supportedLanguages: LanguageOption[];
  messages: ChatMessage[];
  isPanelOpen: boolean;
  setIsPanelOpen: (open: boolean) => void;
  isTyping: boolean;
  aiStatus: SystemStatus | null;
  latestMapAction: MapAction | null;
  clearMapAction: () => void;
  sendMessage: (
    text: string,
    options?: { autoDetectUniversity?: boolean; overrideSlug?: string; overrideLanguage?: string }
  ) => Promise<ChatMessage | null>;
  clearConversation: () => Promise<void>;
  openAssistantWithQuery: (slug: string | null, prompt?: string) => void;
  detectUniversityInText: (text: string) => University | null;
}

const AssistantContext = createContext<AssistantContextValue | null>(null);

export function AssistantProvider({ children }: { children: React.ReactNode }) {
  const { user, systemStatus } = useAuth();
  const [universities, setUniversities] = useState<University[]>([]);
  const [selectedUniversitySlug, setSelectedUniversitySlug] = useState<string>('reva-university');
  const [languageCode, setLanguageCode] = useState<string>('en-IN');
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isPanelOpen, setIsPanelOpen] = useState<boolean>(false);
  const [isTyping, setIsTyping] = useState<boolean>(false);
  const [aiStatus, setAiStatus] = useState<SystemStatus | null>(systemStatus);
  const [latestMapAction, setLatestMapAction] = useState<MapAction | null>(null);

  useEffect(() => {
    if (systemStatus) setAiStatus(systemStatus);
  }, [systemStatus]);

  const refreshUniversities = useCallback(async () => {
    try {
      const res = await apiRequest<{ universities: University[] }>('/api/universities');
      setUniversities(res.universities);
    } catch {
      // ignore transient fetch errors
    }
  }, []);

  useEffect(() => {
    refreshUniversities();
  }, [refreshUniversities]);

  useEffect(() => {
    if (user?.preferredUniversitySlug) {
      setSelectedUniversitySlug(user.preferredUniversitySlug);
    }
  }, [user?.preferredUniversitySlug]);

  const loadHistory = useCallback(
    async (slug: string) => {
      if (!user) {
        setMessages([]);
        return;
      }
      try {
        const query = slug ? `?universitySlug=${encodeURIComponent(slug)}` : '';
        const res = await apiRequest<{ messages: ChatMessage[]; aiStatus: SystemStatus }>(`/api/chat${query}`);
        setMessages(res.messages || []);
        if (res.aiStatus) setAiStatus((prev) => ({ ...(prev || {}), ...res.aiStatus }));
      } catch {
        setMessages([]);
      }
    },
    [user]
  );

  useEffect(() => {
    loadHistory(selectedUniversitySlug);
  }, [selectedUniversitySlug, loadHistory]);

  const detectUniversityInText = useCallback(
    (text: string): University | null => {
      const lower = text.toLowerCase();
      for (const u of universities) {
        const nameLower = u.name.toLowerCase();
        const shortLower = u.shortName.toLowerCase();
        const slugPhrase = u.slug.replace(/-/g, ' ');
        if (
          lower.includes(nameLower) ||
          lower.includes(slugPhrase) ||
          new RegExp(`\\b${shortLower.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i').test(lower)
        ) {
          return u;
        }
      }
      return null;
    },
    [universities]
  );

  const sendMessage = async (
    text: string,
    options: {
      autoDetectUniversity?: boolean;
      overrideSlug?: string;
      overrideLanguage?: string;
    } = {}
  ): Promise<ChatMessage | null> => {
    const trimmed = text.trim();
    if (!trimmed || !user) return null;

    let targetSlug = options.overrideSlug !== undefined ? options.overrideSlug : selectedUniversitySlug;
    const targetLang = options.overrideLanguage || languageCode;

    if (options.autoDetectUniversity) {
      const isCompare = /\b(compare|versus|vs\.?|difference)\b/i.test(trimmed);
      const matched = detectUniversityInText(trimmed);
      if (!isCompare && matched && matched.slug !== targetSlug) {
        targetSlug = matched.slug;
        setSelectedUniversitySlug(matched.slug);
      }
    }

    const optimisticUserMsg: ChatMessage = {
      id: `temp_${Date.now()}`,
      universitySlug: targetSlug || null,
      role: 'user',
      content: trimmed,
      aiMode: aiStatus?.mode || 'demo',
      createdAt: new Date().toISOString(),
    };

    setMessages((prev) => [...prev, optimisticUserMsg]);
    setIsTyping(true);
    setIsPanelOpen(true);

    try {
      const res = await apiRequest<{
        userMessage: ChatMessage;
        assistantMessage: ChatMessage;
        mapAction?: MapAction | null;
        suggestedLinks?: SuggestedLink[];
        aiStatus: SystemStatus;
      }>('/api/chat', {
        method: 'POST',
        body: JSON.stringify({
          message: trimmed,
          universitySlug: targetSlug,
          languageCode: targetLang,
        }),
      });

      const enrichedAssistant: ChatMessage = {
        ...res.assistantMessage,
        suggestedLinks: res.suggestedLinks || [],
      };

      setMessages((prev) => [
        ...prev.filter((m) => m.id !== optimisticUserMsg.id),
        res.userMessage,
        enrichedAssistant,
      ]);
      if (res.mapAction) {
        setLatestMapAction(res.mapAction);
      }
      if (res.aiStatus) {
        setAiStatus((prev) => ({ ...(prev || {}), ...res.aiStatus }));
      }
      return enrichedAssistant;
    } catch (err) {
      const errorMsg: ChatMessage = {
        id: `err_${Date.now()}`,
        universitySlug: targetSlug || null,
        role: 'assistant',
        content:
          err instanceof Error
            ? `Sorry, I ran into an issue: ${err.message}`
            : 'Sorry, I could not reach Buddy right now.',
        aiMode: 'demo',
        createdAt: new Date().toISOString(),
      };
      setMessages((prev) => [...prev, errorMsg]);
      return null;
    } finally {
      setIsTyping(false);
    }
  };

  const clearConversation = async () => {
    if (!user) return;
    const query = selectedUniversitySlug
      ? `?universitySlug=${encodeURIComponent(selectedUniversitySlug)}`
      : '';
    await apiRequest(`/api/chat${query}`, { method: 'DELETE' });
    setMessages([]);
  };

  const openAssistantWithQuery = (slug: string | null, prompt?: string) => {
    if (slug !== null && slug !== selectedUniversitySlug) {
      setSelectedUniversitySlug(slug);
    }
    setIsPanelOpen(true);
    if (prompt && prompt.trim()) {
      setTimeout(() => {
        sendMessage(prompt, { overrideSlug: slug ?? selectedUniversitySlug });
      }, 60);
    }
  };

  const clearMapAction = useCallback(() => setLatestMapAction(null), []);

  const selectedUniversity =
    universities.find((u) => u.slug === selectedUniversitySlug) || null;
  const supportedLanguages = aiStatus?.supportedLanguages || DEFAULT_LANGUAGES;

  return (
    <AssistantContext.Provider
      value={{
        universities,
        refreshUniversities,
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
        clearMapAction,
        sendMessage,
        clearConversation,
        openAssistantWithQuery,
        detectUniversityInText,
      }}
    >
      {children}
    </AssistantContext.Provider>
  );
}

export function useAssistant() {
  const ctx = useContext(AssistantContext);
  if (!ctx) throw new Error('useAssistant must be used inside AssistantProvider');
  return ctx;
}
