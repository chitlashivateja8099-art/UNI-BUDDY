import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Award,
  BookOpen,
  Bot,
  Briefcase,
  Building2,
  ChevronDown,
  ExternalLink,
  FileCheck2,
  Heart,
  Home as HomeIcon,
  Info,
  Mail,
  MapPin,
  Phone,
  ShieldCheck,
  Wallet,
} from 'lucide-react';
import { apiRequest } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useAssistant } from '../context/AssistantContext';
import { UniversityGallery } from '../components/UniversityGallery';
import type { FaqItem, University } from '../types';

export function UniversityProfilePage() {
  const { slug } = useParams<{ slug: string }>();
  const { toggleFavorite } = useAuth();
  const { setSelectedUniversitySlug, openAssistantWithQuery } = useAssistant();

  const [university, setUniversity] = useState<University | null>(null);
  const [faqs, setFaqs] = useState<FaqItem[]>([]);
  const [isFavorite, setIsFavorite] = useState(false);
  const [openFaqId, setOpenFaqId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!slug) return;
    setLoading(true);
    setError('');
    setSelectedUniversitySlug(slug);

    apiRequest<{ university: University; faqs: FaqItem[]; isFavorite: boolean }>(
      `/api/universities/${slug}`
    )
      .then((res) => {
        setUniversity(res.university);
        setFaqs(res.faqs || []);
        setIsFavorite(res.isFavorite);
        if (res.faqs?.length) setOpenFaqId(res.faqs[0].id);
      })
      .catch((err) => setError(err instanceof Error ? err.message : 'Unable to load university.'))
      .finally(() => setLoading(false));
  }, [slug, setSelectedUniversitySlug]);

  const handleFav = async () => {
    if (!slug) return;
    const next = await toggleFavorite(slug);
    setIsFavorite(next);
  };

  if (loading) {
    return (
      <div className="space-y-4">
        <div className="h-44 rounded-3xl bg-[#F4EDE2] animate-pulse border border-[#E6D9C7]" />
        <div className="h-72 rounded-3xl bg-[#F4EDE2] animate-pulse border border-[#E6D9C7]" />
      </div>
    );
  }

  if (error || !university) {
    return (
      <div className="rounded-3xl bg-[#FFFDF9] border border-[#E6D9C7] p-8 text-center">
        <h2 className="font-editorial text-2xl font-bold text-[#2C1B10]">
          {error || 'University Not Found'}
        </h2>
        <Link
          to="/universities"
          className="inline-flex items-center gap-2 mt-4 px-4 py-2 rounded-xl bg-[#4A2E1B] text-[#FFFDF9] text-xs font-semibold"
        >
          <ArrowLeft size={14} /> Back to Explore Universities
        </Link>
      </div>
    );
  }

  const infoSections = [
    { icon: FileCheck2, title: 'Admission Process', content: university.admissionProcess },
    { icon: ShieldCheck, title: 'Eligibility Criteria', content: university.eligibility },
    { icon: Wallet, title: 'Fee Structure (Sample Reference)', content: university.feeStructure },
    { icon: Award, title: 'Scholarships & Financial Aid', content: university.scholarships },
    { icon: HomeIcon, title: 'Hostel & Residential Life', content: university.hostelFacilities },
    { icon: Briefcase, title: 'Placements & Recruiters', content: university.placementInfo },
    { icon: Building2, title: 'Campus Facilities', content: university.campusFacilities },
  ];

  return (
    <div className="space-y-6">
      <Link
        to="/universities"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#6E5846] hover:text-[#2C1B10]"
      >
        <ArrowLeft size={14} /> Back to All Universities
      </Link>

      {/* Hero Card */}
      <section className="rounded-3xl bg-gradient-to-br from-[#FFFDF9] to-[#F4EDE2] border border-[#E2D4C0] p-6 sm:p-8 shadow-warm">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="max-w-2xl">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-3 py-1 rounded-full bg-[#4A2E1B] text-[#E6C78B] text-[11px] font-semibold">
                {university.type}
              </span>
              <span className="px-3 py-1 rounded-full bg-[#FFFDF9] border border-[#D8C7B0] text-[#4A2E1B] text-[11px] font-semibold">
                Est. {university.established}
              </span>
            </div>

            <h1 className="font-editorial text-3xl sm:text-4xl font-bold text-[#2C1B10] mt-3">
              {university.name}
            </h1>
            <p className="text-sm text-[#6E5846] flex items-center gap-1.5 mt-1">
              <MapPin size={14} className="text-[#9A7430]" />
              {university.location}, {university.state}, {university.country}
            </p>
            <p className="text-xs font-medium text-[#7A541C] mt-2">{university.accreditation}</p>
            <p className="text-sm text-[#4A2E1B] mt-3 leading-relaxed">{university.tagline}</p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleFav}
              className="px-3.5 py-2.5 rounded-xl bg-[#FFFDF9] hover:bg-[#FAF6F0] border border-[#D8C7B0] text-xs font-semibold text-[#4A2E1B] flex items-center gap-1.5 cursor-pointer"
            >
              <Heart size={15} className={isFavorite ? 'fill-[#9A7430] text-[#9A7430]' : 'text-[#9A7430]'} />
              {isFavorite ? 'Saved' : 'Save Favourite'}
            </button>

            <Link
              to={`/maps/${university.slug}`}
              className="px-4 py-2.5 rounded-xl bg-[#9A7430] hover:bg-[#7A541C] text-[#FFFDF9] text-xs font-semibold flex items-center gap-1.5 shadow-sm"
            >
              <MapPin size={15} />
              Campus Map
            </Link>

            <button
              type="button"
              onClick={() =>
                openAssistantWithQuery(
                  university.slug,
                  `Give me a quick overview of admissions and scholarships at ${university.name}`
                )
              }
              className="px-4 py-2.5 rounded-xl bg-[#4A2E1B] hover:bg-[#3A2212] text-[#FFFDF9] text-xs font-semibold flex items-center gap-1.5 cursor-pointer shadow-sm"
            >
              <Bot size={15} className="text-[#E6C78B]" />
              Chat About {university.shortName}
            </button>

            <Link
              to={`/enquiries?university=${university.slug}`}
              className="px-3.5 py-2.5 rounded-xl bg-[#FFFDF9] hover:bg-[#FAF6F0] border border-[#C69F59] text-xs font-semibold text-[#4A2E1B] flex items-center gap-1.5"
            >
              Enquire / Counselling
            </Link>

            <a
              href={university.website}
              target="_blank"
              rel="noreferrer"
              className="px-3.5 py-2.5 rounded-xl bg-[#FAF6F0] hover:bg-[#EFE4D4] border border-[#D8C7B0] text-xs font-semibold text-[#4A2E1B] flex items-center gap-1.5"
            >
              Official Portal <ExternalLink size={13} />
            </a>
          </div>
        </div>

        {/* Data Disclaimer */}
        <div className="mt-5 rounded-2xl bg-[#FFFDF9] border border-[#DFC79C] px-4 py-3 flex items-start gap-2.5 text-xs text-[#6B4423]">
          <Info size={16} className="text-[#9A7430] shrink-0 mt-0.5" />
          <span>{university.dataDisclaimer}</span>
        </div>
      </section>

      {/* University Campus Photo Gallery */}
      <UniversityGallery
        universityName={university.name}
        photos={university.gallery || []}
      />

      {/* Courses Offered */}
      <section className="rounded-3xl bg-[#FFFDF9] border border-[#E6D9C7] p-6 shadow-warm">
        <h2 className="font-editorial text-2xl font-bold text-[#2C1B10] flex items-center gap-2 mb-4">
          <BookOpen size={19} className="text-[#9A7430]" />
          Courses & Programs Offered
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {university.courses.map((course) => (
            <div
              key={course}
              className="px-4 py-3 rounded-2xl bg-[#FAF6F0] border border-[#EAE0D0] text-xs sm:text-sm font-medium text-[#2C1B10]"
            >
              {course}
            </div>
          ))}
        </div>
      </section>

      {/* Structured Sections */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {infoSections.map((sec) => (
          <section
            key={sec.title}
            className="rounded-3xl bg-[#FFFDF9] border border-[#E6D9C7] p-6 shadow-warm"
          >
            <h3 className="font-editorial text-xl font-bold text-[#2C1B10] flex items-center gap-2 mb-2.5">
              <sec.icon size={18} className="text-[#9A7430]" />
              {sec.title}
            </h3>
            <p className="text-xs sm:text-sm text-[#4A2E1B] leading-relaxed">{sec.content}</p>
          </section>
        ))}

        {/* Contact Info */}
        <section className="rounded-3xl bg-[#FFFDF9] border border-[#E6D9C7] p-6 shadow-warm">
          <h3 className="font-editorial text-xl font-bold text-[#2C1B10] mb-3">
            Contact Information
          </h3>
          <div className="space-y-2.5 text-xs sm:text-sm text-[#4A2E1B]">
            <p className="flex items-start gap-2">
              <MapPin size={15} className="text-[#9A7430] shrink-0 mt-0.5" />
              <span>{university.contactInfo.address}</span>
            </p>
            <p className="flex items-center gap-2">
              <Mail size={15} className="text-[#9A7430] shrink-0" />
              <span>{university.contactInfo.email}</span>
            </p>
            <p className="flex items-center gap-2">
              <Phone size={15} className="text-[#9A7430] shrink-0" />
              <span>{university.contactInfo.phone}</span>
            </p>
          </div>
        </section>
      </div>

      {/* University FAQs */}
      <section className="rounded-3xl bg-[#FFFDF9] border border-[#E6D9C7] p-6 shadow-warm">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <h2 className="font-editorial text-2xl font-bold text-[#2C1B10]">
            Frequently Asked Questions — {university.shortName}
          </h2>
          <Link to={`/faqs?university=${university.slug}`} className="text-xs font-semibold text-[#9A7430] hover:underline">
            Open Full FAQ Page →
          </Link>
        </div>

        <div className="space-y-2.5">
          {faqs.map((faq) => {
            const isOpen = openFaqId === faq.id;
            return (
              <div
                key={faq.id}
                className="rounded-2xl border border-[#EAE0D0] bg-[#FAF6F0] overflow-hidden"
              >
                <button
                  type="button"
                  onClick={() => setOpenFaqId(isOpen ? null : faq.id)}
                  className="w-full px-4 py-3.5 text-left flex items-center justify-between gap-3 cursor-pointer"
                >
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[#9A7430]">
                      {faq.category}
                    </span>
                    <p className="text-sm font-semibold text-[#2C1B10] mt-0.5">{faq.question}</p>
                  </div>
                  <ChevronDown
                    size={16}
                    className={`text-[#6E5846] shrink-0 transition-transform ${
                      isOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                {isOpen && (
                  <div className="px-4 pb-4 text-xs sm:text-sm text-[#4A2E1B] leading-relaxed border-t border-[#EAE0D0]/70 pt-3">
                    <p>{faq.answer}</p>
                    <button
                      type="button"
                      onClick={() => openAssistantWithQuery(university.slug, faq.question)}
                      className="mt-2.5 text-xs font-semibold text-[#9A7430] hover:underline inline-flex items-center gap-1 cursor-pointer"
                    >
                      <Bot size={13} /> Ask UniBuddy AI for more detail
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
