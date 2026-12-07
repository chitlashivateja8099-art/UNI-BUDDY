import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Bot,
  CheckCircle2,
  ChevronDown,
  HelpCircle,
  MessageSquarePlus,
  Search,
  Send,
} from 'lucide-react';
import { apiRequest } from '../services/api';
import { useAssistant } from '../context/AssistantContext';
import type { FaqItem, UserQuestion } from '../types';

const DEFAULT_CATEGORIES = [
  'Admissions',
  'Academics',
  'Fees',
  'Scholarships',
  'Examinations',
  'Hostel',
  'Transportation',
  'Placements',
  'Campus facilities',
];

export function FaqPage() {
  const [searchParams] = useSearchParams();
  const { universities, openAssistantWithQuery, selectedUniversitySlug } = useAssistant();

  const [faqs, setFaqs] = useState<FaqItem[]>([]);
  const [categories, setCategories] = useState<string[]>(DEFAULT_CATEGORIES);
  const [selectedUni, setSelectedUni] = useState<string>(
    searchParams.get('university') || 'all'
  );
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [search, setSearch] = useState<string>('');
  const [openIds, setOpenIds] = useState<Record<string, boolean>>({});
  const [loading, setLoading] = useState<boolean>(true);

  // Submit unanswered question state
  const [qUniversity, setQUniversity] = useState<string>(
    selectedUniversitySlug || 'reva-university'
  );
  const [qCategory, setQCategory] = useState<string>('Admissions');
  const [qText, setQText] = useState<string>('');
  const [qSubmitting, setQSubmitting] = useState<boolean>(false);
  const [qSuccess, setQSuccess] = useState<string>('');
  const [qError, setQError] = useState<string>('');
  const [submittedQuestions, setSubmittedQuestions] = useState<UserQuestion[]>([]);

  useEffect(() => {
    setLoading(true);
    const params = new URLSearchParams();
    if (selectedUni !== 'all') params.set('university', selectedUni);
    if (selectedCategory !== 'All') params.set('category', selectedCategory);
    if (search.trim()) params.set('q', search.trim());

    apiRequest<{ faqs: FaqItem[]; categories: string[] }>(`/api/faqs?${params.toString()}`)
      .then((res) => {
        setFaqs(res.faqs || []);
        if (res.categories?.length) setCategories(res.categories);
      })
      .finally(() => setLoading(false));
  }, [selectedUni, selectedCategory, search]);

  useEffect(() => {
    apiRequest<{ questions: UserQuestion[] }>('/api/faqs/questions')
      .then((res) => setSubmittedQuestions(res.questions || []))
      .catch(() => {});
  }, []);

  const toggleFaq = (id: string) => {
    setOpenIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleSubmitQuestion = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!qText.trim()) return;
    setQSubmitting(true);
    setQSuccess('');
    setQError('');
    try {
      const res = await apiRequest<{ question: UserQuestion }>('/api/faqs/questions', {
        method: 'POST',
        body: JSON.stringify({
          universitySlug: qUniversity,
          category: qCategory,
          question: qText.trim(),
        }),
      });
      setSubmittedQuestions((prev) => [res.question, ...prev]);
      setQText('');
      setQSuccess('Your question has been logged for review. You can also ask UniBuddy AI immediately!');
    } catch (err) {
      setQError(err instanceof Error ? err.message : 'Unable to submit question.');
    } finally {
      setQSubmitting(false);
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <span className="text-xs font-bold uppercase tracking-[0.15em] text-[#9A7430]">
          Knowledge Repository
        </span>
        <h1 className="font-editorial text-3xl sm:text-4xl font-bold text-[#2C1B10] mt-1">
          University FAQ Assistant
        </h1>
        <p className="text-sm text-[#6E5846] mt-1">
          Browse categorized FAQs across universities, expand answers, ask AI for deeper guidance,
          or submit new questions.
        </p>
      </div>

      {/* Search & University Selector */}
      <div className="rounded-2xl bg-[#FFFDF9] border border-[#E6D9C7] p-4 shadow-warm space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          <div className="md:col-span-7 relative">
            <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#8C7561]" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search questions (e.g., scholarship, hostel, entrance exam, attendance)..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#FAF6F0] border border-[#E2D5C3] text-sm text-[#2C1B10] focus:outline-none focus:border-[#9A7430]"
            />
          </div>

          <div className="md:col-span-5">
            <select
              value={selectedUni}
              onChange={(e) => setSelectedUni(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF6F0] border border-[#E2D5C3] text-xs sm:text-sm font-semibold text-[#2C1B10] focus:outline-none focus:border-[#9A7430]"
            >
              <option value="all">All Universities ({universities.length})</option>
              {universities.map((u) => (
                <option key={u.slug} value={u.slug}>
                  {u.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* 9 Category Filter Pills */}
        <div className="flex flex-wrap gap-2">
          {['All', ...categories].map((cat) => {
            const active = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition-all cursor-pointer ${
                  active
                    ? 'bg-[#4A2E1B] border-[#4A2E1B] text-[#FFFDF9]'
                    : 'bg-[#FAF6F0] border-[#E2D5C3] text-[#5C3A21] hover:border-[#B68D40]'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>
      </div>

      {/* FAQ Accordion List */}
      <section className="space-y-3">
        {loading ? (
          <div className="space-y-3">
            {[1, 2, 3].map((n) => (
              <div
                key={n}
                className="h-20 rounded-2xl bg-[#F4EDE2] animate-pulse border border-[#E6D9C7]"
              />
            ))}
          </div>
        ) : faqs.length === 0 ? (
          <div className="rounded-3xl bg-[#FFFDF9] border border-[#E6D9C7] p-8 text-center">
            <HelpCircle size={28} className="mx-auto text-[#B68D40] mb-2" />
            <h3 className="font-editorial text-2xl font-bold text-[#2C1B10]">
              No Matching FAQs Found
            </h3>
            <p className="text-xs text-[#6E5846] mt-1">
              Ask UniBuddy AI directly or submit your question below!
            </p>
            {search.trim() && (
              <button
                type="button"
                onClick={() =>
                  openAssistantWithQuery(
                    selectedUni !== 'all' ? selectedUni : selectedUniversitySlug,
                    search
                  )
                }
                className="mt-4 px-4 py-2 rounded-xl bg-[#4A2E1B] text-[#FFFDF9] text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Bot size={14} className="text-[#E6C78B]" />
                Ask UniBuddy AI: &ldquo;{search}&rdquo;
              </button>
            )}
          </div>
        ) : (
          faqs.map((faq) => {
            const isOpen = Boolean(openIds[faq.id]);
            return (
              <div
                key={faq.id}
                className="rounded-2xl bg-[#FFFDF9] border border-[#E6D9C7] shadow-sm overflow-hidden"
              >
                <button
                  type="button"
                  onClick={() => toggleFaq(faq.id)}
                  className="w-full px-5 py-4 text-left flex items-center justify-between gap-4 hover:bg-[#FAF6F0]/60 transition-colors cursor-pointer"
                >
                  <div>
                    <div className="flex flex-wrap items-center gap-2 mb-1">
                      <span className="px-2.5 py-0.5 rounded-full bg-[#F4EDE2] text-[#6B4423] text-[10px] font-bold">
                        {faq.universityName}
                      </span>
                      <span className="text-[10px] font-bold uppercase tracking-wider text-[#9A7430]">
                        {faq.category}
                      </span>
                    </div>
                    <p className="text-sm font-semibold text-[#2C1B10]">{faq.question}</p>
                  </div>
                  <ChevronDown
                    size={17}
                    className={`text-[#6E5846] shrink-0 transition-transform duration-200 ${
                      isOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>

                <AnimatePresence>
                  {isOpen && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      className="px-5 pb-4 pt-3 border-t border-[#EFE4D4] bg-[#FAF6F0]/50"
                    >
                      <p className="text-xs sm:text-sm text-[#4A2E1B] leading-relaxed">
                        {faq.answer}
                      </p>
                      <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                        <span className="text-[11px] text-[#8C7561]">
                          Sample/Reference FAQ — confirm latest circulars on university portal
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            openAssistantWithQuery(faq.universitySlug, faq.question)
                          }
                          className="text-xs font-semibold text-[#9A7430] hover:text-[#4A2E1B] inline-flex items-center gap-1 cursor-pointer"
                        >
                          <Bot size={14} /> Ask AI Follow-Up
                        </button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })
        )}
      </section>

      {/* Submit Unanswered Question */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <form
          onSubmit={handleSubmitQuestion}
          className="lg:col-span-7 rounded-3xl bg-[#FFFDF9] border border-[#E6D9C7] p-6 shadow-warm space-y-4"
        >
          <div className="flex items-center gap-2">
            <MessageSquarePlus size={19} className="text-[#9A7430]" />
            <h2 className="font-editorial text-2xl font-bold text-[#2C1B10]">
              Submit an Unanswered Question
            </h2>
          </div>
          <p className="text-xs text-[#6E5846]">
            Couldn&apos;t find what you needed? Submit your question to our database so it can be
            reviewed and added to the official FAQ repository.
          </p>

          {qSuccess && (
            <div className="rounded-xl bg-[#F4F7EE] border border-[#C6D4AE] p-3 text-xs text-[#3D5220] flex items-center gap-2">
              <CheckCircle2 size={15} className="shrink-0" />
              <span>{qSuccess}</span>
            </div>
          )}
          {qError && (
            <div className="rounded-xl bg-[#FDF2F0] border border-[#E5B8B0] p-3 text-xs text-[#8C2D19]">
              {qError}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-[#4A2E1B] mb-1">University</label>
              <select
                value={qUniversity}
                onChange={(e) => setQUniversity(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl bg-[#FAF6F0] border border-[#E2D5C3] text-xs font-semibold text-[#2C1B10]"
              >
                {universities.map((u) => (
                  <option key={u.slug} value={u.slug}>
                    {u.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#4A2E1B] mb-1">Category</label>
              <select
                value={qCategory}
                onChange={(e) => setQCategory(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl bg-[#FAF6F0] border border-[#E2D5C3] text-xs font-semibold text-[#2C1B10]"
              >
                {categories.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#4A2E1B] mb-1">
              Your Question
            </label>
            <textarea
              rows={3}
              required
              value={qText}
              onChange={(e) => setQText(e.target.value)}
              placeholder="e.g., Does REVA University offer shuttle buses from Whitefield at 7 AM?"
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF6F0] border border-[#E2D5C3] text-sm text-[#2C1B10] focus:outline-none focus:border-[#9A7430]"
            />
          </div>

          <button
            type="submit"
            disabled={qSubmitting}
            className="px-5 py-2.5 rounded-xl bg-[#4A2E1B] hover:bg-[#3A2212] text-[#FFFDF9] text-xs font-semibold inline-flex items-center gap-2 cursor-pointer"
          >
            <Send size={14} />
            {qSubmitting ? 'Submitting...' : 'Submit Question'}
          </button>
        </form>

        <div className="lg:col-span-5 rounded-3xl bg-[#FFFDF9] border border-[#E6D9C7] p-6 shadow-warm">
          <h3 className="font-editorial text-xl font-bold text-[#2C1B10] mb-3">
            Recently Submitted Questions
          </h3>
          {submittedQuestions.length === 0 ? (
            <p className="text-xs text-[#6E5846] py-6 text-center bg-[#FAF6F0] rounded-2xl border border-dashed border-[#D8C7B0]">
              No community questions submitted yet. Be the first to ask!
            </p>
          ) : (
            <div className="space-y-2.5 max-h-72 overflow-y-auto pr-1">
              {submittedQuestions.map((item) => (
                <div
                  key={item.id}
                  className="p-3 rounded-2xl bg-[#FAF6F0] border border-[#EAE0D0]"
                >
                  <div className="flex items-center justify-between gap-2 text-[10px] font-bold text-[#9A7430]">
                    <span>
                      {item.universityName} • {item.category}
                    </span>
                    <span className="px-2 py-0.5 rounded-full bg-[#F4EDE2] text-[#5C3A21]">
                      {item.status}
                    </span>
                  </div>
                  <p className="text-xs font-semibold text-[#2C1B10] mt-1">{item.question}</p>
                  <p className="text-[10px] text-[#8C7561] mt-1">Asked by {item.userName}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
