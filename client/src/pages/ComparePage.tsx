import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { GitCompare, Plus, X, ExternalLink, Info } from 'lucide-react';
import { apiRequest } from '../services/api';
import { useAssistant } from '../context/AssistantContext';
import type { University } from '../types';

export function ComparePage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { universities } = useAssistant();

  const initialIds = searchParams.get('ids')
    ? searchParams
        .get('ids')!
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean)
        .slice(0, 4)
    : ['reva-university', 'iit-bombay', 'vit-vellore'];

  const [selectedSlugs, setSelectedSlugs] = useState<string[]>(initialIds);
  const [compared, setCompared] = useState<University[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (selectedSlugs.length === 0) {
      setCompared([]);
      return;
    }
    setLoading(true);
    setSearchParams({ ids: selectedSlugs.join(',') }, { replace: true });
    apiRequest<{ universities: University[] }>(
      `/api/universities/compare?ids=${encodeURIComponent(selectedSlugs.join(','))}`
    )
      .then((res) => setCompared(res.universities || []))
      .finally(() => setLoading(false));
  }, [selectedSlugs, setSearchParams]);

  const addSlot = (slug: string) => {
    if (!slug || selectedSlugs.includes(slug) || selectedSlugs.length >= 4) return;
    setSelectedSlugs((prev) => [...prev, slug]);
  };

  const removeSlot = (slug: string) => {
    setSelectedSlugs((prev) => prev.filter((s) => s !== slug));
  };

  const replaceSlot = (idx: number, newSlug: string) => {
    if (!newSlug) return;
    setSelectedSlugs((prev) => prev.map((s, i) => (i === idx ? newSlug : s)));
  };

  const rows: { label: string; render: (u: University) => React.ReactNode }[] = [
    {
      label: 'Location & State',
      render: (u) => (
        <div>
          <p className="font-semibold text-[#2C1B10]">{u.location}</p>
          <p className="text-xs text-[#6E5846]">
            {u.state}, {u.country} • Est. {u.established}
          </p>
        </div>
      ),
    },
    {
      label: 'Institution Type',
      render: (u) => <span className="font-medium text-[#4A2E1B]">{u.type}</span>,
    },
    {
      label: 'Courses Offered',
      render: (u) => (
        <ul className="space-y-1 text-xs text-[#4A2E1B]">
          {u.courses.map((c) => (
            <li key={c} className="flex items-start gap-1.5">
              <span className="text-[#9A7430]">•</span>
              <span>{c}</span>
            </li>
          ))}
        </ul>
      ),
    },
    {
      label: 'Admission Requirements',
      render: (u) => (
        <div className="space-y-1.5 text-xs text-[#4A2E1B]">
          <p>{u.admissionProcess}</p>
          <p className="text-[#6E5846]">
            <strong>Eligibility:</strong> {u.eligibility}
          </p>
        </div>
      ),
    },
    {
      label: 'Tuition Fees (Sample Ref.)',
      render: (u) => <p className="text-xs text-[#2C1B10] font-medium">{u.feeStructure}</p>,
    },
    {
      label: 'Scholarships',
      render: (u) => <p className="text-xs text-[#4A2E1B]">{u.scholarships}</p>,
    },
    {
      label: 'Hostel Facilities',
      render: (u) => <p className="text-xs text-[#4A2E1B]">{u.hostelFacilities}</p>,
    },
    {
      label: 'Placement Information',
      render: (u) => <p className="text-xs text-[#4A2E1B]">{u.placementInfo}</p>,
    },
  ];

  const availableToAdd = universities.filter((u) => !selectedSlugs.includes(u.slug));

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-[0.15em] text-[#9A7430]">
            Side-by-Side Matrix
          </span>
          <h1 className="font-editorial text-3xl sm:text-4xl font-bold text-[#2C1B10] mt-1 flex items-center gap-2.5">
            <GitCompare size={28} className="text-[#9A7430]" />
            Compare Universities
          </h1>
          <p className="text-sm text-[#6E5846] mt-1">
            Select 2 to 4 universities to compare courses, fees, admissions, scholarships, hostels,
            and placements.
          </p>
        </div>

        {selectedSlugs.length < 4 && availableToAdd.length > 0 && (
          <div className="flex items-center gap-2">
            <Plus size={15} className="text-[#9A7430]" />
            <select
              defaultValue=""
              onChange={(e) => {
                addSlot(e.target.value);
                e.target.value = '';
              }}
              className="px-3.5 py-2 rounded-xl bg-[#FFFDF9] border border-[#D8C7B0] text-xs font-semibold text-[#2C1B10] focus:outline-none focus:border-[#9A7430]"
            >
              <option value="" disabled>
                + Add University to Compare
              </option>
              {availableToAdd.map((u) => (
                <option key={u.slug} value={u.slug}>
                  {u.name}
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      {/* Disclaimer */}
      <div className="rounded-2xl bg-[#FFFDF9] border border-[#DFC79C] px-4 py-3 flex items-start gap-2.5 text-xs text-[#6B4423]">
        <Info size={16} className="text-[#9A7430] shrink-0 mt-0.5" />
        <span>
          Fee structures and placement highlights shown below are sample reference summaries for
          comparison. Always verify official admissions brochures on each university&apos;s portal.
        </span>
      </div>

      {loading ? (
        <div className="h-80 rounded-3xl bg-[#F4EDE2] animate-pulse border border-[#E6D9C7]" />
      ) : compared.length < 2 ? (
        <div className="rounded-3xl bg-[#FFFDF9] border border-[#E6D9C7] p-10 text-center">
          <p className="text-sm text-[#4A2E1B]">
            Please select at least <strong>2 universities</strong> above to view the side-by-side
            comparison table.
          </p>
        </div>
      ) : (
        <div className="rounded-3xl bg-[#FFFDF9] border border-[#E6D9C7] shadow-warm overflow-x-auto">
          <table className="w-full min-w-[720px] border-collapse text-left">
            <thead>
              <tr className="bg-[#FAF6F0] border-b border-[#E6D9C7]">
                <th className="w-44 p-4 text-xs font-bold uppercase tracking-wider text-[#6E5846] align-top">
                  Comparison Criteria
                </th>
                {compared.map((u, idx) => (
                  <th key={u.slug} className="p-4 align-top min-w-[220px] border-l border-[#EFE4D4]">
                    <div className="flex items-start justify-between gap-2">
                      <select
                        value={u.slug}
                        onChange={(e) => replaceSlot(idx, e.target.value)}
                        className="w-full px-2.5 py-1.5 rounded-lg bg-[#FFFDF9] border border-[#D8C7B0] text-xs font-bold text-[#2C1B10]"
                      >
                        {universities.map((opt) => (
                          <option
                            key={opt.slug}
                            value={opt.slug}
                            disabled={opt.slug !== u.slug && selectedSlugs.includes(opt.slug)}
                          >
                            {opt.name}
                          </option>
                        ))}
                      </select>
                      {compared.length > 2 && (
                        <button
                          type="button"
                          onClick={() => removeSlot(u.slug)}
                          aria-label={`Remove ${u.name}`}
                          className="p-1.5 rounded-lg text-[#6E5846] hover:bg-[#FDF2F0] hover:text-[#8C2D19] cursor-pointer"
                        >
                          <X size={14} />
                        </button>
                      )}
                    </div>
                    <div className="mt-2 flex items-center justify-between gap-2">
                      <Link
                        to={`/universities/${u.slug}`}
                        className="text-xs font-semibold text-[#9A7430] hover:underline"
                      >
                        Full Profile →
                      </Link>
                      <a
                        href={u.website}
                        target="_blank"
                        rel="noreferrer"
                        className="text-[11px] text-[#6E5846] hover:text-[#2C1B10] inline-flex items-center gap-1"
                      >
                        Portal <ExternalLink size={10} />
                      </a>
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EFE4D4]">
              {rows.map((row) => (
                <tr key={row.label} className="hover:bg-[#FAF6F0]/40">
                  <td className="p-4 text-xs font-bold text-[#4A2E1B] bg-[#FAF6F0]/50 align-top">
                    {row.label}
                  </td>
                  {compared.map((u) => (
                    <td key={u.slug} className="p-4 align-top border-l border-[#EFE4D4] leading-relaxed">
                      {row.render(u)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
