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
      {helper && <p className="mt-1 text-[10.5px] text-slate-400">{helper}</p>}
    </div>
  );
}

function InfoRow({ label, value }) {
  return (
    <div className="flex items-center justify-between py-1.5">
      <span className="text-[11px] text-slate-500">{label}</span>
      <span className="text-[11.5px] font-semibold text-slate-800">
        {value || '—'}
      </span>
    </div>
  );
}

/* ============================================================
 * ApprovalDetail Page
 * ============================================================ */
function ApprovalDetail() {
  const { leadId } = useParams();
  const navigate = useNavigate();
  const [lead, setLead] = useState(null);
  const [application, setApplication] = useState(null);
  const [underwriting, setUnderwriting] = useState(null);
  const [approval, setApproval] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [remarks, setRemarks] = useState('');
  const [toast, setToast] = useState({
    open: false,
    type: 'success',
    message: '',
  });

  const showToast = (type, message) => {
    setToast({ open: true, type, message });
  };

  /* ------------------------------------------------------------
   * Fetch lead + approval data
   * ------------------------------------------------------------ */
  const fetchData = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await api.get(`/leads/${leadId}/details`);
      const data = normalizeObject(response);
      setLead(data?.lead || null);
      setApplication(data?.application || null);
      setUnderwriting(data?.underwriting || null);
      setApproval(data?.approval || null);
    } catch (err) {
      console.error('Approval detail fetch error:', err);
      setError(
        err.response?.data?.message || 'Could not load approval data.'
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
   * Handle Approve / Reject
   * ------------------------------------------------------------ */
  const handleDecision = async (status) => {
    if (!approval) return;

    if (status === 'rejected' && !remarks.trim()) {
      setError('Please provide remarks for rejection.');
      return;
    }

    setSaving(true);
    setError('');

    try {
      await api.patch(`/approvals/${approval.id}`, {
        status,
        remarks: remarks.trim() || null,
      });

      showToast(
        'success',
        `Approval request ${status === 'approved' ? 'approved' : 'rejected'} successfully.`
      );

      setRemarks('');
      await fetchData();
    } catch (err) {
      console.error('Approval decision error:', err);
      setError(
        err.response?.data?.message || 'Could not update approval status.'
      );
    } finally {
      setSaving(false);
    }
  };

  /* ------------------------------------------------------------
   * Loading
   * ------------------------------------------------------------ */
  if (loading) {
    return (
      <div className="flex min-h-screen bg-[#f6f8fb]">
        <Sidebar />
        <main className="min-w-0 flex-1">
          <Loader message="Loading approval data..." minHeight="100vh" />
        </main>
      </div>
    );
  }

  if (error && !lead) {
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

  if (!lead) return null;

  /* ------------------------------------------------------------
   * Derived
   * ------------------------------------------------------------ */
  const monthlyIncome = Number(application?.monthly_income || 0);
  const existingEmi = Number(application?.existing_emi || 0);
  const requestedAmount = Number(application?.requested_amount || 0);
  const foir =
    monthlyIncome > 0
      ? ((existingEmi / monthlyIncome) * 100).toFixed(1)
      : '0.0';

  const isPending = approval?.status === 'pending';
  const isApproved = approval?.status === 'approved';
  const isRejected = approval?.status === 'rejected';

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
                onClick={() => navigate('/approval')}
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
                Back to Approvals
              </button>
              <h1 className="mt-1.5 text-2xl font-bold tracking-tight text-slate-950">
                Approval · {lead.name}
              </h1>
              <p className="mt-1 text-sm text-slate-500">
                Lead #{lead.id} · Loan approval decision
              </p>
            </div>

            {isApproved && (
              <button
                type="button"
                onClick={() => navigate(`/loans/${leadId}`)}
                className="inline-flex h-10 items-center gap-2 rounded-lg bg-[#0f2d52] px-4 text-sm font-semibold text-white shadow-sm transition hover:bg-[#153d6e]"
              >
                Next: Create Loan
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
        </header>

        <div className="p-8">
          {error && (
            <div className="mb-5 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-700">
              {error}
            </div>
          )}

          {/* Financial + Underwriting Summary */}
          <section className="mb-6">
            <h2 className="mb-3 text-sm font-semibold text-slate-900">
              Applicant Summary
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

          {/* Underwriting + Approval */}
          <section className="mb-6 grid grid-cols-1 gap-4 lg:grid-cols-2">
            {/* Underwriting */}
            <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
              <div className="border-b border-slate-100 px-5 py-4">
                <h3 className="text-[13px] font-semibold text-slate-900">
                  Underwriting Result
                </h3>
                <p className="mt-0.5 text-[10.5px] text-slate-400">
                  Credit assessment by underwriting team
                </p>
              </div>
              <div className="px-5 py-4">
                {underwriting ? (
                  <div className="space-y-1">
                    <InfoRow label="CIBIL Score" value={underwriting.cibil_score} />
                    <InfoRow
                      label="Risk Category"
                      value={formatLabel(underwriting.risk_category)}
                    />
                    <InfoRow
                      label="Monthly Income"
                      value={formatCurrency(underwriting.monthly_income)}
                    />
                    <InfoRow
                      label="Existing EMI"
                      value={formatCurrency(underwriting.existing_emi)}
                    />
                  </div>
                ) : (
                  <p className="text-[11px] text-slate-400">
                    No underwriting report available.
                  </p>
                )}
              </div>
            </div>

            {/* Approval Details */}
            <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
              <div className="border-b border-slate-100 px-5 py-4">
                <h3 className="text-[13px] font-semibold text-slate-900">
                  Approval Request
                </h3>
                <p className="mt-0.5 text-[10.5px] text-slate-400">
                  Approval routing and decision
                </p>
              </div>
              <div className="px-5 py-4">
                {approval ? (
                  <div className="space-y-1">
                    <InfoRow
                      label="Loan Amount"
                      value={formatCurrency(approval.loan_amount)}
                    />
                    <InfoRow
                      label="Approver Level"
                      value={formatLabel(approval.approver_level)}
                    />
                    <InfoRow
                      label="Status"
                      value={formatLabel(approval.status)}
                    />
                    {approval.remarks && (
                      <InfoRow label="Remarks" value={approval.remarks} />
                    )}
                  </div>
                ) : (
                  <p className="text-[11px] text-slate-400">
                    No approval request created yet.
                  </p>
                )}
              </div>
            </div>
          </section>

          {/* Decision Panel (only if pending) */}
          {isPending && approval && (
            <section className="mb-6">
              <h2 className="mb-3 text-sm font-semibold text-slate-900">
                Approval Decision
              </h2>

              <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
                <div className="px-5 py-5">
                  <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                    Remarks{' '}
                    <span className="text-[10px] font-normal text-slate-400">
                      (required for rejection)
                    </span>
                  </label>
                  <textarea
                    rows={3}
                    value={remarks}
                    onChange={(event) => setRemarks(event.target.value)}
                    placeholder="Add your decision notes..."
                    className="w-full resize-none rounded-lg border border-slate-300 px-3.5 py-2.5 text-[13px] outline-none transition placeholder:text-slate-400 focus:border-blue-600 focus:ring-3 focus:ring-blue-600/10"
                  />
                </div>

                <div className="flex items-center justify-end gap-2.5 border-t border-slate-200 bg-slate-50/60 px-5 py-4">
                  <button
                    type="button"
                    disabled={saving}
                    onClick={() => handleDecision('rejected')}
                    className="inline-flex h-10 items-center gap-2 rounded-lg bg-red-600 px-5 text-sm font-semibold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    <svg
                      className="h-4 w-4"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.5"
                    >
                      <path d="M6 6l12 12M18 6 6 18" />
                    </svg>
                    Reject
                  </button>

                  <button
                    type="button"
                    disabled={saving}
                    onClick={() => handleDecision('approved')}
                    className="inline-flex h-10 items-center gap-2 rounded-lg bg-emerald-600 px-5 text-sm font-semibold text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {saving ? (
                      <>
                        <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                        Saving...
                      </>
                    ) : (
                      <>
                        <svg
                          className="h-4 w-4"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2.5"
                        >
                          <path d="m5 12 4 4L19 6" />
                        </svg>
                        Approve
                      </>
                    )}
                  </button>
                </div>
              </div>
            </section>
          )}

          {/* Decision outcome (if not pending) */}
          {!isPending && approval && (
            <section className="mb-6">
              <div
                className={`rounded-xl border px-5 py-4 ${
                  isApproved
                    ? 'border-emerald-200 bg-emerald-50'
                    : 'border-red-200 bg-red-50'
                }`}
              >
                <p
                  className={`text-[13px] font-semibold ${
                    isApproved ? 'text-emerald-800' : 'text-red-800'
                  }`}
                >
                  {isApproved
                    ? 'Approval granted'
                    : 'Approval rejected'}
                </p>
                <p
                  className={`mt-1 text-[11.5px] ${
                    isApproved ? 'text-emerald-700' : 'text-red-700'
                  }`}
                >
                  {isApproved
                    ? 'This loan application has been approved. You can now proceed to loan sanction.'
                    : 'This loan application was rejected. The applicant will be notified.'}
                </p>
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

export default ApprovalDetail;