import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Sidebar from '../components/Sidebar';
import api from '../api/axios';
import { formatCurrency, formatDate, formatLabel } from '../utils/format';
import { Loader } from '../components/ui';

/* ============================================================
 * Helpers
 * ============================================================ */
function normalizeObject(response) {
  return response?.data?.data || null;
}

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

const STEP_STATUS = {
  pending: { label: 'Pending', color: 'text-slate-400', bg: 'bg-slate-100' },
  in_progress: { label: 'In Progress', color: 'text-amber-600', bg: 'bg-amber-100' },
  completed: { label: 'Completed', color: 'text-emerald-600', bg: 'bg-emerald-100' },
  rejected: { label: 'Rejected', color: 'text-red-600', bg: 'bg-red-100' },
};

/* ============================================================
 * Sub Components
 * ============================================================ */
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

function StepCard({ title, icon, status, children, action, onAction }) {
  const statusConfig = STEP_STATUS[status] || STEP_STATUS.pending;

  return (
    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
      <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
        <div className="flex items-center gap-3">
          <div className={`flex h-9 w-9 items-center justify-center rounded-lg ${statusConfig.bg} ${statusConfig.color}`}>
            {icon}
          </div>

          <div>
            <h3 className="text-[13px] font-semibold text-slate-900">{title}</h3>
            <p className={`mt-0.5 text-[10.5px] font-medium ${statusConfig.color}`}>
              {statusConfig.label}
            </p>
          </div>
        </div>

        {action && (
          <button
            type="button"
            onClick={onAction}
            className="rounded-md border border-slate-200 bg-white px-2.5 py-1.5 text-[11px] font-semibold text-slate-600 transition hover:border-blue-200 hover:text-blue-700"
          >
            {action}
          </button>
        )}
      </div>

      <div className="px-5 py-4">{children}</div>
    </div>
  );
}

function InfoRow({ label, value }) {
  return (
    <div className="flex items-center justify-between py-1.5">
      <span className="text-[11px] text-slate-500">{label}</span>
      <span className="text-[11.5px] font-semibold text-slate-800">{value || '—'}</span>
    </div>
  );
}

/* ============================================================
 * LeadDetail Page
 * ============================================================ */
function LeadDetail() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  /* ------------------------------------------------------------
   * Fetch lead details
   * ------------------------------------------------------------ */
  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      setError('');

      try {
        const response = await api.get(`/leads/${id}/details`);
        setData(normalizeObject(response));
      } catch (err) {
        console.error('Lead detail fetch error:', err);
        setError(
          err.response?.data?.message || 'Could not load lead details.'
        );
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [id]);

  if (loading) {
    return (
      <div className="flex min-h-screen bg-[#f6f8fb]">
        <Sidebar />
        <main className="min-w-0 flex-1">
          <Loader message="Loading lead details..." minHeight="100vh" />
        </main>
      </div>
    );
  }

  if (error || !data) {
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

  const { lead, application, kyc, underwriting, approval, loan, emi } = data;

  /* ------------------------------------------------------------
   * Step statuses
   * ------------------------------------------------------------ */
  const kycStatus =
    kyc?.approved > 0 && kyc?.pending === 0
      ? 'completed'
      : kyc?.total > 0
        ? 'in_progress'
        : 'pending';

  const underwritingStatus = underwriting ? 'completed' : 'pending';

  const approvalStatus = approval
    ? approval.status === 'approved'
      ? 'completed'
      : approval.status === 'rejected'
        ? 'rejected'
        : 'in_progress'
    : 'pending';

  const loanStatus = loan
    ? loan.status === 'disbursed' || loan.status === 'active'
      ? 'completed'
      : 'in_progress'
    : 'pending';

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
                onClick={() => navigate('/leads')}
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
                Back to Leads
              </button>

              <div className="flex items-center gap-3">
                <h1 className="text-2xl font-bold tracking-tight text-slate-950">
                  {lead.name}
                </h1>

                <StatusBadge status={lead.status} />
              </div>

              <p className="mt-1 text-sm text-slate-500">
                Lead #{lead.id} · {lead.phone}
                {lead.email && ` · ${lead.email}`}
              </p>
            </div>

            <div className="flex items-center gap-6">
              {/* View Application Button */}
              {application && (
                <button
                  type="button"
                  onClick={() => navigate(`/leads/${lead.id}/application`)}
                  className="inline-flex h-9 items-center gap-2 rounded-lg border border-slate-300 bg-white px-3.5 text-[11.5px] font-semibold text-slate-700 transition hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700"
                >
                  <svg
                    className="h-3.5 w-3.5"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                  >
                    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                    <path d="M14 2v6h6" />
                  </svg>
                  View Application
                </button>
              )}

              {/* Loan Required */}
              <div className="text-right">
                <p className="text-[10px] font-semibold uppercase tracking-[0.08em] text-slate-400">
                  Loan Required
                </p>
                <p className="mt-1 text-xl font-bold text-[#0f2d52]">
                  {formatCurrency(lead.loan_amount_required)}
                </p>
              </div>
            </div>
          </div>
        </header>

        <div className="p-8">
          {/* Lead Info Cards */}
          <section className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
              <p className="text-[10px] font-semibold uppercase tracking-[0.08em] text-slate-400">
                Loan Type
              </p>
              <p className="mt-1.5 text-sm font-semibold text-slate-900">
                {formatLabel(lead.loan_type) || '—'}
              </p>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
              <p className="text-[10px] font-semibold uppercase tracking-[0.08em] text-slate-400">
                Source
              </p>
              <p className="mt-1.5 text-sm font-semibold text-slate-900">
                {formatLabel(lead.source) || '—'}
              </p>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
              <p className="text-[10px] font-semibold uppercase tracking-[0.08em] text-slate-400">
                Created
              </p>
              <p className="mt-1.5 text-sm font-semibold text-slate-900">
                {formatDate(lead.created_at)}
              </p>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
              <p className="text-[10px] font-semibold uppercase tracking-[0.08em] text-slate-400">
                Assigned To
              </p>
              <p className="mt-1.5 text-sm font-semibold text-slate-900">
                {lead.assigned_to ? `User #${lead.assigned_to}` : 'Unassigned'}
              </p>
            </div>
          </section>

          {/* Workflow Steps */}
          <section className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            {/* KYC */}
            <StepCard
              title="KYC Verification"
              status={kycStatus}
              action={kycStatus !== 'completed' ? 'Manage KYC' : 'View KYC'}
              onAction={() => navigate(`/kyc/${lead.id}`)}
              icon={
                <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                  <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                  <path d="M14 2v6h6" />
                  <path d="M9 15l2 2 4-4" />
                </svg>
              }
            >
              {kyc?.total > 0 ? (
                <div className="space-y-1">
                  <InfoRow label="Total Documents" value={kyc.total} />
                  <InfoRow label="Approved" value={kyc.approved} />
                  <InfoRow label="Pending" value={kyc.pending} />
                  <InfoRow label="Rejected" value={kyc.rejected} />
                </div>
              ) : (
                <p className="text-[11px] text-slate-400">
                  No documents uploaded yet.
                </p>
              )}
            </StepCard>

            {/* Underwriting */}
            <StepCard
              title="Underwriting"
              status={underwritingStatus}
              action={underwritingStatus !== 'completed' ? 'Run' : 'View'}
              onAction={() => navigate(`/underwriting/${lead.id}`)}
              icon={
                <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                  <path d="M12 2l8 4v6c0 5-3.5 8.5-8 10-4.5-1.5-8-5-8-10V6l8-4z" />
                  <path d="M9 12l2 2 4-4" />
                </svg>
              }
            >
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
                </div>
              ) : (
                <p className="text-[11px] text-slate-400">
                  No underwriting report yet.
                </p>
              )}
            </StepCard>

            {/* Approval */}
            <StepCard
              title="Approval"
              status={approvalStatus}
              action={!approval ? 'Request' : 'View'}
              onAction={() => navigate(`/approval/${lead.id}`)}
              icon={
                <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                  <circle cx="12" cy="12" r="10" />
                  <path d="M9 12l2 2 4-4" />
                </svg>
              }
            >
              {approval ? (
                <div className="space-y-1">
                  <InfoRow
                    label="Status"
                    value={formatLabel(approval.status)}
                  />
                  <InfoRow
                    label="Approver Level"
                    value={formatLabel(approval.approver_level)}
                  />
                  <InfoRow
                    label="Loan Amount"
                    value={formatCurrency(approval.loan_amount)}
                  />
                </div>
              ) : (
                <p className="text-[11px] text-slate-400">
                  No approval request yet.
                </p>
              )}
            </StepCard>

            {/* Loan */}
            <StepCard
              title="Loan"
              status={loanStatus}
              action={loan ? 'View' : 'Create'}
              onAction={() =>
                loan ? navigate(`/loans/${lead.id}`) : navigate('/loans')
              }
              icon={
                <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                  <rect x="2" y="5" width="20" height="14" rx="2" />
                  <line x1="2" y1="10" x2="22" y2="10" />
                </svg>
              }
            >
              {loan ? (
                <div className="space-y-1">
                  <InfoRow label="Status" value={formatLabel(loan.status)} />
                  <InfoRow
                    label="Principal"
                    value={formatCurrency(loan.principal_amount)}
                  />
                  <InfoRow label="Tenure" value={`${loan.tenure_months} months`} />
                  <InfoRow
                    label="Sanction Date"
                    value={loan.sanction_date ? formatDate(loan.sanction_date) : '—'}
                  />
                </div>
              ) : (
                <p className="text-[11px] text-slate-400">No loan yet.</p>
              )}
            </StepCard>

            {/* EMI Summary */}
            {emi && loan && (
              <StepCard
                title="EMI Summary"
                status={emi.pending > 0 ? 'in_progress' : 'completed'}
                action="View"
                onAction={() => navigate(`/emi/${loan.id}`)}
                icon={
                  <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                    <rect x="2" y="5" width="20" height="14" rx="2" />
                    <line x1="2" y1="10" x2="22" y2="10" />
                  </svg>
                }
              >
                <div className="space-y-1">
                  <InfoRow label="Total EMIs" value={emi.total} />
                  <InfoRow label="Paid" value={emi.paid} />
                  <InfoRow label="Partial" value={emi.partial} />
                  <InfoRow label="Pending" value={emi.pending} />
                  <InfoRow label="Overdue" value={emi.overdue} />
                </div>
              </StepCard>
            )}
          </section>
        </div>
      </main>
    </div>
  );
}

export default LeadDetail;