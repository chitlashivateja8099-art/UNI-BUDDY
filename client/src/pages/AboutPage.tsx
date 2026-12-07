import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Cpu,
  Database,
  ShieldCheck,
  Sparkles,
  Star,
  Send,
  Volume2,
} from 'lucide-react';
import { apiRequest } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useAssistant } from '../context/AssistantContext';
import type { FeedbackItem } from '../types';

export function AboutPage() {
  const { systemStatus } = useAuth();
  const { universities } = useAssistant();

  const [feedbackList, setFeedbackList] = useState<FeedbackItem[]>([]);
  const [stats, setStats] = useState<{ total: number; averageRating: number }>({
    total: 0,
    averageRating: 0,
  });
  const [rating, setRating] = useState(5);
  const [uniSlug, setUniSlug] = useState('');
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [notice, setNotice] = useState('');

  useEffect(() => {
    apiRequest<{
      feedback: FeedbackItem[];
      stats: { total: number; averageRating: number };
    }>('/api/feedback')
      .then((res) => {
        setFeedbackList(res.feedback || []);
        setStats(res.stats);
      })
      .catch(() => {});
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!comment.trim()) return;
    setSubmitting(true);
    setNotice('');
    try {
      const res = await apiRequest<{ feedback: FeedbackItem }>('/api/feedback', {
        method: 'POST',
        body: JSON.stringify({
          rating,
          universitySlug: uniSlug || null,
          comment: comment.trim(),
        }),
      });
      setFeedbackList((prev) => [res.feedback, ...prev]);
      setStats((prev) => ({
        total: prev.total + 1,
        averageRating: Number(
          (((prev.averageRating * prev.total) + rating) / (prev.total + 1)).toFixed(1)
        ),
      }));
      setComment('');
      setNotice('Thank you! Your feedback has been saved.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* About Hero */}
      <section className="rounded-3xl bg-gradient-to-br from-[#FFFDF9] to-[#F4EDE2] border border-[#E2D4C0] p-7 sm:p-9 shadow-warm">
        <span className="text-xs font-bold uppercase tracking-[0.15em] text-[#9A7430]">
          About UniBuddy
        </span>
        <h1 className="font-editorial text-3xl sm:text-4xl font-bold text-[#2C1B10] mt-1">
          Transparent, University-Scoped Academic Guidance
        </h1>
        <p className="text-sm text-[#4A2E1B] mt-3 max-w-3xl leading-relaxed">
          UniBuddy is a full-stack AI university FAQ and voice assistant designed for students,
          parents, and applicants across India. Every campus profile keeps admissions, fees,
          scholarships, hostels, and placements strictly isolated to the selected university so you
          never receive mixed or misleading answers.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-6">
          {[
            {
              icon: Cpu,
              title: 'Sarvam AI Voice & Chat',
              value: systemStatus?.sarvamConfigured
                ? 'Sarvam AI Live'
                : systemStatus?.geminiConfigured
                ? 'Gemini Live (Sarvam Key Missing)'
                : 'Demo Knowledge + Browser Speech',
              desc: systemStatus?.sarvamConfigured
                ? `STT: ${systemStatus.sttModel} • TTS: ${systemStatus.ttsModel} (${systemStatus.speaker})`
                : 'Add SARVAM_API_KEY in server/.env for live Sarvam multilingual voice & Bulbul TTS.',
            },
            {
              icon: ShieldCheck,
              title: 'Authentication',
              value: systemStatus?.firebaseConfigured ? 'Firebase Auth Live' : 'Local SQLite Auth',
              desc: systemStatus?.firebaseConfigured
                ? 'Firebase ID token verification active.'
                : 'Add Firebase keys in .env files for cloud OAuth.',
            },
            {
              icon: Database,
              title: 'Database & Voice',
              value: `SQLite (${systemStatus?.universitiesCount || 12} Campuses)`,
              desc: 'Persistent chat, favorites, FAQs & Web Speech Voice Assistant.',
            },
          ].map((item) => (
            <div
              key={item.title}
              className="rounded-2xl bg-[#FFFDF9] border border-[#E6D9C7] p-4"
            >
              <item.icon size={18} className="text-[#9A7430] mb-2" />
              <p className="text-[11px] font-bold uppercase tracking-wider text-[#8C7561]">
                {item.title}
              </p>
              <p className="text-sm font-bold text-[#2C1B10] mt-0.5">{item.value}</p>
              <p className="text-xs text-[#6E5846] mt-1">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Configuration Guide */}
      <section className="rounded-3xl bg-[#FFFDF9] border border-[#E6D9C7] p-6 sm:p-7 shadow-warm">
        <h2 className="font-editorial text-2xl font-bold text-[#2C1B10] flex items-center gap-2">
          <Sparkles size={19} className="text-[#9A7430]" />
          Enabling Live Sarvam AI Voice Agent &amp; Firebase Auth
        </h2>
        <p className="text-xs sm:text-sm text-[#6E5846] mt-1">
          API keys stay strictly in environment variables on the server and are never exposed in
          frontend bundles.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
          <div className="rounded-2xl bg-[#FAF6F0] border border-[#EAE0D0] p-4">
            <h3 className="text-sm font-bold text-[#2C1B10] mb-1.5">
              1. Backend Sarvam AI &amp; Gemini (`server/.env`)
            </h3>
            <pre className="text-xs bg-[#2C1B10] text-[#FAF6F0] p-3 rounded-xl overflow-x-auto">
{`PORT=5000
JWT_SECRET=your-secret-key
SARVAM_API_KEY=your_sarvam_subscription_key
SARVAM_CHAT_MODEL=sarvam-105b-conversations
SARVAM_STT_MODEL=saaras:v4
SARVAM_TTS_MODEL=bulbul:v3
SARVAM_TTS_SPEAKER=priya`}
            </pre>
          </div>
          <div className="rounded-2xl bg-[#FAF6F0] border border-[#EAE0D0] p-4">
            <h3 className="text-sm font-bold text-[#2C1B10] mb-1.5">
              2. Optional Firebase Auth (`client/.env`)
            </h3>
            <pre className="text-xs bg-[#2C1B10] text-[#FAF6F0] p-3 rounded-xl overflow-x-auto">
{`VITE_FIREBASE_API_KEY=...
VITE_FIREBASE_AUTH_DOMAIN=...
VITE_FIREBASE_PROJECT_ID=...
VITE_FIREBASE_APP_ID=...`}
            </pre>
          </div>
        </div>

        <div className="mt-4 flex items-center gap-2 text-xs text-[#4A2E1B] bg-[#FAF6F0] border border-[#EAE0D0] rounded-xl px-4 py-3">
          <Volume2 size={16} className="text-[#9A7430] shrink-0" />
          <span>
            <strong>Voice Assistant Tip:</strong> Works natively in Chromium/Edge/Safari via Web
            Speech API. Click the mic in the right-hand AI panel and speak naturally!
          </span>
        </div>
      </section>

      {/* Feedback & Ratings */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-5 rounded-3xl bg-[#FFFDF9] border border-[#E6D9C7] p-6 shadow-warm space-y-4"
        >
          <h2 className="font-editorial text-2xl font-bold text-[#2C1B10]">
            Rate & Share Feedback
          </h2>

          {notice && (
            <div className="rounded-xl bg-[#F4F7EE] border border-[#C6D4AE] p-3 text-xs text-[#3D5220] flex items-center gap-2">
              <CheckCircle2 size={15} />
              <span>{notice}</span>
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-[#4A2E1B] mb-1.5">
              Your Rating
            </label>
            <div className="flex items-center gap-1.5">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setRating(star)}
                  className="p-1 cursor-pointer"
                  aria-label={`Rate ${star} stars`}
                >
                  <Star
                    size={22}
                    className={
                      star <= rating
                        ? 'text-[#B68D40] fill-[#B68D40]'
                        : 'text-[#D8C7B0]'
                    }
                  />
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#4A2E1B] mb-1">
              University (Optional)
            </label>
            <select
              value={uniSlug}
              onChange={(e) => setUniSlug(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl bg-[#FAF6F0] border border-[#E2D5C3] text-xs font-semibold text-[#2C1B10]"
            >
              <option value="">General UniBuddy Experience</option>
              {universities.map((u) => (
                <option key={u.slug} value={u.slug}>
                  {u.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#4A2E1B] mb-1">
              Comments
            </label>
            <textarea
              rows={3}
              required
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="How helpful was UniBuddy for your university research?"
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF6F0] border border-[#E2D5C3] text-sm text-[#2C1B10] focus:outline-none focus:border-[#9A7430]"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="px-5 py-2.5 rounded-xl bg-[#4A2E1B] hover:bg-[#3A2212] text-[#FFFDF9] text-xs font-semibold inline-flex items-center gap-2 cursor-pointer"
          >
            <Send size={14} />
            {submitting ? 'Submitting...' : 'Submit Feedback'}
          </button>
        </form>

        <div className="lg:col-span-7 rounded-3xl bg-[#FFFDF9] border border-[#E6D9C7] p-6 shadow-warm">
          <div className="flex items-center justify-between gap-3 mb-4">
            <h3 className="font-editorial text-2xl font-bold text-[#2C1B10]">
              Community Reviews
            </h3>
            <div className="px-3 py-1 rounded-full bg-[#FAF6F0] border border-[#E2D5C3] text-xs font-bold text-[#4A2E1B] flex items-center gap-1.5">
              <Star size={13} className="text-[#B68D40] fill-[#B68D40]" />
              {stats.averageRating} / 5 ({stats.total} reviews)
            </div>
          </div>

          <div className="space-y-3 max-h-96 overflow-y-auto pr-1">
            {feedbackList.map((fb) => (
              <div
                key={fb.id}
                className="p-4 rounded-2xl bg-[#FAF6F0] border border-[#EAE0D0]"
              >
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <p className="text-xs font-bold text-[#2C1B10]">
                      {fb.userName}{' '}
                      <span className="font-normal text-[#6E5846]">({fb.userRole})</span>
                    </p>
                    {fb.universityName && (
                      <p className="text-[11px] font-semibold text-[#9A7430]">
                        {fb.universityName}
                      </p>
                    )}
                  </div>
                  <div className="flex items-center gap-0.5">
                    {Array.from({ length: fb.rating }).map((_, i) => (
                      <Star
                        key={i}
                        size={13}
                        className="text-[#B68D40] fill-[#B68D40]"
                      />
                    ))}
                  </div>
                </div>
                <p className="text-xs sm:text-sm text-[#4A2E1B] mt-2 leading-relaxed">
                  {fb.comment}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
