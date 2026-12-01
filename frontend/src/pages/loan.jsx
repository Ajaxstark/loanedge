import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Sidebar from '../components/Sidebar';
import api from '../api/axios';
import { formatCurrency, formatDate } from '../utils/format';
import { LOAN_STATUS } from '../constants/status';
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

function StatusBadge({ status }) {
  const config = LOAN_STATUS[status] || {
    label: status || '—',
    badge: 'bg-slate-50 text-slate-600 border-slate-200',
  };
  return (
    <span
      className={`inline-flex rounded-full border px-2.5 py-1 text-[10.5px] font-semibold capitalize ${config.badge}`}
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
 * Loan Page (Global List)
 * ============================================================ */
function Loan() {
  const navigate = useNavigate();
  const [loans, setLoans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  /* ------------------------------------------------------------
   * Fetch loans
   * ------------------------------------------------------------ */
  const fetchLoans = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await api.get('/loans');
      setLoans(normalizeArray(response));
    } catch (err) {
      console.error('Loans fetch error:', err);
      setError(err.response?.data?.message || 'Unable to load loans.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLoans();
  }, []);

  /* ------------------------------------------------------------
   * Summary
   * ------------------------------------------------------------ */
  const summary = useMemo(() => {
    const safeLoans = Array.isArray(loans) ? loans : [];
    const total = safeLoans.length;
    const sanctioned = safeLoans.filter((l) => l.status === 'sanctioned').length;
    const disbursedActive = safeLoans.filter(
      (l) => l.status === 'disbursed' || l.status === 'active'
    ).length;
    const totalDisbursedAmount = safeLoans
      .filter(
        (l) =>
          l.status === 'disbursed' ||
          l.status === 'active' ||
          l.status === 'closed'
      )
      .reduce((sum, l) => sum + Number(l.principal_amount || 0), 0);

    return { total, sanctioned, disbursedActive, totalDisbursedAmount };
  }, [loans]);

  /* ------------------------------------------------------------
   * Filtered loans
   * ------------------------------------------------------------ */
  const filteredLoans = useMemo(() => {
    const safeLoans = Array.isArray(loans) ? loans : [];
    const query = search.trim().toLowerCase();

    return safeLoans.filter((loan) => {
      const leadName = loan.lead?.name?.toLowerCase() || '';
      const matchesSearch =
        !query ||
        leadName.includes(query) ||
        String(loan.lead_id).includes(query);

      const matchesStatus =
        statusFilter === 'all' || loan.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [loans, search, statusFilter]);

  const hasFilters = search || statusFilter !== 'all';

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
                <span className="text-slate-600">Loans</span>
              </div>
              <h1 className="mt-1.5 text-2xl font-bold tracking-tight text-slate-950">
                Loans
              </h1>
              <p className="mt-1 text-sm text-slate-500">
                Manage sanctioned, disbursed and closed loans.
              </p>
            </div>
          </div>
        </header>

        <div className="p-8">
          {/* Summary */}
          <section className="mb-6 rounded-xl border border-slate-200 bg-white px-6 py-5 shadow-sm">
            <div className="grid grid-cols-2 gap-y-5 sm:grid-cols-4 sm:divide-x sm:divide-slate-100">
              <div className="sm:pr-6">
                <SummaryItem label="Total loans" value={summary.total} />
              </div>
              <div className="sm:px-6">
                <SummaryItem
                  label="Sanctioned"
                  value={summary.sanctioned}
                  color="text-blue-700"
                />
              </div>
              <div className="sm:px-6">
                <SummaryItem
                  label="Disbursed / Active"
                  value={summary.disbursedActive}
                  color="text-emerald-700"
                />
              </div>
              <div className="sm:pl-6">
                <SummaryItem
                  label="Total disbursed"
                  value={formatCurrency(summary.totalDisbursedAmount, { compact: true })}
                  color="text-violet-700"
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
                  Loan Portfolio
                </h2>
                <p className="mt-0.5 text-xs text-slate-500">
                  {loading
                    ? 'Loading loans...'
                    : `${filteredLoans.length} of ${loans.length} loans shown`}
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
                  value={statusFilter}
                  onChange={(event) => setStatusFilter(event.target.value)}
                  className="h-9 rounded-lg border border-slate-300 bg-white px-3 text-xs font-medium text-slate-700 outline-none focus:border-blue-600"
                >
                  <option value="all">All statuses</option>
                  <option value="sanctioned">Sanctioned</option>
                  <option value="disbursed">Disbursed</option>
                  <option value="active">Active</option>
                  <option value="closed">Closed</option>
                </select>
              </div>
            </div>

            {loading ? (
              <Loader message="Loading loans..." />
            ) : filteredLoans.length === 0 ? (
              <EmptyState
                icon={(props) => (
                  <svg
                    {...props}
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.7"
                  >
                    <rect x="2" y="5" width="20" height="14" rx="2" />
                    <line x1="2" y1="10" x2="22" y2="10" />
                  </svg>
                )}
                title={
                  hasFilters
                    ? 'No loans match these filters'
                    : 'No loans yet'
                }
                description={
                  hasFilters
                    ? 'Change your filters to view other loans.'
                    : 'Loans will appear here once an approval is approved and loan is sanctioned.'
                }
              />
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[1100px] text-left">
                  <thead>
                    <tr className="border-b border-slate-200 bg-slate-50/70">
                      <th className="px-5 py-3 text-[10px] font-semibold uppercase tracking-[0.08em] text-slate-500">
                        Applicant
                      </th>
                      <th className="px-5 py-3 text-[10px] font-semibold uppercase tracking-[0.08em] text-slate-500">
                        Product
                      </th>
                      <th className="px-5 py-3 text-[10px] font-semibold uppercase tracking-[0.08em] text-slate-500">
                        Principal
                      </th>
                      <th className="px-5 py-3 text-[10px] font-semibold uppercase tracking-[0.08em] text-slate-500">
                        Interest
                      </th>
                      <th className="px-5 py-3 text-[10px] font-semibold uppercase tracking-[0.08em] text-slate-500">
                        Tenure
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
                    {filteredLoans.map((loan) => (
                      <tr
                        key={loan.id}
                        className="transition hover:bg-slate-50/60"
                      >
                        <td className="px-5 py-4">
                          <button
                            type="button"
                            onClick={() => navigate(`/loans/${loan.lead_id}`)}
                            className="flex items-center gap-3 text-left transition hover:opacity-80"
                          >
                            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-blue-50 text-xs font-bold uppercase text-blue-700">
                              {loan.lead?.name?.charAt(0) || '?'}
                            </div>
                            <div>
                              <p className="text-[13px] font-semibold text-blue-700 underline-offset-2 hover:underline">
                                {loan.lead?.name || 'Unknown applicant'}
                              </p>
                              <p className="mt-0.5 text-[10.5px] text-slate-400">
                                Lead #{loan.lead_id}
                              </p>
                            </div>
                          </button>
                        </td>

                        <td className="px-5 py-4 text-[12.5px] text-slate-700">
                          {loan.loan_product?.name ||
                            loan.loanProduct?.name ||
                            '—'}
                        </td>

                        <td className="px-5 py-4 text-[12.5px] font-semibold text-slate-900">
                          {formatCurrency(loan.principal_amount)}
                        </td>

                        <td className="px-5 py-4 text-[12.5px] text-slate-700">
                          {loan.interest_rate}%
                        </td>

                        <td className="px-5 py-4 text-[12.5px] text-slate-700">
                          {loan.tenure_months} months
                        </td>

                        <td className="px-5 py-4">
                          <StatusBadge status={loan.status} />
                        </td>

                        <td className="px-5 py-4">
                          <button
                            type="button"
                            onClick={() => navigate(`/loans/${loan.lead_id}`)}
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

export default Loan;