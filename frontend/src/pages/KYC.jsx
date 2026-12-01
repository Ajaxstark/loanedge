import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Sidebar from '../components/Sidebar';
import api from '../api/axios';
import { formatDate } from '../utils/format';
import { DOCUMENT_TYPE } from '../constants/status';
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

function formatDateTime(value) {
  if (!value) return '—';

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return '—';

  return new Intl.DateTimeFormat('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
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

function StatusPill({ count, label, color }) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10.5px] font-semibold ${color}`}
    >
      <span className="font-bold">{count}</span>
      <span className="font-medium">{label}</span>
    </span>
  );
}

/* ============================================================
 * KYC Page (Global List — Lead-wise)
 * ============================================================ */
function KYC() {
  const navigate = useNavigate();

  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [search, setSearch] = useState('');

  /* ------------------------------------------------------------
   * Fetch all documents
   * ------------------------------------------------------------ */
  const fetchDocuments = async () => {
    setLoading(true);
    setError('');

    try {
      const response = await api.get('/kyc');
      setDocuments(normalizeArray(response));
    } catch (err) {
      console.error('KYC fetch error:', err);
      setError(
        err.response?.data?.message ||
          'Unable to load KYC documents. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDocuments();
  }, []);

  /* ------------------------------------------------------------
   * Group documents by Lead
   * ------------------------------------------------------------ */
  const leads = useMemo(() => {
    const safeDocs = Array.isArray(documents) ? documents : [];
    const map = {};

    safeDocs.forEach((doc) => {
      const leadId = doc.lead_id;

      if (!map[leadId]) {
        map[leadId] = {
          lead_id: leadId,
          lead_name: doc.lead?.name || 'Unknown applicant',
          lead_email: doc.lead?.email || null,
          created_at: doc.lead?.created_at || doc.created_at,
          documents: [],
          total: 0,
          approved: 0,
          pending: 0,
          rejected: 0,
          types: new Set(),
        };
      }

      map[leadId].documents.push(doc);
      map[leadId].total += 1;
      map[leadId].types.add(doc.document_type);

      if (doc.status === 'approved') map[leadId].approved += 1;
      else if (doc.status === 'pending') map[leadId].pending += 1;
      else if (doc.status === 'rejected') map[leadId].rejected += 1;

      // Use the latest document date if lead date not available
      if (!doc.lead?.created_at && doc.created_at) {
        const currentDate = new Date(map[leadId].created_at);
        const docDate = new Date(doc.created_at);

        if (docDate > currentDate) {
          map[leadId].created_at = doc.created_at;
        }
      }
    });

    return Object.values(map)
      .map((lead) => ({
        ...lead,
        types: Array.from(lead.types),
      }))
      .sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
  }, [documents]);

  /* ------------------------------------------------------------
   * Filtered leads
   * ------------------------------------------------------------ */
  const filteredLeads = useMemo(() => {
    const query = search.trim().toLowerCase();

    return leads.filter((lead) => {
      if (!query) return true;

      const nameMatch = lead.lead_name.toLowerCase().includes(query);
      const emailMatch = lead.lead_email?.toLowerCase().includes(query);
      const leadIdMatch = String(lead.lead_id).includes(query);

      return nameMatch || emailMatch || leadIdMatch;
    });
  }, [leads, search]);

  /* ------------------------------------------------------------
   * Summary
   * ------------------------------------------------------------ */
  const summary = useMemo(() => {
    const safeDocs = Array.isArray(documents) ? documents : [];

    return {
      totalLeads: leads.length,
      totalDocs: safeDocs.length,
      pending: safeDocs.filter((d) => d.status === 'pending').length,
      approved: safeDocs.filter((d) => d.status === 'approved').length,
      rejected: safeDocs.filter((d) => d.status === 'rejected').length,
    };
  }, [documents, leads]);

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
                <span>Operations</span>
                <span>/</span>
                <span className="text-slate-600">KYC Verification</span>
              </div>

              <h1 className="mt-1.5 text-2xl font-bold tracking-tight text-slate-950">
                KYC Documents
              </h1>

              <p className="mt-1 text-sm text-slate-500">
                Review identity, financial and supporting customer documents.
              </p>
            </div>
          </div>
        </header>

        <div className="p-8">
          {/* Summary */}
          <section className="mb-6 rounded-xl border border-slate-200 bg-white px-6 py-5 shadow-sm">
            <div className="grid grid-cols-2 gap-y-5 sm:grid-cols-5 sm:divide-x sm:divide-slate-100">
              <div className="sm:pr-6">
                <SummaryItem label="Total Leads" value={summary.totalLeads} />
              </div>
              <div className="sm:px-6">
                <SummaryItem
                  label="Total Documents"
                  value={summary.totalDocs}
                />
              </div>
              <div className="sm:px-6">
                <SummaryItem
                  label="Pending review"
                  value={summary.pending}
                  color="text-amber-700"
                />
              </div>
              <div className="sm:px-6">
                <SummaryItem
                  label="Approved"
                  value={summary.approved}
                  color="text-emerald-700"
                />
              </div>
              <div className="sm:pl-6">
                <SummaryItem
                  label="Rejected"
                  value={summary.rejected}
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
                  Applicants with Documents
                </h2>

                <p className="mt-0.5 text-xs text-slate-500">
                  {loading
                    ? 'Loading...'
                    : `${filteredLeads.length} of ${leads.length} applicants shown`}
                </p>
              </div>

              <div className="relative sm:w-72">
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
            </div>

            {loading ? (
              <Loader message="Loading KYC documents..." />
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
                    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                    <path d="M14 2v6h6" />
                    <path d="M9 15l2 2 4-4" />
                  </svg>
                )}
                title="No KYC documents available"
                description="Uploaded customer documents will appear here for verification."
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
                        Created On
                      </th>
                      <th className="px-5 py-3 text-[10px] font-semibold uppercase tracking-[0.08em] text-slate-500">
                        Documents
                      </th>
                      <th className="px-5 py-3 text-[10px] font-semibold uppercase tracking-[0.08em] text-slate-500">
                        Verification Status
                      </th>
                      <th className="px-5 py-3 text-[10px] font-semibold uppercase tracking-[0.08em] text-slate-500">
                        Actions
                      </th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-slate-100">
                    {filteredLeads.map((lead) => (
                      <tr
                        key={lead.lead_id}
                        className="transition hover:bg-slate-50/60"
                      >
                        {/* Applicant */}
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-3">
                            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-blue-50 text-sm font-bold uppercase text-blue-700">
                              {lead.lead_name?.charAt(0) || '?'}
                            </div>

                            <div>
                              <p className="text-[13px] font-semibold text-slate-900">
                                {lead.lead_name}
                              </p>
                              <p className="mt-0.5 text-[10.5px] text-slate-400">
                                Lead #{lead.lead_id}
                              </p>
                            </div>
                          </div>
                        </td>

                        {/* Created On */}
                        <td className="px-5 py-4">
                          <p className="text-[12px] font-medium text-slate-700">
                            {formatDateTime(lead.created_at)}
                          </p>
                        </td>

                        {/* Documents */}
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-2">
                            <span className="text-[13px] font-semibold text-slate-900">
                              {lead.total}
                            </span>
                            <span className="text-[11px] text-slate-500">
                              {lead.total === 1
                                ? 'document'
                                : 'documents'}
                            </span>
                          </div>

                          <div className="mt-1.5 flex flex-wrap gap-1">
                            {lead.types.map((type) => {
                              const config = DOCUMENT_TYPE[type] || {
                                label: type,
                                badge:
                                  'border-slate-200 bg-slate-50 text-slate-600',
                              };

                              return (
                                <span
                                  key={type}
                                  className={`inline-flex rounded border px-1.5 py-0.5 text-[9.5px] font-semibold ${config.badge}`}
                                >
                                  {config.label}
                                </span>
                              );
                            })}
                          </div>
                        </td>

                        {/* Verification */}
                        <td className="px-5 py-4">
                          <div className="flex flex-wrap gap-1.5">
                            {lead.approved > 0 && (
                              <StatusPill
                                count={lead.approved}
                                label="Verified"
                                color="border-emerald-200 bg-emerald-50 text-emerald-700"
                              />
                            )}

                            {lead.pending > 0 && (
                              <StatusPill
                                count={lead.pending}
                                label="Pending"
                                color="border-amber-200 bg-amber-50 text-amber-700"
                              />
                            )}

                            {lead.rejected > 0 && (
                              <StatusPill
                                count={lead.rejected}
                                label="Rejected"
                                color="border-red-200 bg-red-50 text-red-700"
                              />
                            )}
                          </div>
                        </td>

                        {/* Actions */}
                        <td className="px-5 py-4">
                          <button
                            type="button"
                            onClick={() => navigate(`/kyc/${lead.lead_id}`)}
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

export default KYC;