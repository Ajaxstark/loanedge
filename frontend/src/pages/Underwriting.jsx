import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Sidebar from '../components/Sidebar';
import api from '../api/axios';
import { formatDate } from '../utils/format';
import { Loader, EmptyState } from '../components/ui';

/* ============================================================
 * Helpers
 * ============================================================ */
function normalizeArray(response) {
  const payload = response?.data;
  if (Array.isArray(payload)) return payload;
  if (Array.isArray(payload?.data)) return payload.data;
  if (Array.isArray(payload?.data?.data)) return payload.data.data;
  return [];
}

const RISK_STYLES = {
  low: {
    label: 'Low Risk',
    badge: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  },
  medium: {
    label: 'Medium Risk',
    badge: 'bg-amber-50 text-amber-700 border-amber-200',
  },
  high: {
    label: 'High Risk',
    badge: 'bg-red-50 text-red-700 border-red-200',
  },
};

function RiskBadge({ risk }) {
  if (!risk) return <span className="text-xs text-slate-400">—</span>;
  const config = RISK_STYLES[risk] || {
    label: risk,
    badge: 'bg-slate-50 text-slate-600 border-slate-200',
  };
  return (
    <span
      className={`inline-flex rounded-full border px-2.5 py-1 text-[10.5px] font-semibold ${config.badge}`}
    >
      {config.label}
    </span>
  );
}

function SummaryItem({ label, value, color = 'text-slate-900' }) {
  return (
    <div>
      <p className="text-[10px] font-semibold uppercase tracking-[0.09em] text-slate-400">
        {label}
      </p>
      <p className={`mt-1 text-lg font-semibold ${color}`}>{value}</p>
    </div>
  );
}

/* ============================================================
 * Underwriting Page (Global List)
 * ============================================================ */
function Underwriting() {
  const navigate = useNavigate();
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [riskFilter, setRiskFilter] = useState('all');

  /* ------------------------------------------------------------
   * Fetch all underwriting reports
   * ------------------------------------------------------------ */
  const fetchReports = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await api.get('/underwriting');
      setReports(normalizeArray(response));
    } catch (err) {
      console.error('Underwriting fetch error:', err);
      setError(
        err.response?.data?.message ||
          'Unable to load underwriting reports. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReports();
  }, []);

  /* ------------------------------------------------------------
   * Summary
   * ------------------------------------------------------------ */
  const summary = useMemo(() => {
    const safeReports = Array.isArray(reports) ? reports : [];
    return {
      total: safeReports.length,
      low: safeReports.filter((r) => r.risk_category === 'low').length,
      medium: safeReports.filter((r) => r.risk_category === 'medium').length,
      high: safeReports.filter((r) => r.risk_category === 'high').length,
    };
  }, [reports]);

  /* ------------------------------------------------------------
   * Filtered reports
   * ------------------------------------------------------------ */
  const filteredReports = useMemo(() => {
    const safeReports = Array.isArray(reports) ? reports : [];
    const query = search.trim().toLowerCase();

    return safeReports.filter((report) => {
      const leadName = report.lead?.name?.toLowerCase() || '';
      const matchesSearch =
        !query ||
        leadName.includes(query) ||
        String(report.lead_id).includes(query);

      const matchesRisk =
        riskFilter === 'all' || report.risk_category === riskFilter;

      return matchesSearch && matchesRisk;
    });
  }, [reports, search, riskFilter]);

  const hasFilters = search || riskFilter !== 'all';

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
                <span>Credit</span>
                <span>/</span>
                <span className="text-slate-600">Underwriting</span>
              </div>
              <h1 className="mt-1.5 text-2xl font-bold tracking-tight text-slate-950">
                Underwriting Reports
              </h1>
              <p className="mt-1 text-sm text-slate-500">
                Risk assessment and credit scores across all applicants.
              </p>
            </div>
          </div>
        </header>

        <div className="p-8">
          {/* Summary */}
          <section className="mb-6 rounded-xl border border-slate-200 bg-white px-6 py-5 shadow-sm">
            <div className="grid grid-cols-2 gap-y-5 sm:grid-cols-4 sm:divide-x sm:divide-slate-100">
              <div className="sm:pr-6">
                <SummaryItem label="Total Reports" value={summary.total} />
              </div>
              <div className="sm:px-6">
                <SummaryItem
                  label="Low Risk"
                  value={summary.low}
                  color="text-emerald-700"
                />
              </div>
              <div className="sm:px-6">
                <SummaryItem
                  label="Medium Risk"
                  value={summary.medium}
                  color="text-amber-700"
                />
              </div>
              <div className="sm:pl-6">
                <SummaryItem
                  label="High Risk"
                  value={summary.high}
                  color="text-red-700"
                />
              </div>
            </div>
          </section>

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
                  Assessment Queue
                </h2>
                <p className="mt-0.5 text-xs text-slate-500">
                  {loading
                    ? 'Loading reports...'
                    : `${filteredReports.length} of ${reports.length} reports shown`}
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
                    placeholder="Search applicant..."
                    className="h-9 w-full rounded-lg border border-slate-300 bg-white pl-9 pr-3 text-xs outline-none focus:border-blue-600 focus:ring-3 focus:ring-blue-600/10"
                  />
                </div>
                <select
                  value={riskFilter}
                  onChange={(event) => setRiskFilter(event.target.value)}
                  className="h-9 rounded-lg border border-slate-300 bg-white px-3 text-xs font-medium text-slate-700 outline-none focus:border-blue-600"
                >
                  <option value="all">All risk levels</option>
                  <option value="low">Low risk</option>
                  <option value="medium">Medium risk</option>
                  <option value="high">High risk</option>
                </select>
              </div>
            </div>

            {loading ? (
              <Loader message="Loading underwriting reports..." />
            ) : filteredReports.length === 0 ? (
              <EmptyState
                icon={(props) => (
                  <svg
                    {...props}
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.7"
                  >
                    <path d="M9 11l3 3L22 4" />
                    <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" />
                  </svg>
                )}
                title={
                  hasFilters
                    ? 'No reports match these filters'
                    : 'No underwriting reports yet'
                }
                description={
                  hasFilters
                    ? 'Change your filters to view other reports.'
                    : 'Generate a CIBIL score from a Lead Detail page to create a report.'
                }
              />
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[900px] text-left">
                  <thead>
                    <tr className="border-b border-slate-200 bg-slate-50/70">
                      <th className="px-5 py-3 text-[10px] font-semibold uppercase tracking-[0.08em] text-slate-500">
                        Applicant
                      </th>
                      <th className="px-5 py-3 text-[10px] font-semibold uppercase tracking-[0.08em] text-slate-500">
                        Date
                      </th>
                      <th className="px-5 py-3 text-[10px] font-semibold uppercase tracking-[0.08em] text-slate-500">
                        CIBIL Score
                      </th>
                      <th className="px-5 py-3 text-[10px] font-semibold uppercase tracking-[0.08em] text-slate-500">
                        Risk Category
                      </th>
                      <th className="px-5 py-3 text-[10px] font-semibold uppercase tracking-[0.08em] text-slate-500">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filteredReports.map((report) => (
                      <tr
                        key={report.id}
                        className="transition hover:bg-slate-50/60"
                      >
                        <td className="px-5 py-4">
                          <button
                            type="button"
                            onClick={() =>
                              navigate(`/underwriting/${report.lead_id}`)
                            }
                            className="flex items-center gap-3 text-left transition hover:opacity-80"
                          >
                            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-blue-50 text-xs font-bold uppercase text-blue-700">
                              {report.lead?.name?.charAt(0) || '?'}
                            </div>
                            <div>
                              <p className="text-[13px] font-semibold text-blue-700 underline-offset-2 hover:underline">
                                {report.lead?.name || 'Unknown applicant'}
                              </p>
                              <p className="mt-0.5 text-[10.5px] text-slate-400">
                                Lead #{report.lead_id}
                              </p>
                            </div>
                          </button>
                        </td>
                        <td className="px-5 py-4 text-xs text-slate-600">
                          {formatDate(report.created_at)}
                        </td>
                        <td className="px-5 py-4 text-[13px] font-semibold text-slate-900">
                          {report.cibil_score}
                        </td>
                        <td className="px-5 py-4">
                          <RiskBadge risk={report.risk_category} />
                        </td>
                        <td className="px-5 py-4">
                          <button
                            type="button"
                            onClick={() =>
                              navigate(`/underwriting/${report.lead_id}`)
                            }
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
    </div>
  );
}

export default Underwriting;