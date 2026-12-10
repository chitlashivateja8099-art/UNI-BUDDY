import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Award,
  BookOpen,
  Briefcase,
  Building2,
  Compass,
  FileCheck2,
  Heart,
  MapPin,
  Search,
  Sparkles,
  ArrowRight,
  Clock,
  Mic,
} from 'lucide-react';
import { apiRequest } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useAssistant } from '../context/AssistantContext';
import { CampusImage } from '../components/CampusImage';
import type { University } from '../types';

export function DashboardPage() {
  const { user, favorites, toggleFavorite } = useAuth();
  const {
    universities,
    selectedUniversity,
    selectedUniversitySlug,
    setSelectedUniversitySlug,
    openAssistantWithQuery,
    detectUniversityInText,
  } = useAssistant();
  const navigate = useNavigate();

  const [query, setQuery] = useState('');
  const [recentUnis, setRecentUnis] = useState<University[]>([]);
  const [favoriteUnis, setFavoriteUnis] = useState<University[]>([]);

  useEffect(() => {
    apiRequest<{ favorites: University[]; recentViews: University[] }>(
      '/api/universities/user/highlights'
    )
      .then((res) => {
        setFavoriteUnis(res.favorites || []);
        setRecentUnis(res.recentViews || []);
      })
      .catch(() => { });
  }, [favorites]);

  const matchingUniversities = query.trim()
    ? universities
      .filter(
        (u) =>
          u.name.toLowerCase().includes(query.toLowerCase()) ||
          u.shortName.toLowerCase().includes(query.toLowerCase()) ||
          u.state.toLowerCase().includes(query.toLowerCase()) ||
          u.city.toLowerCase().includes(query.toLowerCase())
      )
      .slice(0, 5)
    : [];

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = query.trim();
    if (!trimmed) return;

    const exactUni = universities.find(
      (u) =>
        u.name.toLowerCase() === trimmed.toLowerCase() ||
        u.shortName.toLowerCase() === trimmed.toLowerCase()
    );
    if (exactUni) {
      navigate(`/universities/${exactUni.slug}`);
      return;
    }

    const detected = detectUniversityInText(trimmed);
    const targetSlug = detected?.slug || selectedUniversitySlug || 'reva-university';
    openAssistantWithQuery(targetSlug, trimmed);
    setQuery('');
  };

  const quickAccessCards = [
    {
      title: 'Explore Universities',
      desc: 'Browse 12+ premier Indian campuses by state, courses, and ranking.',
      icon: Compass,
      accent: 'from-[#4A2E1B] to-[#6B4423]',
      onClick: () => navigate('/universities'),
    },
    {
      title: 'Admission Information',
      desc: 'Entrance exams, counselling rounds, and eligibility criteria.',
      icon: FileCheck2,
      accent: 'from-[#6B4423] to-[#8C5B32]',
      onClick: () =>
        openAssistantWithQuery(
          selectedUniversitySlug || 'reva-university',
          `What is the admission process and eligibility at ${selectedUniversity?.name || 'REVA University'}?`
        ),
    },
    {
      title: 'Courses and Programs',
      desc: 'B.Tech, B.Des, Law, Management, Sciences & Dual Degrees.',
      icon: BookOpen,
      accent: 'from-[#7A541C] to-[#9A7430]',
      onClick: () =>
        openAssistantWithQuery(
          selectedUniversitySlug || 'reva-university',
          `What courses and programs are available at ${selectedUniversity?.name || 'REVA University'}?`
        ),
    },
    {
      title: 'Fees and Scholarships',
      desc: 'Tuition fee slabs, merit waivers, and financial aid options.',
      icon: Award,
      accent: 'from-[#5C3A21] to-[#7D5030]',
      onClick: () =>
        openAssistantWithQuery(
          selectedUniversitySlug || 'reva-university',
          `Tell me about tuition fees and scholarships at ${selectedUniversity?.name || 'REVA University'}.`
        ),
    },
    {
      title: 'Campus Facilities',
      desc: 'Hostels, dining mess, libraries, labs, sports & transport.',
      icon: Building2,
      accent: 'from-[#4A2E1B] to-[#7A541C]',
      onClick: () =>
        openAssistantWithQuery(
          selectedUniversitySlug || 'reva-university',
          `What hostel and campus facilities does ${selectedUniversity?.name || 'REVA University'} offer?`
        ),
    },
    {
      title: 'Placement Information',
      desc: 'Recruiters, internships, career centres & package highlights.',
      icon: Briefcase,
      accent: 'from-[#6E492B] to-[#9A7430]',
      onClick: () =>
        openAssistantWithQuery(
          selectedUniversitySlug || 'reva-university',
          `How are placements and top recruiters at ${selectedUniversity?.name || 'REVA University'}?`
        ),
    },
  ];

  return (
    <div className="space-y-8">
      {/* Welcome Hero */}
      <motion.section
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35 }}
        className="relative rounded-3xl bg-gradient-to-br from-[#FFFDF9] via-[#FAF4EA] to-[#F3E8D8] border border-[#E2D4C0] shadow-warm p-6 sm:p-9 overflow-visible"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#4A2E1B] text-[#E6C78B] text-xs font-semibold">
            <Sparkles size={13} />
            Signed in as {user?.name} ({user?.role})
          </span>

          <div className="flex flex-wrap items-center gap-2 text-xs text-[#6E5846]">
            <span>Focused University:</span>
            <select
              value={selectedUniversitySlug}
              onChange={(e) => setSelectedUniversitySlug(e.target.value)}
              className="px-3 py-1.5 rounded-xl bg-[#FFFDF9] border border-[#D8C7B0] text-xs font-semibold text-[#2C1B10] focus:outline-none focus:border-[#9A7430]"
            >
              {universities.map((u) => (
                <option key={u.slug} value={u.slug}>
                  {u.name}
                </option>
              ))}
            </select>
            <Link
              to={`/maps/${selectedUniversitySlug || 'reva-university'}`}
              className="px-3 py-1.5 rounded-xl bg-[#9A7430] hover:bg-[#7A541C] text-[#FFFDF9] text-xs font-semibold inline-flex items-center gap-1 shadow-xs"
            >
              <MapPin size={12} />
              Campus Map
            </Link>
          </div>
        </div>

        <h1 className="font-editorial text-3xl sm:text-5xl font-bold text-[#2C1B10] tracking-tight">
          Welcome to UniBuddy!
        </h1>
        <p className="mt-2.5 text-sm sm:text-base text-[#5C4636] max-w-2xl leading-relaxed">
          Your intelligent companion for everything about universities, admissions, academics and
          campus life.
        </p>

        {/* Prominent Search Bar */}
        <div className="relative mt-6 max-w-3xl">
          <form onSubmit={handleSearchSubmit} className="relative flex items-center">
            <Search
              size={19}
              className="absolute left-4 text-[#8C7561] pointer-events-none"
            />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search for any university or ask your question..."
              className="w-full pl-12 pr-36 py-4 rounded-2xl bg-[#FFFDF9] border border-[#D8C7B0] text-sm sm:text-base text-[#2C1B10] placeholder:text-[#9E8A78] shadow-sm focus:outline-none focus:border-[#9A7430] focus:ring-2 focus:ring-[#9A7430]/15"
            />
            <button
              type="submit"
              className="absolute right-2 px-4 py-2.5 rounded-xl bg-[#4A2E1B] hover:bg-[#3A2212] text-[#FFFDF9] text-xs sm:text-sm font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <span>Ask Buddy</span>
              <ArrowRight size={14} />
            </button>
          </form>

          {/* Live Search Suggestions Dropdown */}
          {matchingUniversities.length > 0 && (
            <div className="absolute left-0 right-0 mt-2 bg-[#FFFDF9] border border-[#E2D4C0] rounded-2xl shadow-warm-lg p-2 z-20">
              <p className="px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[#8C7561]">
                Matching Universities
              </p>
              {matchingUniversities.map((u) => (
                <button
                  key={u.slug}
                  type="button"
                  onClick={() => {
                    setSelectedUniversitySlug(u.slug);
                    navigate(`/universities/${u.slug}`);
                    setQuery('');
                  }}
                  className="w-full px-3 py-2.5 rounded-xl hover:bg-[#FAF6F0] flex items-center justify-between text-left transition-colors cursor-pointer"
                >
                  <div>
                    <p className="text-sm font-semibold text-[#2C1B10]">{u.name}</p>
                    <p className="text-xs text-[#6E5846]">
                      {u.location}, {u.state}
                    </p>
                  </div>
                  <span className="text-xs font-semibold text-[#9A7430]">View Profile →</span>
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-2 text-xs text-[#6E5846]">
          <span className="inline-flex items-center gap-1 text-[#4A2E1B] font-medium">
            <Mic size={13} className="text-[#9A7430]" />
            Voice Tip:
          </span>
          <span>
            Tap the floating <strong>Buddy</strong> assistant at the bottom-right and say:{' '}
            <em className="text-[#4A2E1B]">
              &ldquo;Hey Buddy, tell me about scholarships at IIT Bombay.&rdquo;
            </em>
          </span>
        </div>
      </motion.section>

      {/* 6 Quick-Access Cards */}
      <section>
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="font-editorial text-2xl font-bold text-[#2C1B10]">
              Quick-Access Hub
            </h2>
            <p className="text-xs text-[#6E5846]">
              Instant pathways tailored to{' '}
              <strong className="text-[#4A2E1B]">
                {selectedUniversity?.name || 'your selected university'}
              </strong>
            </p>
          </div>
          <Link
            to="/compare"
            className="text-xs font-semibold text-[#9A7430] hover:underline flex items-center gap-1"
          >
            Compare Universities <ArrowRight size={13} />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
          {quickAccessCards.map((card, i) => (
            <motion.button
              key={card.title}
              type="button"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.04 }}
              onClick={card.onClick}
              className="group text-left rounded-2xl bg-[#FFFDF9] hover:bg-[#FAF5EC] border border-[#E6D9C7] hover:border-[#C69F59] p-5 shadow-warm transition-all cursor-pointer"
            >
              <div className="flex items-start justify-between gap-3">
                <div
                  className={`w-11 h-11 rounded-xl bg-gradient-to-br ${card.accent} text-[#E6C78B] flex items-center justify-center shadow-sm group-hover:scale-105 transition-transform`}
                >
                  <card.icon size={20} />
                </div>
                <ArrowRight
                  size={16}
                  className="text-[#B68D40] opacity-60 group-hover:opacity-100 group-hover:translate-x-0.5 transition-all"
                />
              </div>
              <h3 className="font-editorial text-xl font-bold text-[#2C1B10] mt-4">
                {card.title}
              </h3>
              <p className="text-xs text-[#6E5846] mt-1 leading-relaxed">{card.desc}</p>
            </motion.button>
          ))}
        </div>
      </section>

      {/* Selected University Campus Gallery Preview */}
      {selectedUniversity && (
        <section className="rounded-3xl bg-[#FFFDF9] border border-[#E6D9C7] p-6 shadow-warm">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <div>
              <h2 className="font-editorial text-2xl font-bold text-[#2C1B10]">
                {selectedUniversity.name} — Campus Showcase
              </h2>
              <p className="text-xs text-[#6E5846]">
                Authentic campus visuals for {selectedUniversity.shortName} ({selectedUniversity.location})
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <Link
                to={`/enquiries?university=${selectedUniversity.slug}`}
                className="px-3.5 py-2 rounded-xl bg-[#FAF6F0] hover:bg-[#F4EDE2] border border-[#C69F59] text-xs font-semibold text-[#4A2E1B]"
              >
                Book Counselling / Enquire
              </Link>
              <Link
                to={`/universities/${selectedUniversity.slug}`}
                className="px-3.5 py-2 rounded-xl bg-[#4A2E1B] hover:bg-[#3A2212] text-[#FFFDF9] text-xs font-semibold flex items-center gap-1"
              >
                Full Gallery &amp; Profile <ArrowRight size={13} />
              </Link>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {(selectedUniversity.gallery || []).slice(0, 4).map((photo) => (
              <Link
                key={photo.id}
                to={`/universities/${selectedUniversity.slug}`}
                className="group rounded-2xl overflow-hidden border border-[#EAE0D0] bg-[#FAF6F0] hover:border-[#C69F59] transition-all"
              >
                <div className="h-28 sm:h-32 overflow-hidden">
                  <CampusImage
                    src={photo.url}
                    alt={photo.title}
                    universityName={selectedUniversity.name}
                    category={photo.category}
                    className="w-full h-full group-hover:scale-105 transition-transform duration-300"
                  />
                </div>
                <div className="p-2.5">
                  <span className="text-[9px] font-bold uppercase tracking-wider text-[#9A7430]">
                    {photo.category}
                  </span>
                  <p className="text-xs font-semibold text-[#2C1B10] truncate mt-0.5">
                    {photo.title}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Recently Viewed & Favourite Universities */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <section className="rounded-3xl bg-[#FFFDF9] border border-[#E6D9C7] p-6 shadow-warm">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-editorial text-2xl font-bold text-[#2C1B10] flex items-center gap-2">
              <Heart size={19} className="text-[#9A7430] fill-[#9A7430]/20" />
              Favourite Universities
            </h2>
            <Link to="/universities" className="text-xs font-semibold text-[#9A7430] hover:underline">
              Browse all
            </Link>
          </div>
          {favoriteUnis.length === 0 ? (
            <div className="rounded-2xl bg-[#FAF6F0] border border-dashed border-[#D8C7B0] p-6 text-center">
              <p className="text-xs text-[#6E5846]">
                No favourite universities saved yet. Tap the heart icon on any campus to save it here.
              </p>
            </div>
          ) : (
            <div className="space-y-2.5">
              {favoriteUnis.map((u) => (
                <div
                  key={u.slug}
                  className="flex items-center justify-between gap-3 p-3.5 rounded-2xl bg-[#FAF6F0] border border-[#EAE0D0]"
                >
                  <Link to={`/universities/${u.slug}`} className="min-w-0 flex-1">
                    <p className="text-sm font-bold text-[#2C1B10] truncate hover:text-[#9A7430]">
                      {u.name}
                    </p>
                    <p className="text-xs text-[#6E5846] flex items-center gap-1 mt-0.5">
                      <MapPin size={11} />
                      {u.location}, {u.state}
                    </p>
                  </Link>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => openAssistantWithQuery(u.slug)}
                      className="px-2.5 py-1.5 rounded-xl bg-[#4A2E1B] text-[#FFFDF9] text-[11px] font-semibold cursor-pointer"
                    >
                      Ask AI
                    </button>
                    <button
                      type="button"
                      onClick={() => toggleFavorite(u.slug)}
                      aria-label={`Remove ${u.name} from favorites`}
                      className="p-1.5 rounded-xl bg-[#FFFDF9] border border-[#E2D4C0] text-[#9A7430] cursor-pointer"
                    >
                      <Heart size={14} className="fill-[#9A7430]" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="rounded-3xl bg-[#FFFDF9] border border-[#E6D9C7] p-6 shadow-warm">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-editorial text-2xl font-bold text-[#2C1B10] flex items-center gap-2">
              <Clock size={19} className="text-[#9A7430]" />
              Recently Viewed
            </h2>
            <Link to="/faqs" className="text-xs font-semibold text-[#9A7430] hover:underline">
              Explore FAQs
            </Link>
          </div>
          {recentUnis.length === 0 ? (
            <div className="rounded-2xl bg-[#FAF6F0] border border-dashed border-[#D8C7B0] p-6 text-center">
              <p className="text-xs text-[#6E5846]">
                Universities you inspect will appear here for quick return access.
              </p>
            </div>
          ) : (
            <div className="space-y-2.5">
              {recentUnis.map((u) => (
                <Link
                  key={u.slug}
                  to={`/universities/${u.slug}`}
                  className="flex items-center justify-between gap-3 p-3.5 rounded-2xl bg-[#FAF6F0] hover:bg-[#F4EDE2] border border-[#EAE0D0] transition-colors"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-[#2C1B10] truncate">{u.name}</p>
                    <p className="text-xs text-[#6E5846] truncate">
                      {u.type} • {u.state}
                    </p>
                  </div>
                  <span className="text-xs font-semibold text-[#9A7430] shrink-0">Open →</span>
                </Link>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
