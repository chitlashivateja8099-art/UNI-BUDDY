import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Bot,
  GitCompare,
  Heart,
  MapPin,
  Plus,
  Search,
  SlidersHorizontal,
  Building2,
} from 'lucide-react';
import { apiRequest } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useAssistant } from '../context/AssistantContext';
import { AddCollegeModal } from '../components/AddCollegeModal';
import { CampusImage } from '../components/CampusImage';
import type { University } from '../types';

export function ExploreUniversitiesPage() {
  const { favorites, toggleFavorite } = useAuth();
  const { openAssistantWithQuery, setSelectedUniversitySlug, refreshUniversities } = useAssistant();
  const navigate = useNavigate();

  const [universities, setUniversities] = useState<University[]>([]);
  const [states, setStates] = useState<string[]>([]);
  const [types, setTypes] = useState<string[]>([]);
  const [search, setSearch] = useState('');
  const [selectedState, setSelectedState] = useState('All');
  const [selectedType, setSelectedType] = useState('All');
  const [loading, setLoading] = useState(true);
  const [compareSelection, setCompareSelection] = useState<string[]>([]);
  const [addOpen, setAddOpen] = useState(false);

  useEffect(() => {
    setLoading(true);
    const params = new URLSearchParams();
    if (search.trim()) params.set('q', search.trim());
    if (selectedState !== 'All') params.set('state', selectedState);
    if (selectedType !== 'All') params.set('type', selectedType);

    apiRequest<{
      universities: University[];
      filters: { states: string[]; types: string[] };
    }>(`/api/universities?${params.toString()}`)
      .then((res) => {
        setUniversities(res.universities);
        setStates(res.filters.states);
        setTypes(res.filters.types);
      })
      .finally(() => setLoading(false));
  }, [search, selectedState, selectedType]);

  const toggleCompare = (slug: string) => {
    setCompareSelection((prev) =>
      prev.includes(slug)
        ? prev.filter((s) => s !== slug)
        : prev.length < 4
          ? [...prev, slug]
          : prev
    );
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-[0.15em] text-[#9A7430]">
            Curated Campus Directory
          </span>
          <h1 className="font-editorial text-3xl sm:text-4xl font-bold text-[#2C1B10] mt-1">
            Explore Universities
          </h1>
          <p className="text-sm text-[#6E5846] mt-1">
            Search verified reference profiles, filter by state, or launch a university-specific AI
            session.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setAddOpen(true)}
            className="px-4 py-2.5 rounded-xl bg-[#FAF6F0] hover:bg-[#F4EDE2] border border-[#D8C7B0] text-[#4A2E1B] text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
          >
            <Plus size={15} className="text-[#9A7430]" />
            Search & Add College
          </button>

          {compareSelection.length > 0 && (
            <button
              type="button"
              onClick={() => navigate(`/compare?ids=${compareSelection.join(',')}`)}
              className="px-4 py-2.5 rounded-xl bg-[#4A2E1B] hover:bg-[#3A2212] text-[#FFFDF9] text-xs font-semibold flex items-center gap-2 shadow-sm cursor-pointer"
            >
              <GitCompare size={15} className="text-[#E6C78B]" />
              Compare Selected ({compareSelection.length})
            </button>
          )}
        </div>
      </div>

      {/* Filters Bar */}
      <div className="rounded-2xl bg-[#FFFDF9] border border-[#E6D9C7] p-4 shadow-warm grid grid-cols-1 md:grid-cols-12 gap-3">
        <div className="md:col-span-6 relative">
          <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#8C7561]" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by university name, city, or course (e.g., REVA, IIT, B.Tech)..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#FAF6F0] border border-[#E2D5C3] text-sm text-[#2C1B10] focus:outline-none focus:border-[#9A7430]"
          />
        </div>

        <div className="md:col-span-3 flex items-center gap-2">
          <MapPin size={15} className="text-[#9A7430] shrink-0" />
          <select
            value={selectedState}
            onChange={(e) => setSelectedState(e.target.value)}
            className="w-full px-3 py-2.5 rounded-xl bg-[#FAF6F0] border border-[#E2D5C3] text-xs font-semibold text-[#2C1B10] focus:outline-none focus:border-[#9A7430]"
          >
            <option value="All">All States ({states.length})</option>
            {states.map((st) => (
              <option key={st} value={st}>
                {st}
              </option>
            ))}
          </select>
        </div>

        <div className="md:col-span-3 flex items-center gap-2">
          <SlidersHorizontal size={15} className="text-[#9A7430] shrink-0" />
          <select
            value={selectedType}
            onChange={(e) => setSelectedType(e.target.value)}
            className="w-full px-3 py-2.5 rounded-xl bg-[#FAF6F0] border border-[#E2D5C3] text-xs font-semibold text-[#2C1B10] focus:outline-none focus:border-[#9A7430]"
          >
            <option value="All">All Institution Types</option>
            {types.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* University Grid */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {[1, 2, 3, 4].map((n) => (
            <div
              key={n}
              className="h-56 rounded-3xl bg-[#F4EDE2] animate-pulse border border-[#E6D9C7]"
            />
          ))}
        </div>
      ) : universities.length === 0 ? (
        <div className="rounded-3xl bg-[#FFFDF9] border border-[#E6D9C7] p-10 text-center">
          <Building2 size={32} className="mx-auto text-[#B68D40] mb-3" />
          <h3 className="font-editorial text-2xl font-bold text-[#2C1B10]">
            No Universities Matched
          </h3>
          <p className="text-xs text-[#6E5846] mt-1">
            Try clearing your state filter or searching with another university keyword.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearch('');
              setSelectedState('All');
              setSelectedType('All');
            }}
            className="mt-4 px-4 py-2 rounded-xl bg-[#4A2E1B] text-[#FFFDF9] text-xs font-semibold cursor-pointer"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {universities.map((uni, idx) => {
            const isFav = favorites.includes(uni.slug);
            const isCompared = compareSelection.includes(uni.slug);
            return (
              <motion.article
                key={uni.slug}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.03 }}
                className="rounded-3xl bg-[#FFFDF9] border border-[#E6D9C7] hover:border-[#C69F59] overflow-hidden shadow-warm flex flex-col justify-between transition-all"
              >
                <div>
                  <Link to={`/universities/${uni.slug}`} onClick={() => setSelectedUniversitySlug(uni.slug)} className="block relative h-44 overflow-hidden">
                    <CampusImage
                      src={uni.gallery?.[0]?.url}
                      alt={uni.gallery?.[0]?.title || `${uni.name} Campus`}
                      universityName={uni.name}
                      category={uni.gallery?.[0]?.category || uni.type}
                      className="w-full h-full hover:scale-105 transition-transform duration-500"
                    />
                    {uni.gallery && uni.gallery.length > 0 && (
                      <span className="absolute bottom-2.5 right-2.5 px-2.5 py-0.5 rounded-full bg-[#2C1B10]/80 text-[#FAF6F0] text-[10px] font-semibold">
                        {uni.gallery.length} campus photos
                      </span>
                    )}
                  </Link>
                  <div className="p-6 pb-0">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <span className="inline-block px-2.5 py-0.5 rounded-full bg-[#F4EDE2] text-[#6B4423] text-[10px] font-bold uppercase tracking-wider">
                        {uni.state} • Est. {uni.established}
                      </span>
                      <Link to={`/universities/${uni.slug}`}>
                        <h2 className="font-editorial text-2xl font-bold text-[#2C1B10] mt-2 hover:text-[#9A7430] transition-colors">
                          {uni.name}
                        </h2>
                      </Link>
                      <p className="text-xs text-[#6E5846] flex items-center gap-1 mt-0.5">
                        <MapPin size={12} className="text-[#9A7430]" />
                        {uni.location} • {uni.type}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => toggleFavorite(uni.slug)}
                      aria-label={`Favourite ${uni.name}`}
                      className="p-2 rounded-xl bg-[#FAF6F0] border border-[#E6D9C7] text-[#9A7430] hover:bg-[#F4EDE2] cursor-pointer shrink-0"
                    >
                      <Heart size={16} className={isFav ? 'fill-[#9A7430]' : ''} />
                    </button>
                  </div>

                  <p className="text-xs text-[#4A2E1B] mt-3 leading-relaxed line-clamp-2">
                    {uni.tagline}
                  </p>

                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {uni.courses.slice(0, 2).map((c) => (
                      <span
                        key={c}
                        className="px-2.5 py-1 rounded-lg bg-[#FAF6F0] border border-[#EAE0D0] text-[11px] text-[#5C3A21] truncate max-w-full"
                      >
                        {c}
                      </span>
                    ))}
                  </div>
                  </div>
                </div>

                <div className="mt-5 mx-6 mb-6 pt-4 border-t border-[#EFE4D4] flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <Link
                      to={`/universities/${uni.slug}`}
                      onClick={() => setSelectedUniversitySlug(uni.slug)}
                      className="px-3.5 py-2 rounded-xl bg-[#4A2E1B] hover:bg-[#3A2212] text-[#FFFDF9] text-xs font-semibold transition-colors"
                    >
                      View Profile
                    </Link>
                    <Link
                      to={`/maps/${uni.slug}`}
                      onClick={() => setSelectedUniversitySlug(uni.slug)}
                      className="px-3 py-2 rounded-xl bg-[#9A7430] hover:bg-[#7A541C] text-[#FFFDF9] text-xs font-semibold flex items-center gap-1.5 transition-colors"
                    >
                      <MapPin size={13} />
                      Campus Map
                    </Link>
                    <button
                      type="button"
                      onClick={() => openAssistantWithQuery(uni.slug)}
                      className="px-3 py-2 rounded-xl bg-[#FAF6F0] hover:bg-[#F4EDE2] border border-[#D8C7B0] text-[#4A2E1B] text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
                    >
                      <Bot size={13} className="text-[#9A7430]" />
                      Ask AI
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => toggleCompare(uni.slug)}
                    className={`px-3 py-2 rounded-xl text-xs font-semibold border transition-colors cursor-pointer ${isCompared
                        ? 'bg-[#9A7430] border-[#9A7430] text-[#FFFDF9]'
                        : 'bg-transparent border-[#E2D4C0] text-[#6E5846] hover:border-[#9A7430]'
                      }`}
                  >
                    {isCompared ? '✓ Added to Compare' : '+ Compare'}
                  </button>
                </div>
              </motion.article>
            );
          })}
        </div>
      )}

      <AddCollegeModal
        isOpen={addOpen}
        onClose={() => setAddOpen(false)}
        onAdded={async (newUni) => {
          await refreshUniversities();
          setSelectedUniversitySlug(newUni.slug);
          navigate(`/maps/${newUni.slug}`);
        }}
      />
    </div>
  );
}
