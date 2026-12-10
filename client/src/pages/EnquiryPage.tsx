import React, { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  AlertCircle,
  Calendar,
  CheckCircle2,
  ClipboardList,
  GraduationCap,
  Send,
  ShieldCheck,
} from 'lucide-react';
import { apiRequest } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useAssistant } from '../context/AssistantContext';
import type { StudentEnquiry } from '../types';

const QUALIFICATIONS = [
  '12th / PUC / Intermediate',
  'Diploma / Polytechnic',
  'Undergraduate (B.Tech / B.Sc / B.Com / BA)',
  'Graduate / Working Professional',
  'Parent / Guardian Enquiring for Student',
];

const ADMISSION_YEARS = ['2026', '2027', '2028'];

const STATUS_STYLES: Record<string, string> = {
  New: 'bg-[#F8EFE0] text-[#7A541C] border-[#DFC79C]',
  'In Review': 'bg-[#EEF2F8] text-[#284B7A] border-[#C2D0E6]',
  Contacted: 'bg-[#F4EDE2] text-[#4A2E1B] border-[#D8C7B0]',
  Counselled: 'bg-[#EEF5E6] text-[#355218] border-[#B6CFA0]',
  Closed: 'bg-[#EFECE6] text-[#6E5846] border-[#D8C7B0]',
};

export function EnquiryPage() {
  const { user } = useAuth();
  const { universities, selectedUniversitySlug, supportedLanguages, languageCode } = useAssistant();
  const [searchParams] = useSearchParams();

  const initialUni = searchParams.get('university') || selectedUniversitySlug || 'reva-university';
  const initialLangObj = supportedLanguages.find((l) => l.code === languageCode);

  const [fullName, setFullName] = useState(user?.name || '');
  const [email, setEmail] = useState(user?.email || '');
  const [mobileNumber, setMobileNumber] = useState('');
  const [preferredUniversitySlug, setPreferredUniversitySlug] = useState(initialUni);
  const [interestedCourse, setInterestedCourse] = useState('');
  const [currentQualification, setCurrentQualification] = useState(QUALIFICATIONS[0]);
  const [preferredLanguage, setPreferredLanguage] = useState(initialLangObj?.label || 'English');
  const [admissionYear, setAdmissionYear] = useState('2026');
  const [enquiryQuestion, setEnquiryQuestion] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [createdEnquiry, setCreatedEnquiry] = useState<StudentEnquiry | null>(null);
  const [myEnquiries, setMyEnquiries] = useState<StudentEnquiry[]>([]);
  const [loadingMine, setLoadingMine] = useState(true);

  const selectedUniObj = universities.find((u) => u.slug === preferredUniversitySlug) || null;

  useEffect(() => {
    const paramUni = searchParams.get('university');
    if (paramUni) setPreferredUniversitySlug(paramUni);
  }, [searchParams]);

  useEffect(() => {
    if (selectedUniObj && selectedUniObj.courses.length > 0 && !interestedCourse) {
      setInterestedCourse(selectedUniObj.courses[0]);
    }
  }, [selectedUniObj, interestedCourse]);

  const loadMyEnquiries = () => {
    setLoadingMine(true);
    apiRequest<{ enquiries: StudentEnquiry[] }>('/api/enquiries/mine')
      .then((res) => setMyEnquiries(res.enquiries || []))
      .catch(() => {})
      .finally(() => setLoadingMine(false));
  };

  useEffect(() => {
    loadMyEnquiries();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setError('');
    setCreatedEnquiry(null);

    const digits = mobileNumber.replace(/\D/g, '');
    if (digits.length < 10 || digits.length > 15) {
      setError('Please enter a valid 10 to 15 digit mobile number.');
      return;
    }

    if (!preferredUniversitySlug) {
      setError('Please select your preferred university.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await apiRequest<{ enquiry: StudentEnquiry; message: string }>('/api/enquiries', {
        method: 'POST',
        body: JSON.stringify({
          fullName: fullName.trim(),
          email: email.trim(),
          mobileNumber: mobileNumber.trim(),
          preferredUniversitySlug,
          interestedCourse: interestedCourse.trim(),
          currentQualification,
          preferredLanguage,
          admissionYear,
          enquiryQuestion: enquiryQuestion.trim(),
        }),
      });
      setCreatedEnquiry(res.enquiry);
      setEnquiryQuestion('');
      loadMyEnquiries();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to submit enquiry.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-[0.15em] text-[#9A7430]">
            Admissions &amp; Counselling Desk
          </span>
          <h1 className="font-editorial text-3xl sm:text-4xl font-bold text-[#2C1B10] mt-1 flex items-center gap-2.5">
            <GraduationCap size={30} className="text-[#9A7430]" />
            Student Counselling &amp; Enquiry Form
          </h1>
          <p className="text-sm text-[#6E5846] mt-1">
            Submit your admission enquiry directly to our database with a unique tracking ID and
            preferred counselling language.
          </p>
        </div>

        {user?.isAdmin && (
          <Link
            to="/admin/enquiries"
            className="px-4 py-2.5 rounded-xl bg-[#4A2E1B] hover:bg-[#3A2212] text-[#FFFDF9] text-xs font-semibold inline-flex items-center gap-2 shadow-sm"
          >
            <ShieldCheck size={15} className="text-[#E6C78B]" />
            Open Admin Enquiries Dashboard
          </Link>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Main Counselling Form */}
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-7 rounded-3xl bg-[#FFFDF9] border border-[#E6D9C7] p-6 sm:p-8 shadow-warm space-y-4"
        >
          <h2 className="font-editorial text-2xl font-bold text-[#2C1B10]">
            Register Your Counselling Request
          </h2>

          {createdEnquiry && (
            <div className="rounded-2xl bg-[#EEF5E6] border border-[#B6CFA0] p-4 text-xs text-[#2D4715] space-y-1">
              <div className="flex items-center gap-2 font-bold text-sm">
                <CheckCircle2 size={17} />
                <span>Enquiry Submitted Successfully!</span>
              </div>
              <p>
                Unique Enquiry ID:{' '}
                <strong className="font-mono text-[#1E330B]">{createdEnquiry.enquiryCode}</strong>
              </p>
              <p>
                University: <strong>{createdEnquiry.preferredUniversityName}</strong> • Course:{' '}
                <strong>{createdEnquiry.interestedCourse}</strong>
              </p>
              <p className="text-[11px] opacity-85">
                Submitted on {new Date(createdEnquiry.createdAt).toLocaleString()}
              </p>
            </div>
          )}

          {error && (
            <div className="rounded-2xl bg-[#FDF2F0] border border-[#E5B8B0] p-3.5 text-xs font-medium text-[#8C2D19] flex items-start gap-2">
              <AlertCircle size={16} className="shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#4A2E1B] mb-1">
                Student Full Name *
              </label>
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="e.g., Aarav Sharma"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF6F0] border border-[#E2D5C3] text-sm text-[#2C1B10] focus:outline-none focus:border-[#9A7430]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#4A2E1B] mb-1">
                Email Address *
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="student@example.com"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF6F0] border border-[#E2D5C3] text-sm text-[#2C1B10] focus:outline-none focus:border-[#9A7430]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#4A2E1B] mb-1">
                Mobile Number *
              </label>
              <input
                type="tel"
                required
                value={mobileNumber}
                onChange={(e) => setMobileNumber(e.target.value)}
                placeholder="+91 98765 43210"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF6F0] border border-[#E2D5C3] text-sm text-[#2C1B10] focus:outline-none focus:border-[#9A7430]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#4A2E1B] mb-1">
                Preferred University *
              </label>
              <select
                required
                value={preferredUniversitySlug}
                onChange={(e) => {
                  const slug = e.target.value;
                  setPreferredUniversitySlug(slug);
                  const uni = universities.find((u) => u.slug === slug);
                  if (uni && uni.courses.length > 0) {
                    setInterestedCourse(uni.courses[0]);
                  }
                }}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF6F0] border border-[#E2D5C3] text-sm font-medium text-[#2C1B10] focus:outline-none focus:border-[#9A7430]"
              >
                {universities.map((u) => (
                  <option key={u.slug} value={u.slug}>
                    {u.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-[#4A2E1B] mb-1">
                Interested Course / Program *
              </label>
              <input
                type="text"
                required
                list="university-course-suggestions"
                value={interestedCourse}
                onChange={(e) => setInterestedCourse(e.target.value)}
                placeholder="e.g., B.Tech Computer Science & Engineering"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF6F0] border border-[#E2D5C3] text-sm text-[#2C1B10] focus:outline-none focus:border-[#9A7430]"
              />
              <datalist id="university-course-suggestions">
                {(selectedUniObj?.courses || []).map((c) => (
                  <option key={c} value={c} />
                ))}
              </datalist>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#4A2E1B] mb-1">
                Current Education Qualification *
              </label>
              <select
                required
                value={currentQualification}
                onChange={(e) => setCurrentQualification(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF6F0] border border-[#E2D5C3] text-sm font-medium text-[#2C1B10] focus:outline-none focus:border-[#9A7430]"
              >
                {QUALIFICATIONS.map((q) => (
                  <option key={q} value={q}>
                    {q}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#4A2E1B] mb-1">
                Preferred Counselling Language *
              </label>
              <select
                required
                value={preferredLanguage}
                onChange={(e) => setPreferredLanguage(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF6F0] border border-[#E2D5C3] text-sm font-medium text-[#2C1B10] focus:outline-none focus:border-[#9A7430]"
              >
                {supportedLanguages.map((l) => (
                  <option key={l.code} value={l.label}>
                    {l.label} ({l.nativeLabel})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#4A2E1B] mb-1">
                Target Admission Year *
              </label>
              <select
                required
                value={admissionYear}
                onChange={(e) => setAdmissionYear(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF6F0] border border-[#E2D5C3] text-sm font-medium text-[#2C1B10] focus:outline-none focus:border-[#9A7430]"
              >
                {ADMISSION_YEARS.map((yr) => (
                  <option key={yr} value={yr}>
                    {yr}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#4A2E1B] mb-1">
              Student Enquiry / Question *
            </label>
            <textarea
              rows={4}
              required
              value={enquiryQuestion}
              onChange={(e) => setEnquiryQuestion(e.target.value)}
              placeholder="Ask about admission cutoffs, scholarship eligibility, hostel availability, or fee payment schedule..."
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF6F0] border border-[#E2D5C3] text-sm text-[#2C1B10] focus:outline-none focus:border-[#9A7430]"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full sm:w-auto px-6 py-3 rounded-xl bg-[#4A2E1B] hover:bg-[#3A2212] disabled:opacity-55 text-[#FFFDF9] text-sm font-semibold inline-flex items-center justify-center gap-2 shadow-sm cursor-pointer"
          >
            <Send size={15} />
            {submitting ? 'Submitting Enquiry...' : 'Submit Student Enquiry'}
          </button>
        </form>

        {/* Student's Own Submitted Enquiries */}
        <section className="lg:col-span-5 rounded-3xl bg-[#FFFDF9] border border-[#E6D9C7] p-6 shadow-warm space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-editorial text-2xl font-bold text-[#2C1B10] flex items-center gap-2">
              <ClipboardList size={19} className="text-[#9A7430]" />
              Your Submitted Enquiries
            </h2>
            <span className="px-2.5 py-0.5 rounded-full bg-[#F4EDE2] text-[#4A2E1B] text-[11px] font-bold">
              {myEnquiries.length}
            </span>
          </div>

          {loadingMine ? (
            <div className="space-y-3">
              {[1, 2].map((n) => (
                <div key={n} className="h-24 rounded-2xl bg-[#F4EDE2] animate-pulse" />
              ))}
            </div>
          ) : myEnquiries.length === 0 ? (
            <div className="rounded-2xl bg-[#FAF6F0] border border-dashed border-[#D8C7B0] p-6 text-center text-xs text-[#6E5846]">
              You haven&apos;t submitted any counselling enquiries yet. Fill out the form to get a
              verified tracking ID.
            </div>
          ) : (
            <div className="space-y-3 max-h-[560px] overflow-y-auto pr-1">
              {myEnquiries.map((item) => (
                <div
                  key={item.id}
                  className="p-4 rounded-2xl bg-[#FAF6F0] border border-[#EAE0D0] space-y-1.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[11px] font-bold text-[#4A2E1B]">
                      {item.enquiryCode}
                    </span>
                    <span
                      className={`px-2.5 py-0.5 rounded-full border text-[10px] font-bold ${
                        STATUS_STYLES[item.status] || STATUS_STYLES.New
                      }`}
                    >
                      {item.status}
                    </span>
                  </div>
                  <p className="text-sm font-bold text-[#2C1B10]">{item.preferredUniversityName}</p>
                  <p className="text-xs font-medium text-[#7A541C]">
                    {item.interestedCourse} • {item.admissionYear} • {item.preferredLanguage}
                  </p>
                  <p className="text-xs text-[#4A2E1B] leading-relaxed">{item.enquiryQuestion}</p>
                  {item.adminNotes && (
                    <p className="text-[11px] bg-[#FFFDF9] border border-[#DFC79C] rounded-lg px-2.5 py-1.5 text-[#4A2E1B]">
                      <strong>Counsellor Note:</strong> {item.adminNotes}
                    </p>
                  )}
                  <p className="text-[10px] text-[#8C7561] flex items-center gap-1 pt-1">
                    <Calendar size={11} />
                    {new Date(item.createdAt).toLocaleString()}
                  </p>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
