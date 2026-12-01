import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Sidebar from '../components/Sidebar';
import api from '../api/axios';
import { formatCurrency, formatDate, formatLabel } from '../utils/format';
import { LOAN_STATUS } from '../constants/status';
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
 * LoanDetail Page
 * ============================================================ */
function LoanDetail() {
  const { leadId } = useParams();
  const navigate = useNavigate();
  const [loan, setLoan] = useState(null);
  const [lead, setLead] = useState(null);
  const [approval, setApproval] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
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
   * Fetch lead + loan details
   * ------------------------------------------------------------ */
  const fetchData = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await api.get(`/leads/${leadId}/details`);
      const data = normalizeObject(response);
      setLead(data?.lead || null);
      setApproval(data?.approval || null);
      setLoan(data?.loan || null);
    } catch (err) {
      console.error('Loan detail fetch error:', err);
      setError(err.response?.data?.message || 'Could not load loan data.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [leadId]);

  /* ------------------------------------------------------------
   * Handle Disburse
   * ------------------------------------------------------------ */
  const handleDisburse = async () => {
    if (!loan) return;
    setSaving(true);
    setError('');
    try {
      await api.patch(`/loans/${loan.id}/disburse`);
      showToast('success', 'Loan disbursed successfully. EMI schedule generated.');
      await fetchData();
    } catch (err) {
      console.error('Disburse error:', err);
      setError(err.response?.data?.message || 'Could not disburse loan.');
    } finally {
      setSaving(false);
    }
  };

  /* ------------------------------------------------------------
   * Handle Close
   * ------------------------------------------------------------ */
  const handleClose = async () => {
    if (!loan) return;
    setSaving(true);
    setError('');
    try {
      await api.patch(`/loans/${loan.id}/close`);
      showToast('success', 'Loan closed successfully.');
      await fetchData();
    } catch (err) {
      console.error('Close error:', err);
      setError(err.response?.data?.message || 'Could not close loan.');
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
          <Loader message="Loading loan data..." minHeight="100vh" />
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
  const isSanctioned = loan?.status === 'sanctioned';
  const isDisbursed = loan?.status === 'disbursed';
  const isActive = loan?.status === 'active';
  const isClosed = loan?.status === 'closed';
  const hasLoan = Boolean(loan);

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
                onClick={() => navigate('/loans')}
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
                Back to Loans
              </button>
              <h1 className="mt-1.5 text-2xl font-bold tracking-tight text-slate-950">
                Loan · {lead.name}
              </h1>
              <p className="mt-1 text-sm text-slate-500">
                Lead #{lead.id} · Loan sanction & disbursement
              </p>
            </div>

            {!hasLoan && approval?.status === 'approved' && (
              <button
                type="button"
                onClick={() => navigate(`/approval/${leadId}`)}
                className="inline-flex h-10 items-center gap-2 rounded-lg bg-amber-600 px-4 text-sm font-semibold text-white shadow-sm transition hover:bg-amber-700"
              >
                Create Loan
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

            {isDisbursed || isActive ? (
              <button
                type="button"
                onClick={() => navigate(`/emi/${loan.id}`)}
                className="inline-flex h-10 items-center gap-2 rounded-lg bg-blue-600 px-4 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700"
              >
                View EMI Schedule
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
            ) : null}
          </div>
        </header>

        <div className="p-8">
          {error && (
            <div className="mb-5 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-700">
              {error}
            </div>
          )}

          {!hasLoan ? (
            /* No Loan Yet */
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
                    <rect x="2" y="5" width="20" height="14" rx="2" />
                    <line x1="2" y1="10" x2="22" y2="10" />
                  </svg>
                </div>
                <h3 className="mt-4 text-sm font-semibold text-slate-900">
                  No loan created yet
                </h3>
                <p className="mt-1 max-w-md mx-auto text-xs leading-5 text-slate-500">
                  {approval?.status === 'approved'
                    ? 'Approval granted. Sanction the loan to proceed.'
                    : 'Loan can be sanctioned only after approval is granted.'}
                </p>
              </div>
            </section>
          ) : (
            <>
              {/* Loan Summary */}
              <section className="mb-6">
                <h2 className="mb-3 text-sm font-semibold text-slate-900">
                  Loan Details
                </h2>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                  <InfoCard
                    label="Principal Amount"
                    value={formatCurrency(loan.principal_amount)}
                    helper="Loan amount"
                  />
                  <InfoCard
                    label="Interest Rate"
                    value={`${loan.interest_rate}% p.a.`}
                    helper="Annual interest"
                  />
                  <InfoCard
                    label="Tenure"
                    value={`${loan.tenure_months} months`}
                    helper="Repayment period"
                  />
                  <InfoCard
                    label="Status"
                    value={formatLabel(loan.status)}
                    helper={`Loan ID #${loan.id}`}
                  />
                </div>
              </section>

              {/* Loan Info + Approval Info */}
              <section className="mb-6 grid grid-cols-1 gap-4 lg:grid-cols-2">
                {/* Loan Info */}
                <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
                  <div className="border-b border-slate-100 px-5 py-4">
                    <h3 className="text-[13px] font-semibold text-slate-900">
                      Loan Information
                    </h3>
                  </div>
                  <div className="px-5 py-4">
                    <div className="space-y-1">
                      <InfoRow
                        label="Product"
                        value={loan.loan_product?.name || loan.loanProduct?.name}
                      />
                      <InfoRow
                        label="Sanction Date"
                        value={loan.sanction_date ? formatDate(loan.sanction_date) : '—'}
                      />
                      <InfoRow
                        label="Disbursement Date"
                        value={
                          loan.disbursement_date ? formatDate(loan.disbursement_date) : '—'
                        }
                      />
                      <InfoRow
                        label="Status"
                        value={formatLabel(loan.status)}
                      />
                    </div>
                  </div>
                </div>

                {/* Approval Info */}
                {approval && (
                  <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
                    <div className="border-b border-slate-100 px-5 py-4">
                      <h3 className="text-[13px] font-semibold text-slate-900">
                        Approval Reference
                      </h3>
                    </div>
                    <div className="px-5 py-4">
                      <div className="space-y-1">
                        <InfoRow
                          label="Approval ID"
                          value={`#${approval.id}`}
                        />
                        <InfoRow
                          label="Approver Level"
                          value={formatLabel(approval.approver_level)}
                        />
                        <InfoRow
                          label="Approved Amount"
                          value={formatCurrency(approval.loan_amount)}
                        />
                        <InfoRow
                          label="Status"
                          value={formatLabel(approval.status)}
                        />
                      </div>
                    </div>
                  </div>
                )}
              </section>

              {/* Actions */}
              <section className="mb-6">
                <h2 className="mb-3 text-sm font-semibold text-slate-900">
                  Actions
                </h2>
                <div className="flex flex-wrap gap-2">
                  {isSanctioned && (
                    <button
                      type="button"
                      disabled={saving}
                      onClick={handleDisburse}
                      className="inline-flex h-10 items-center gap-2 rounded-lg bg-cyan-600 px-5 text-sm font-semibold text-white transition hover:bg-cyan-700 disabled:opacity-60"
                    >
                      {saving ? (
                        <>
                          <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                          Disbursing...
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
                          Disburse Loan
                        </>
                      )}
                    </button>
                  )}

                  {(isDisbursed || isActive) && (
                    <button
                      type="button"
                      disabled={saving}
                      onClick={handleClose}
                      className="inline-flex h-10 items-center gap-2 rounded-lg bg-slate-600 px-5 text-sm font-semibold text-white transition hover:bg-slate-700 disabled:opacity-60"
                    >
                      Close Loan
                    </button>
                  )}

                  {isClosed && (
                    <p className="text-xs text-slate-500">
                      This loan has been closed.
                    </p>
                  )}
                </div>
              </section>
            </>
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

export default LoanDetail;