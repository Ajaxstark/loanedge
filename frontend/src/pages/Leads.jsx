import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Sidebar from '../components/Sidebar';
import api from '../api/axios';
import { formatCurrency } from '../utils/format';
import { Loader, EmptyState, Toast, SummaryCard } from '../components/ui';

/* ============================================================
 * Constants
 * ============================================================ */
const LEAD_STATUS = {
  new: {
    label: 'New',
    badge: 'bg-blue-50 text-blue-700 border-blue-200',
    dot: 'bg-blue-500',
  },
  qualified: {
    label: 'Qualified',
    badge: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    dot: 'bg-emerald-500',
  },
  in_progress: {
    label: 'In Progress',
    badge: 'bg-amber-50 text-amber-700 border-amber-200',
    dot: 'bg-amber-500',
  },
  rejected: {
    label: 'Rejected',
    badge: 'bg-red-50 text-red-700 border-red-200',
    dot: 'bg-red-500',
  },
};

const LEAD_SOURCE = {
  website: {
    label: 'Website',
    badge: 'bg-purple-50 text-purple-700 border-purple-200',
  },
  walk_in: {
    label: 'Walk In',
    badge: 'bg-cyan-50 text-cyan-700 border-cyan-200',
  },
  dsa: {
    label: 'DSA',
    badge: 'bg-orange-50 text-orange-700 border-orange-200',
  },
  referral: {
    label: 'Referral',
    badge: 'bg-pink-50 text-pink-700 border-pink-200',
  },
};

/* ============================================================
 * Helpers
 * ============================================================ */
function normalizeArray(response) {
  const payload = response?.data;

  if (Array.isArray(payload)) return payload;
  if (Array.isArray(payload?.data)) return payload.data;
  if (Array.isArray(payload?.leads)) return payload.leads;
  if (Array.isArray(payload?.data?.data)) return payload.data.data;

  return [];
}

function StatusBadge({ status }) {
  const config = LEAD_STATUS[status] || {
    label: status || '—',
    badge: 'bg-slate-50 text-slate-600 border-slate-200',
    dot: 'bg-slate-400',
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[10.5px] font-semibold ${config.badge}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${config.dot}`} />
      {config.label}
    </span>
  );
}

function SourceBadge({ source }) {
  const config = LEAD_SOURCE[source] || {
    label: source || '—',
    badge: 'bg-slate-50 text-slate-600 border-slate-200',
  };

  return (
    <span
      className={`inline-flex rounded-md border px-2 py-1 text-[10.5px] font-semibold ${config.badge}`}
    >
      {config.label}
    </span>
  );
}

/* ============================================================
 * Leads Page
 * ============================================================ */
function Leads() {
  const navigate = useNavigate();

  const [leads, setLeads] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [toast, setToast] = useState({
    open: false,
    type: 'success',
    message: '',
  });

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [sourceFilter, setSourceFilter] = useState('all');

  const showToast = (type, message) => {
    setToast({ open: true, type, message });
  };

  /* ------------------------------------------------------------
   * Fetch leads
   * ------------------------------------------------------------ */
  const fetchLeads = async () => {
    setLoading(true);
    setError('');

    try {
      const response = await api.get('/leads');
      setLeads(normalizeArray(response));
    } catch (err) {
      console.error('Leads fetch error:', err);
      setError(err.response?.data?.message || 'Could not load leads.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLeads();
  }, []);

  /* ------------------------------------------------------------
   * Filtered leads
   * ------------------------------------------------------------ */
  const filteredLeads = useMemo(() => {
    const safeLeads = Array.isArray(leads) ? leads : [];

    return safeLeads.filter((lead) => {
      const matchesSearch = [lead.name, lead.phone, lead.email]
        .filter(Boolean)
        .some((field) =>
          field.toLowerCase().includes(search.toLowerCase())
        );

      const matchesStatus =
        statusFilter === 'all' || lead.status === statusFilter;

      const matchesSource =
        sourceFilter === 'all' || lead.source === sourceFilter;

      return matchesSearch && matchesStatus && matchesSource;
    });
  }, [leads, search, statusFilter, sourceFilter]);

  /* ------------------------------------------------------------
   * Summary
   * ------------------------------------------------------------ */
  const summary = useMemo(() => {
    const safeLeads = Array.isArray(leads) ? leads : [];

    const total = safeLeads.length;
    const newLeads = safeLeads.filter((l) => l.status === 'new').length;
    const qualified = safeLeads.filter((l) => l.status === 'qualified').length;

    const totalValue = safeLeads.reduce(
      (sum, l) => sum + Number(l.loan_amount_required || 0),
      0
    );

    return { total, newLeads, qualified, totalValue };
  }, [leads]);

  const hasFilters =
    search || statusFilter !== 'all' || sourceFilter !== 'all';

  /* ============================================================
   * RENDER
   * ============================================================ */
  return (
    <div className="flex min-h-screen bg-[#f6f8fb]">
      <Sidebar />

      <main className="min-w-0 flex-1">
        {/* Header */}
        <header className="border-b border-slate-200 bg-white">
          <div className="flex items-center justify-between px-8 py-5">
            <div>
              <div className="flex items-center gap-2 text-xs font-medium text-slate-400">
                <span>Sales</span>
                <span>/</span>
                <span className="text-slate-600">Lead Management</span>
              </div>

              <h1 className="mt-1.5 text-2xl font-bold tracking-tight text-slate-950">
                Leads
              </h1>

              <p className="mt-1 text-sm text-slate-500">
                Manage and track all loan leads across channels.
              </p>
            </div>

            <button
              type="button"
              onClick={() => showToast('info', 'Lead creation coming soon.')}
              className="inline-flex h-10 items-center gap-2 rounded-lg bg-blue-600 px-4 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 focus:outline-none focus:ring-4 focus:ring-blue-600/15"
            >
              <svg
                className="h-4 w-4"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <path d="M12 5v14" />
                <path d="M5 12h14" />
              </svg>
              Add Lead
            </button>
          </div>
        </header>

        <div className="p-8">
          {/* Summary Cards */}
          {!loading && leads.length > 0 && (
            <section className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
              <SummaryCard
                label="Total Leads"
                value={summary.total}
                helper="All leads in the system"
                icon={
                  <svg
                    className="h-5 w-5"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                  >
                    <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
                    <circle cx="9" cy="7" r="4" />
                    <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
                    <path d="M16 3.13a4 4 0 0 1 0 7.75" />
                  </svg>
                }
              />

              <SummaryCard
                label="New Leads"
                value={summary.newLeads}
                color="text-blue-700"
                helper="Awaiting first contact"
                iconBg="bg-blue-50"
                iconColor="text-blue-600"
                icon={
                  <svg
                    className="h-5 w-5"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                  >
                    <circle cx="12" cy="12" r="10" />
                    <path d="M12 8v4l3 3" />
                  </svg>
                }
              />

              <SummaryCard
                label="Qualified"
                value={summary.qualified}
                color="text-emerald-700"
                helper="Ready for application"
                iconBg="bg-emerald-50"
                iconColor="text-emerald-600"
                icon={
                  <svg
                    className="h-5 w-5"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                  >
                    <path d="M9 12l2 2 4-4" />
                    <circle cx="12" cy="12" r="10" />
                  </svg>
                }
              />

              <SummaryCard
                label="Total Value"
                value={formatCurrency(summary.totalValue, { compact: true })}
                color="text-violet-700"
                helper="Combined loan requirement"
                iconBg="bg-violet-50"
                iconColor="text-violet-600"
                icon={
                  <svg
                    className="h-5 w-5"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                  >
                    <line x1="12" y1="1" x2="12" y2="23" />
                    <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
                  </svg>
                }
              />
            </section>
          )}

          {error && (
            <div className="mb-5 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-700">
              {error}
            </div>
          )}

          {/* Workspace */}
          <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
            {/* Toolbar */}
            <div className="flex flex-col gap-3 border-b border-slate-200 px-5 py-4 xl:flex-row xl:items-center xl:justify-between">
              <div>
                <h2 className="text-sm font-semibold text-slate-900">
                  Lead directory
                </h2>

                <p className="mt-0.5 text-xs text-slate-500">
                  {loading
                    ? 'Loading leads...'
                    : `${filteredLeads.length} of ${leads.length} leads shown`}
                </p>
              </div>

              <div className="flex flex-col gap-2 sm:flex-row">
                <div className="relative sm:w-64">
                  <svg
                    className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                  >
                    <circle cx="11" cy="11" r="7" />
                    <path d="m20 20-3.5-3.5" />
                  </svg>

                  <input
                    type="search"
                    value={search}
                    onChange={(event) => setSearch(event.target.value)}
                    placeholder="Search name, phone, email..."
                    className="h-9 w-full rounded-lg border border-slate-300 bg-white pl-9 pr-3 text-xs text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-blue-600 focus:ring-3 focus:ring-blue-600/10"
                  />
                </div>

                <select
                  value={statusFilter}
                  onChange={(event) => setStatusFilter(event.target.value)}
                  className="h-9 rounded-lg border border-slate-300 bg-white px-3 text-xs font-medium text-slate-700 outline-none focus:border-blue-600"
                >
                  <option value="all">All statuses</option>
                  <option value="new">New</option>
                  <option value="in_progress">In progress</option>
                  <option value="qualified">Qualified</option>
                  <option value="rejected">Rejected</option>
                </select>

                <select
                  value={sourceFilter}
                  onChange={(event) => setSourceFilter(event.target.value)}
                  className="h-9 rounded-lg border border-slate-300 bg-white px-3 text-xs font-medium text-slate-700 outline-none focus:border-blue-600"
                >
                  <option value="all">All sources</option>
                  <option value="website">Website</option>
                  <option value="walk_in">Walk In</option>
                  <option value="dsa">DSA</option>
                  <option value="referral">Referral</option>
                </select>
              </div>
            </div>

            {loading ? (
              <Loader message="Loading leads..." />
            ) : filteredLeads.length === 0 ? (
              <EmptyState
                icon={(props) => (
                  <svg
                    {...props}
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.7"
                  >
                    <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
                    <circle cx="9" cy="7" r="4" />
                  </svg>
                )}
                title={hasFilters ? 'No matching leads' : 'No leads yet'}
                description={
                  hasFilters
                    ? 'Try adjusting your search or filters.'
                    : 'Get started by adding your first lead.'
                }
              />
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[1000px] text-left">
                  <thead>
                    <tr className="border-b border-slate-200 bg-slate-50/70">
                      <th className="px-5 py-3 text-[10px] font-semibold uppercase tracking-[0.08em] text-slate-500">
                        Applicant
                      </th>
                      <th className="px-5 py-3 text-[10px] font-semibold uppercase tracking-[0.08em] text-slate-500">
                        Contact
                      </th>
                      <th className="px-5 py-3 text-[10px] font-semibold uppercase tracking-[0.08em] text-slate-500">
                        Loan amount
                      </th>
                      <th className="px-5 py-3 text-[10px] font-semibold uppercase tracking-[0.08em] text-slate-500">
                        Source
                      </th>
                      <th className="px-5 py-3 text-[10px] font-semibold uppercase tracking-[0.08em] text-slate-500">
                        Status
                      </th>
                      <th className="px-5 py-3 text-[10px] font-semibold uppercase tracking-[0.08em] text-slate-500">
                        Actions
                      </th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-slate-100">
                    {filteredLeads.map((lead) => (
                      <tr
                        key={lead.id}
                        className="transition hover:bg-slate-50/60"
                      >
                        {/* Applicant (clickable) */}
                        <td className="px-5 py-4">
                          <button
                            type="button"
                            onClick={() => navigate(`/leads/${lead.id}`)}
                            className="flex items-center gap-3 text-left transition hover:opacity-80"
                          >
                            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-blue-50 text-xs font-bold uppercase text-blue-700">
                              {lead.name?.charAt(0) || '?'}
                            </div>

                            <div>
                              <p className="text-[13px] font-semibold text-blue-700 underline-offset-2 hover:underline">
                                {lead.name}
                              </p>
                              <p className="mt-0.5 text-[10.5px] text-slate-400">
                                Lead #{lead.id}
                              </p>
                            </div>
                          </button>
                        </td>

                        <td className="px-5 py-4">
                          <p className="text-[12.5px] font-medium text-slate-700">
                            {lead.phone}
                          </p>
                          {lead.email && (
                            <p className="mt-0.5 text-[10.5px] text-slate-400">
                              {lead.email}
                            </p>
                          )}
                        </td>

                        <td className="px-5 py-4 text-[12.5px] font-semibold text-slate-900">
                          {formatCurrency(lead.loan_amount_required)}
                        </td>

                        <td className="px-5 py-4">
                          <SourceBadge source={lead.source} />
                        </td>

                        <td className="px-5 py-4">
                          <StatusBadge status={lead.status} />
                        </td>

                        {/* Actions — Single View Details Button (Left Aligned) */}
                        <td className="px-5 py-4">
                          <button
                            type="button"
                            onClick={() => navigate(`/leads/${lead.id}`)}
                            className="inline-flex items-center gap-1.5 rounded-md bg-[#0f2d52] px-3 py-1.5 text-[11px] font-semibold text-white transition hover:bg-[#153d6e]"
                          >
                            View Details
                            <svg
                              className="h-3 w-3"
                              viewBox="0 0 24 24"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="2.5"
                            >
                              <path d="M5 12h14" />
                              <path d="m12 5 7 7-7 7" />
                            </svg>
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </div>
      </main>

      {/* Toast */}
      <Toast
        open={toast.open}
        type={toast.type}
        message={toast.message}
        onClose={() => setToast((current) => ({ ...current, open: false }))}
      />
    </div>
  );
}

export default Leads;