import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Sidebar from '../components/Sidebar';
import api from '../api/axios';
import { formatCurrency, formatDate, formatLabel } from '../utils/format';
import { Loader, Toast } from '../components/ui';

/* ============================================================
 * Helpers
 * ============================================================ */
function normalizeObject(response) {
  return response?.data?.data || null;
}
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

function InfoCard({ label, value, helper }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <p className="text-[10px] font-semibold uppercase tracking-[0.08em] text-slate-400">
        {label}
      </p>
      <p className="mt-1.5 text-base font-bold text-slate-900">{value || '—'}</p>
      {helper && (
        <p className="mt-1 text-[10.5px] text-slate-400">{helper}</p>
      )}
    </div>
  );
}

/* ============================================================
 * UnderwritingDetail Page
 * ============================================================ */
function UnderwritingDetail() {
  const { leadId } = useParams();
  const navigate = useNavigate();
  const [lead, setLead] = useState(null);
  const [application, setApplication] = useState(null);
  const [cibil, setCibil] = useState(null);
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState('');
  const [toast, setToast] = useState({
    open: false,
    type: 'success',
    message: '',
  });

  const showToast = (type, message) => {
    setToast({ open: true, type, message });
  };

  /* ------------------------------------------------------------
   * Fetch lead details + existing reports
   * ------------------------------------------------------------ */
  const fetchData = async () => {
    setLoading(true);
    setError('');
    try {
      // Lead + Application details
      const leadRes = await api.get(`/leads/${leadId}/details`);
      const leadData = normalizeObject(leadRes);
      setLead(leadData?.lead || null);
      setApplication(leadData?.application || null);

      // Existing underwriting reports
      const reportsRes = await api.get(`/underwriting/lead/${leadId}`);
      setReports(normalizeArray(reportsRes));

      // If application already has underwriting, fetch it
      if (leadData?.underwriting) {
        setCibil({
          score: leadData.underwriting.cibil_score,
          risk_category: leadData.underwriting.risk_category,
        });
      }
    } catch (err) {
      console.error('Underwriting fetch error:', err);
      setError(
        err.response?.data?.message || 'Could not load underwriting data.'
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [leadId]);

  /* ------------------------------------------------------------
   * Generate CIBIL Score (Mock)
   * ------------------------------------------------------------ */
  const handleGenerateCibil = async () => {
    setGenerating(true);
    setError('');
    try {
      const response = await api.get(`/cibil/generate/${leadId}`);
      const data = response?.data?.data;
      setCibil({
        score: data.score,
        risk_category: data.risk_category,
      });
      showToast(
        'success',
        `CIBIL Score generated: ${data.score} (${formatLabel(data.risk_category)} Risk)`
      );
      await fetchData();
    } catch (err) {
      console.error('CIBIL generate error:', err);
      setError(
        err.response?.data?.message || 'Could not generate CIBIL score.'
      );
    } finally {
      setGenerating(false);
    }
  };

  /* ------------------------------------------------------------
   * Loading State
   * ------------------------------------------------------------ */
  if (loading) {
    return (
      <div className="flex min-h-screen bg-[#f6f8fb]">
        <Sidebar />
        <main className="min-w-0 flex-1">
          <Loader message="Loading underwriting data..." minHeight="100vh" />
        </main>
      </div>
    );
  }

  if (error || !lead) {
    return (
      <div className="flex min-h-screen bg-[#f6f8fb]">
        <Sidebar />
        <main className="min-w-0 flex-1 p-8">
          <div className="rounded-xl border border-red-200 bg-red-50 px-5 py-4 text-sm text-red-700">
            {error || 'Lead not found.'}
          </div>
        </main>
      </div>
    );
  }

  /* ------------------------------------------------------------
   * Derived values
   * ------------------------------------------------------------ */
  const monthlyIncome = Number(application?.monthly_income || 0);
  const existingEmi = Number(application?.existing_emi || 0);
  const requestedAmount = Number(application?.requested_amount || 0);
  const foir = monthlyIncome > 0 ? ((existingEmi / monthlyIncome) * 100).toFixed(1) : '0.0';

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
              <button
                type="button"
                onClick={() => navigate(`/leads/${leadId}`)}
                className="mb-2 inline-flex items-center gap-1 text-[11px] font-semibold text-slate-500 transition hover:text-blue-700"
              >
                <svg
                  className="h-3 w-3"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.5"
                >
                  <path d="M19 12H5" />
                  <path d="M12 19l-7-7 7-7" />
                </svg>
                Back to Lead
              </button>
              <h1 className="mt-1.5 text-2xl font-bold tracking-tight text-slate-950">
                Underwriting · {lead.name}
              </h1>
              <p className="mt-1 text-sm text-slate-500">
                Lead #{lead.id} · Risk assessment and credit score
              </p>
            </div>
            <div className="flex items-center gap-2">
              {!cibil && (
                <button
                  type="button"
                  onClick={handleGenerateCibil}
                  disabled={generating}
                  className="inline-flex h-10 items-center gap-2 rounded-lg bg-blue-600 px-4 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 focus:outline-none focus:ring-4 focus:ring-blue-600/15 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {generating ? (
                    <>
                      <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                      Generating...
                    </>
                  ) : (
                    <>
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
                      Generate CIBIL Score
                    </>
                  )}
                </button>
              )}
              {cibil && (
                <button
                  type="button"
                  onClick={() => navigate(`/approval/${leadId}`)}
                  className="inline-flex h-10 items-center gap-2 rounded-lg bg-[#0f2d52] px-4 text-sm font-semibold text-white shadow-sm transition hover:bg-[#153d6e]"
                >
                  Next: Approval
                  <svg
                    className="h-4 w-4"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                  >
                    <path d="M5 12h14" />
                    <path d="m13 6 6 6-6 6" />
                  </svg>
                </button>
              )}
            </div>
          </div>
        </header>

        <div className="p-8">
          {error && (
            <div className="mb-5 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-700">
              {error}
            </div>
          )}

          {/* Applicant Financial Data */}
          <section className="mb-6">
            <h2 className="mb-3 text-sm font-semibold text-slate-900">
              Applicant Financial Data
            </h2>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
              <InfoCard
                label="Monthly Income"
                value={formatCurrency(monthlyIncome)}
                helper="From application"
              />
              <InfoCard
                label="Existing EMI"
                value={formatCurrency(existingEmi)}
                helper="Current obligations"
              />
              <InfoCard
                label="FOIR"
                value={`${foir}%`}
                helper="Fixed Obligation to Income Ratio"
              />
              <InfoCard
                label="Requested Amount"
                value={formatCurrency(requestedAmount)}
                helper="Loan requirement"
              />
            </div>
          </section>

          {/* CIBIL Score Result */}
          {cibil ? (
            <section className="mb-6">
              <h2 className="mb-3 text-sm font-semibold text-slate-900">
                Credit Assessment Result
              </h2>
              <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
                <div className="grid grid-cols-1 divide-y divide-slate-100 sm:grid-cols-3 sm:divide-x sm:divide-y-0">
                  <div className="p-6 text-center">
                    <p className="text-[10px] font-semibold uppercase tracking-[0.08em] text-slate-400">
                      CIBIL Score
                    </p>
                    <p className="mt-2 text-3xl font-bold text-[#0f2d52]">
                      {cibil.score}
                    </p>
                    <p className="mt-1 text-[10.5px] text-slate-400">
                      Range: 300 - 900
                    </p>
                  </div>
                  <div className="p-6 text-center">
                    <p className="text-[10px] font-semibold uppercase tracking-[0.08em] text-slate-400">
                      Risk Category
                    </p>
                    <div className="mt-3 flex justify-center">
                      <RiskBadge risk={cibil.risk_category} />
                    </div>
                    <p className="mt-1 text-[10.5px] text-slate-400">
                      Based on score + FOIR
                    </p>
                  </div>
                  <div className="p-6 text-center">
                    <p className="text-[10px] font-semibold uppercase tracking-[0.08em] text-slate-400">
                      Recommendation
                    </p>
                    <p className="mt-2 text-base font-bold text-slate-900">
                      {cibil.risk_category === 'low'
                        ? 'Approve'
                        : cibil.risk_category === 'medium'
                        ? 'Manual Review'
                        : 'Reject'}
                    </p>
                  </div>
                </div>
              </div>
            </section>
          ) : (
            <section className="mb-6">
              <div className="rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50">
                  <svg
                    className="h-6 w-6 text-blue-600"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                  >
                    <path d="M12 2l8 4v6c0 5-3.5 8.5-8 10-4.5-1.5-8-5-8-10V6l8-4z" />
                    <path d="M9 12l2 2 4-4" />
                  </svg>
                </div>
                <h3 className="mt-4 text-sm font-semibold text-slate-900">
                  No CIBIL score generated yet
                </h3>
                <p className="mt-1 max-w-md mx-auto text-xs leading-5 text-slate-500">
                  Click "Generate CIBIL Score" to run the credit assessment for
                  this applicant. The score will be calculated based on
                  application data and credit history.
                </p>
              </div>
            </section>
          )}

          {/* Existing Reports */}
          {reports.length > 0 && (
            <section>
              <h2 className="mb-3 text-sm font-semibold text-slate-900">
                Previous Assessments
              </h2>
              <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
                <table className="w-full text-left">
                  <thead>
                    <tr className="border-b border-slate-200 bg-slate-50/70">
                      <th className="px-5 py-3 text-[10px] font-semibold uppercase tracking-[0.08em] text-slate-500">
                        Date
                      </th>
                      <th className="px-5 py-3 text-[10px] font-semibold uppercase tracking-[0.08em] text-slate-500">
                        CIBIL Score
                      </th>
                      <th className="px-5 py-3 text-[10px] font-semibold uppercase tracking-[0.08em] text-slate-500">
                        Risk Category
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {reports.map((report) => (
                      <tr key={report.id} className="hover:bg-slate-50/60">
                        <td className="px-5 py-4 text-xs text-slate-600">
                          {formatDate(report.created_at)}
                        </td>
                        <td className="px-5 py-4 text-[13px] font-semibold text-slate-900">
                          {report.cibil_score}
                        </td>
                        <td className="px-5 py-4">
                          <RiskBadge risk={report.risk_category} />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}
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

export default UnderwritingDetail;