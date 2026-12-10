import { useCallback, useEffect, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Database,
  Download,
  Filter,
  Search,
  ShieldAlert,
  ShieldCheck,
} from 'lucide-react';
import { apiRequest, getStoredToken } from '../services/api';
import { useAuth } from '../context/AuthContext';
import type { EnquiryStatus, StudentEnquiry } from '../types';

const STATUSES: EnquiryStatus[] = ['New', 'In Review', 'Contacted', 'Counselled', 'Closed'];

const STATUS_BADGE: Record<EnquiryStatus, string> = {
  New: 'bg-[#F8EFE0] text-[#7A541C] border-[#DFC79C]',
  'In Review': 'bg-[#EEF2F8] text-[#284B7A] border-[#C2D0E6]',
  Contacted: 'bg-[#F4EDE2] text-[#4A2E1B] border-[#D8C7B0]',
  Counselled: 'bg-[#EEF5E6] text-[#355218] border-[#B6CFA0]',
  Closed: 'bg-[#EFECE6] text-[#6E5846] border-[#D8C7B0]',
};

interface EnquiryListResponse {
  enquiries: StudentEnquiry[];
  filters: {
    universities: { slug: string; name: string }[];
    courses: string[];
    statuses: EnquiryStatus[];
  };
  total: number;
  storage: string;
}

export function AdminEnquiriesPage() {
  const { user } = useAuth();

  const [enquiries, setEnquiries] = useState<StudentEnquiry[]>([]);
  const [uniOptions, setUniOptions] = useState<{ slug: string; name: string }[]>([]);
  const [courseOptions, setCourseOptions] = useState<string[]>([]);
  const [storageMode, setStorageMode] = useState<string>('sqlite');

  const [search, setSearch] = useState('');
  const [selectedUni, setSelectedUni] = useState('all');
  const [selectedCourse, setSelectedCourse] = useState('all');
  const [selectedStatus, setSelectedStatus] = useState('all');

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [toast, setToast] = useState('');
  const [editingNotes, setEditingNotes] = useState<Record<string, string>>({});
  const [savingId, setSavingId] = useState<string | null>(null);

  const fetchEnquiries = useCallback(() => {
    if (!user?.isAdmin) {
      setLoading(false);
      return;
    }
    setLoading(true);
    setError('');
    const params = new URLSearchParams();
    if (search.trim()) params.set('q', search.trim());
    if (selectedUni !== 'all') params.set('university', selectedUni);
    if (selectedCourse !== 'all') params.set('course', selectedCourse);
    if (selectedStatus !== 'all') params.set('status', selectedStatus);

    apiRequest<EnquiryListResponse>(`/api/enquiries?${params.toString()}`)
      .then((res) => {
        setEnquiries(res.enquiries || []);
        setUniOptions(res.filters?.universities || []);
        setCourseOptions(res.filters?.courses || []);
        setStorageMode(res.storage || 'sqlite');
      })
      .catch((err) => setError(err instanceof Error ? err.message : 'Unable to load enquiries.'))
      .finally(() => setLoading(false));
  }, [search, selectedCourse, selectedStatus, selectedUni, user?.isAdmin]);

  useEffect(() => {
    fetchEnquiries();
  }, [fetchEnquiries]);

  const handleStatusUpdate = async (id: string, status: EnquiryStatus) => {
    setSavingId(id);
    setToast('');
    setError('');
    try {
      const notes = editingNotes[id];
      const res = await apiRequest<{ enquiry: StudentEnquiry }>(`/api/enquiries/${id}/status`, {
        method: 'PATCH',
        body: JSON.stringify({
          status,
          ...(notes !== undefined ? { adminNotes: notes } : {}),
        }),
      });
      setEnquiries((prev) => prev.map((e) => (e.id === id ? res.enquiry : e)));
      setToast(`Updated ${res.enquiry.enquiryCode} to "${res.enquiry.status}".`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update status.');
    } finally {
      setSavingId(null);
    }
  };

  const handleExportCsv = async () => {
    setError('');
    try {
      const params = new URLSearchParams();
      if (search.trim()) params.set('q', search.trim());
      if (selectedUni !== 'all') params.set('university', selectedUni);
      if (selectedCourse !== 'all') params.set('course', selectedCourse);
      if (selectedStatus !== 'all') params.set('status', selectedStatus);

      const token = getStoredToken();
      const res = await fetch(`/api/enquiries/export?${params.toString()}`, {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.error || 'CSV export failed.');
      }
      const csvText = await res.text();
      const blob = new Blob([csvText], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `unibuddy-enquiries-${new Date().toISOString().slice(0, 10)}.csv`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      setToast('Exported filtered student enquiries to CSV.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Export failed.');
    }
  };

  if (!user?.isAdmin) {
    return (
      <div className="rounded-3xl bg-[#FFFDF9] border border-[#E5B8B0] p-8 text-center max-w-xl mx-auto shadow-warm">
        <ShieldAlert size={36} className="mx-auto text-[#8C2D19] mb-3" />
        <h1 className="font-editorial text-2xl font-bold text-[#2C1B10]">
          Authorized Administrators Only
        </h1>
        <p className="text-xs sm:text-sm text-[#6E5846] mt-2">
          Your current account ({user?.email}) does not have administrator privileges to view or
          export all student counselling enquiries.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-[0.15em] text-[#9A7430] flex items-center gap-1.5">
            <ShieldCheck size={13} />
            Authorized Admin Workspace
          </span>
          <h1 className="font-editorial text-3xl sm:text-4xl font-bold text-[#2C1B10] mt-1">
            Student Enquiries Dashboard
          </h1>
          <p className="text-sm text-[#6E5846] mt-1">
            Search, filter, update counselling status, and export student enquiries.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="px-3 py-2 rounded-xl bg-[#FAF6F0] border border-[#E2D5C3] text-xs font-semibold text-[#4A2E1B] inline-flex items-center gap-1.5">
            <Database size={13} className="text-[#9A7430]" />
            DB: {storageMode === 'postgresql' ? 'PostgreSQL' : 'SQLite'}
          </span>
          <button
            type="button"
            onClick={handleExportCsv}
            className="px-4 py-2.5 rounded-xl bg-[#4A2E1B] hover:bg-[#3A2212] text-[#FFFDF9] text-xs font-semibold inline-flex items-center gap-2 shadow-sm cursor-pointer"
          >
            <Download size={14} className="text-[#E6C78B]" />
            Export CSV ({enquiries.length})
          </button>
        </div>
      </div>

      {toast && (
        <div className="rounded-2xl bg-[#EEF5E6] border border-[#B6CFA0] px-4 py-3 text-xs font-medium text-[#2D4715] flex items-center gap-2">
          <CheckCircle2 size={15} />
          <span>{toast}</span>
        </div>
      )}
      {error && (
        <div className="rounded-2xl bg-[#FDF2F0] border border-[#E5B8B0] px-4 py-3 text-xs font-medium text-[#8C2D19] flex items-center gap-2">
          <AlertCircle size={15} />
          <span>{error}</span>
        </div>
      )}

      {/* Search & Filters */}
      <div className="rounded-2xl bg-[#FFFDF9] border border-[#E6D9C7] p-4 shadow-warm grid grid-cols-1 md:grid-cols-12 gap-3">
        <div className="md:col-span-4 relative">
          <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#8C7561]" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search student, email, mobile, or ID..."
            className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-[#FAF6F0] border border-[#E2D5C3] text-xs sm:text-sm text-[#2C1B10] focus:outline-none focus:border-[#9A7430]"
          />
        </div>

        <div className="md:col-span-3 flex items-center gap-1.5">
          <Filter size={14} className="text-[#9A7430] shrink-0" />
          <select
            aria-label="Filter by university"
            value={selectedUni}
            onChange={(e) => setSelectedUni(e.target.value)}
            className="w-full px-3 py-2.5 rounded-xl bg-[#FAF6F0] border border-[#E2D5C3] text-xs font-semibold text-[#2C1B10]"
          >
            <option value="all">All Universities</option>
            {uniOptions.map((u) => (
              <option key={u.slug} value={u.slug}>
                {u.name}
              </option>
            ))}
          </select>
        </div>

        <div className="md:col-span-3">
          <select
            aria-label="Filter by course"
            value={selectedCourse}
            onChange={(e) => setSelectedCourse(e.target.value)}
            className="w-full px-3 py-2.5 rounded-xl bg-[#FAF6F0] border border-[#E2D5C3] text-xs font-semibold text-[#2C1B10]"
          >
            <option value="all">All Courses</option>
            {courseOptions.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>

        <div className="md:col-span-2">
          <select
            aria-label="Filter by status"
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value)}
            className="w-full px-3 py-2.5 rounded-xl bg-[#FAF6F0] border border-[#E2D5C3] text-xs font-semibold text-[#2C1B10]"
          >
            <option value="all">All Statuses</option>
            {STATUSES.map((st) => (
              <option key={st} value={st}>
                {st}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Enquiries List */}
      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((n) => (
            <div key={n} className="h-28 rounded-2xl bg-[#F4EDE2] animate-pulse" />
          ))}
        </div>
      ) : enquiries.length === 0 ? (
        <div className="rounded-3xl bg-[#FFFDF9] border border-[#E6D9C7] p-10 text-center text-sm text-[#6E5846]">
          No student enquiries matched your current search or filters.
        </div>
      ) : (
        <div className="space-y-4">
          {enquiries.map((enq) => (
            <div
              key={enq.id}
              className="rounded-3xl bg-[#FFFDF9] border border-[#E6D9C7] p-5 shadow-warm space-y-3"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-xs font-bold px-2.5 py-0.5 rounded-lg bg-[#4A2E1B] text-[#E6C78B]">
                      {enq.enquiryCode}
                    </span>
                    <span
                      className={`px-2.5 py-0.5 rounded-full border text-[11px] font-bold ${
                        STATUS_BADGE[enq.status]
                      }`}
                    >
                      {enq.status}
                    </span>
                    <span className="text-[11px] text-[#6E5846]">
                      Submitted: {new Date(enq.createdAt).toLocaleString()}
                    </span>
                  </div>

                  <h2 className="font-editorial text-xl font-bold text-[#2C1B10] mt-2">
                    {enq.fullName}
                  </h2>
                  <p className="text-xs text-[#6E5846]">
                    {enq.email} • {enq.mobileNumber} • {enq.currentQualification}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <select
                    aria-label={`Update status for ${enq.enquiryCode}`}
                    value={enq.status}
                    disabled={savingId === enq.id}
                    onChange={(e) => handleStatusUpdate(enq.id, e.target.value as EnquiryStatus)}
                    className="px-3 py-1.5 rounded-xl bg-[#FAF6F0] border border-[#D8C7B0] text-xs font-semibold text-[#2C1B10]"
                  >
                    {STATUSES.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs bg-[#FAF6F0] border border-[#EAE0D0] rounded-2xl p-3">
                <div>
                  <span className="text-[10px] font-bold uppercase text-[#8C7561]">University</span>
                  <p className="font-semibold text-[#2C1B10]">{enq.preferredUniversityName}</p>
                </div>
                <div>
                  <span className="text-[10px] font-bold uppercase text-[#8C7561]">Course &amp; Year</span>
                  <p className="font-semibold text-[#2C1B10]">
                    {enq.interestedCourse} ({enq.admissionYear})
                  </p>
                </div>
                <div>
                  <span className="text-[10px] font-bold uppercase text-[#8C7561]">Language</span>
                  <p className="font-semibold text-[#2C1B10]">{enq.preferredLanguage}</p>
                </div>
              </div>

              <p className="text-xs sm:text-sm text-[#2C1B10] leading-relaxed">
                <strong>Enquiry:</strong> {enq.enquiryQuestion}
              </p>

              <div className="flex flex-wrap items-center gap-2 pt-1">
                <input
                  type="text"
                  value={editingNotes[enq.id] ?? enq.adminNotes ?? ''}
                  onChange={(e) =>
                    setEditingNotes((prev) => ({ ...prev, [enq.id]: e.target.value }))
                  }
                  placeholder="Add counsellor follow-up note..."
                  className="flex-1 min-w-[200px] px-3 py-2 rounded-xl bg-[#FAF6F0] border border-[#E2D5C3] text-xs text-[#2C1B10]"
                />
                <button
                  type="button"
                  disabled={savingId === enq.id}
                  onClick={() => handleStatusUpdate(enq.id, enq.status)}
                  className="px-3.5 py-2 rounded-xl bg-[#9A7430] hover:bg-[#7A541C] text-[#FFFDF9] text-xs font-semibold cursor-pointer"
                >
                  Save Note
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
