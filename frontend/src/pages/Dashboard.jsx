import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import Sidebar from '../components/Sidebar';
import api from '../api/axios';
import { formatCurrency } from '../utils/format';
import { Loader, EmptyState } from '../components/ui';

/* ============================================================
 * Chart Colors
 * ============================================================ */
const PIE_COLORS = ['#10b981', '#64748b', '#ef4444', '#3b82f6'];

/* ============================================================
 * Helpers
 * ============================================================ */
function normalizeObject(response) {
  return response?.data?.data || response?.data || {};
}

function normalizeArray(response) {
  const payload = response?.data;

  if (Array.isArray(payload)) return payload;
  if (Array.isArray(payload?.data)) return payload.data;
  if (Array.isArray(payload?.data?.data)) return payload.data.data;

  return [];
}

function getGreeting() {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

function formatDate() {
  return new Intl.DateTimeFormat('en-IN', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(new Date());
}

/* ============================================================
 * KPI Card
 * ============================================================ */
function KpiCard({
  label,
  value,
  helper,
  icon,
  iconBg,
  iconColor,
  trend,
}) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition hover:shadow-md">
      <div className="flex items-start justify-between">
        <div className="min-w-0 flex-1">
          <p className="text-[10.5px] font-semibold uppercase tracking-[0.08em] text-slate-400">
            {label}
          </p>

          <p className="mt-2 text-[22px] font-bold tracking-tight text-slate-900">
            {value}
          </p>

          {helper && (
            <p className="mt-1 text-[10.5px] leading-4 text-slate-400">
              {helper}
            </p>
          )}

          {trend && (
            <div
              className={`mt-2 inline-flex items-center gap-1 text-[10.5px] font-semibold ${
                trend.direction === 'up'
                  ? 'text-emerald-600'
                  : 'text-red-600'
              }`}
            >
              <svg
                className="h-3 w-3"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
              >
                {trend.direction === 'up' ? (
                  <path d="M7 17l7-7 7 7" />
                ) : (
                  <path d="M7 7l7 7 7-7" />
                )}
              </svg>
              {trend.value}
            </div>
          )}
        </div>

        {icon && (
          <div
            className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-lg ${iconBg} ${iconColor}`}
          >
            {icon}
          </div>
        )}
      </div>
    </div>
  );
}

/* ============================================================
 * Alert Card
 * ============================================================ */
function AlertCard({ title, count, items, emptyText, onViewAll, color }) {
  return (
    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
      <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
        <div className="flex items-center gap-2">
          <span className={`h-2 w-2 rounded-full ${color}`} />
          <h3 className="text-sm font-semibold text-slate-900">{title}</h3>
          <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10.5px] font-semibold text-slate-600">
            {count}
          </span>
        </div>

        <button
          type="button"
          onClick={onViewAll}
          className="text-[10.5px] font-semibold text-blue-700 hover:text-blue-800"
        >
          View all →
        </button>
      </div>

      <div className="divide-y divide-slate-100">
        {items.length === 0 ? (
          <div className="px-5 py-6 text-center">
            <p className="text-[11px] text-slate-400">{emptyText}</p>
          </div>
        ) : (
          items.map((item) => (
            <div
              key={item.id}
              className="flex items-center justify-between px-5 py-3 transition hover:bg-slate-50/60"
            >
              <div className="min-w-0 flex-1">
                <p className="truncate text-[12px] font-semibold text-slate-800">
                  {item.title}
                </p>
                <p className="mt-0.5 truncate text-[10.5px] text-slate-400">
                  {item.subtitle}
                </p>
              </div>

              <span className="ml-3 shrink-0 text-[10.5px] font-semibold text-slate-500">
                {item.value}
              </span>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

/* ============================================================
 * Activity Item
 * ============================================================ */
function ActivityItem({ activity }) {
  const config = {
    application: {
      bg: 'bg-blue-50',
      color: 'text-blue-600',
      icon: (
        <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
          <path d="M14 2v6h6" />
        </svg>
      ),
    },
    loan: {
      bg: 'bg-emerald-50',
      color: 'text-emerald-600',
      icon: (
        <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
          <rect x="2" y="5" width="20" height="14" rx="2" />
          <line x1="2" y1="10" x2="22" y2="10" />
        </svg>
      ),
    },
    document: {
      bg: 'bg-violet-50',
      color: 'text-violet-600',
      icon: (
        <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
          <path d="M14 2v6h6" />
          <path d="M9 15l2 2 4-4" />
        </svg>
      ),
    },
    collection: {
      bg: 'bg-amber-50',
      color: 'text-amber-600',
      icon: (
        <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
          <circle cx="12" cy="12" r="10" />
          <path d="M12 8v4l3 3" />
        </svg>
      ),
    },
  };

  const style = config[activity.type] || config.loan;

  return (
    <div className="flex items-start gap-3 py-3">
      <div
        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${style.bg} ${style.color}`}
      >
        {style.icon}
      </div>

      <div className="min-w-0 flex-1">
        <p className="text-[12px] font-semibold text-slate-800">
          {activity.title}
        </p>
        <p className="mt-0.5 text-[10.5px] text-slate-400">
          {activity.subtitle}
        </p>
      </div>

      <span className="shrink-0 text-[10px] text-slate-400">
        {activity.time}
      </span>
    </div>
  );
}

/* ============================================================
 * Dashboard Page
 * ============================================================ */
function Dashboard() {
  const navigate = useNavigate();

  const [summary, setSummary] = useState(null);
  const [charts, setCharts] = useState(null);
  const [alerts, setAlerts] = useState(null);
  const [activities, setActivities] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  /* ------------------------------------------------------------
   * Fetch all dashboard data
   * ------------------------------------------------------------ */
  const fetchDashboard = async () => {
    setLoading(true);
    setError('');

    try {
      const [summaryRes, chartsRes, alertsRes, activityRes] =
        await Promise.all([
          api.get('/dashboard/summary'),
          api.get('/dashboard/charts'),
          api.get('/dashboard/alerts'),
          api.get('/dashboard/recent-activity'),
        ]);

      setSummary(normalizeObject(summaryRes));
      setCharts(normalizeObject(chartsRes));
      setAlerts(normalizeObject(alertsRes));
      setActivities(normalizeArray(activityRes));
    } catch (err) {
      console.error('Dashboard fetch error:', err);
      setError(
        err.response?.data?.message || 'Unable to load dashboard data.'
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboard();
  }, []);

  /* ------------------------------------------------------------
   * User info
   * ------------------------------------------------------------ */
  let user = null;
  try {
    const storedUser =
      localStorage.getItem('user') || sessionStorage.getItem('user');
    if (storedUser) user = JSON.parse(storedUser);
  } catch {
    user = null;
  }

  const userName = user?.name || 'Admin';

  /* ------------------------------------------------------------
   * Loading State
   * ------------------------------------------------------------ */
  if (loading) {
    return (
      <div className="flex min-h-screen bg-[#f6f8fb]">
        <Sidebar />
        <main className="min-w-0 flex-1">
          <Loader message="Loading dashboard..." minHeight="100vh" />
        </main>
      </div>
    );
  }

  /* ------------------------------------------------------------
   * Error State
   * ------------------------------------------------------------ */
  if (error) {
    return (
      <div className="flex min-h-screen bg-[#f6f8fb]">
        <Sidebar />
        <main className="min-w-0 flex-1 p-8">
          <div className="rounded-xl border border-red-200 bg-red-50 px-5 py-4 text-sm text-red-700">
            {error}
          </div>
        </main>
      </div>
    );
  }

  /* ============================================================
   * RENDER
   * ============================================================ */
  return (
    <div className="flex min-h-screen bg-[#f6f8fb]">
      <Sidebar />

      <main className="min-w-0 flex-1">
        {/* ---------- Header ---------- */}
        <header className="border-b border-slate-200 bg-white">
          <div className="flex items-center justify-between px-8 py-5">
            <div>
              <div className="flex items-center gap-2 text-xs font-medium text-slate-400">
                <span>Overview</span>
                <span>/</span>
                <span className="text-slate-600">Dashboard</span>
              </div>

              <h1 className="mt-1.5 text-2xl font-bold tracking-tight text-slate-950">
                {getGreeting()}, {userName}
              </h1>

              <p className="mt-1 text-sm text-slate-500">{formatDate()}</p>
            </div>

            <div className="hidden items-center gap-2 lg:flex">
              <button
                type="button"
                onClick={() => navigate('/leads')}
                className="inline-flex h-10 items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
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
                New Lead
              </button>

              <button
                type="button"
                onClick={fetchDashboard}
                className="inline-flex h-10 items-center gap-2 rounded-lg bg-blue-600 px-4 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700"
              >
                <svg
                  className="h-4 w-4"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <path d="M21 12a9 9 0 1 1-2.64-6.36" />
                  <path d="M21 3v6h-6" />
                </svg>
                Refresh
              </button>
            </div>
          </div>
        </header>

        <div className="p-8">
          {/* ---------- KPI Cards (6) ---------- */}
          <section className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
            <KpiCard
              label="Total Disbursed"
              value={formatCurrency(summary?.total_disbursed || 0, {
                compact: true,
              })}
              helper="Lifetime loan disbursement"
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
                  <line x1="12" y1="1" x2="12" y2="23" />
                  <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
                </svg>
              }
            />

            <KpiCard
              label="Active Loans"
              value={summary?.active_loans || 0}
              helper="Currently running loans"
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
                  <rect x="2" y="5" width="20" height="14" rx="2" />
                  <line x1="2" y1="10" x2="22" y2="10" />
                </svg>
              }
            />

            <KpiCard
              label="Overdue Amount"
              value={formatCurrency(summary?.overdue_amount || 0, {
                compact: true,
              })}
              helper="Pending collection"
              color="text-red-700"
              iconBg="bg-red-50"
              iconColor="text-red-600"
              icon={
                <svg
                  className="h-5 w-5"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                >
                  <circle cx="12" cy="12" r="10" />
                  <path d="M12 8v4" />
                  <path d="M12 16h.01" />
                </svg>
              }
            />

            <KpiCard
              label="New Leads (This Month)"
              value={summary?.new_leads_this_month || 0}
              helper="Inquiries received"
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
                  <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
                  <circle cx="9" cy="7" r="4" />
                </svg>
              }
            />

            <KpiCard
              label="Pending Approvals"
              value={summary?.pending_approvals || 0}
              helper="Awaiting credit decision"
              iconBg="bg-amber-50"
              iconColor="text-amber-600"
              icon={
                <svg
                  className="h-5 w-5"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                >
                  <circle cx="12" cy="12" r="10" />
                  <path d="M12 6v6l4 2" />
                </svg>
              }
            />

            <KpiCard
              label="KYC Pending"
              value={summary?.kyc_pending || 0}
              helper="Documents to verify"
              iconBg="bg-cyan-50"
              iconColor="text-cyan-600"
              icon={
                <svg
                  className="h-5 w-5"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                >
                  <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                  <path d="M14 2v6h6" />
                </svg>
              }
            />
          </section>

          {/* ---------- Charts (3) ---------- */}
          <section className="mb-6 grid grid-cols-1 gap-4 xl:grid-cols-2">
            {/* Monthly Disbursement */}
            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="mb-4 flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-semibold text-slate-900">
                    Monthly Disbursement
                  </h3>
                  <p className="mt-0.5 text-[10.5px] text-slate-400">
                    Last 6 months
                  </p>
                </div>
              </div>

              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={charts?.monthly_disbursement || []}
                    margin={{ top: 5, right: 5, left: -20, bottom: 0 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                    <XAxis
                      dataKey="month"
                      tick={{ fontSize: 10, fill: '#94a3b8' }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <YAxis
                      tick={{ fontSize: 10, fill: '#94a3b8' }}
                      axisLine={false}
                      tickLine={false}
                      tickFormatter={(value) =>
                        `₹${(value / 100000).toFixed(0)}L`
                      }
                    />
                    <Tooltip
                      contentStyle={{
                        fontSize: 11,
                        borderRadius: 8,
                        border: '1px solid #e2e8f0',
                      }}
                      formatter={(value) => [
                        formatCurrency(value),
                        'Disbursed',
                      ]}
                    />
                    <Bar
                      dataKey="amount"
                      fill="#3b82f6"
                      radius={[6, 6, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Collection Efficiency */}
            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="mb-4 flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-semibold text-slate-900">
                    Collection Efficiency
                  </h3>
                  <p className="mt-0.5 text-[10.5px] text-slate-400">
                    Last 6 months
                  </p>
                </div>
              </div>

              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart
                    data={charts?.collection_efficiency || []}
                    margin={{ top: 5, right: 5, left: -20, bottom: 0 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                    <XAxis
                      dataKey="month"
                      tick={{ fontSize: 10, fill: '#94a3b8' }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <YAxis
                      tick={{ fontSize: 10, fill: '#94a3b8' }}
                      axisLine={false}
                      tickLine={false}
                      tickFormatter={(value) => `${value}%`}
                    />
                    <Tooltip
                      contentStyle={{
                        fontSize: 11,
                        borderRadius: 8,
                        border: '1px solid #e2e8f0',
                      }}
                      formatter={(value) => [`${value}%`, 'Efficiency']}
                    />
                    <Line
                      type="monotone"
                      dataKey="efficiency"
                      stroke="#10b981"
                      strokeWidth={2.5}
                      dot={{ r: 4, fill: '#10b981' }}
                      activeDot={{ r: 6 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>
          </section>

          {/* ---------- Loan Status + Alerts ---------- */}
          <section className="mb-6 grid grid-cols-1 gap-4 xl:grid-cols-3">
            {/* Loan Status Distribution */}
            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
              <h3 className="mb-4 text-sm font-semibold text-slate-900">
                Loan Status
              </h3>

              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={charts?.loan_status || []}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      innerRadius={50}
                      outerRadius={80}
                      paddingAngle={2}
                    >
                      {(charts?.loan_status || []).map((entry, index) => (
                        <Cell
                          key={`cell-${index}`}
                          fill={PIE_COLORS[index % PIE_COLORS.length]}
                        />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{
                        fontSize: 11,
                        borderRadius: 8,
                        border: '1px solid #e2e8f0',
                      }}
                    />
                    <Legend
                      wrapperStyle={{ fontSize: 10 }}
                      iconType="circle"
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Pending Approvals */}
            <AlertCard
              title="Pending Approvals"
              count={alerts?.pending_approvals?.length || 0}
              color="bg-amber-500"
              emptyText="No pending approvals"
              onViewAll={() => navigate('/approval')}
              items={(alerts?.pending_approvals || []).map((item) => ({
                id: item.id,
                title: item.lead_name,
                subtitle: `Lead #${item.id} · ${item.approver_level?.replace('_', ' ')}`,
                value: formatCurrency(item.loan_amount, { compact: true }),
              }))}
            />

            {/* Overdue EMIs */}
            <AlertCard
              title="Overdue EMIs"
              count={alerts?.overdue_emis?.length || 0}
              color="bg-red-500"
              emptyText="No overdue EMIs"
              onViewAll={() => navigate('/emi')}
              items={(alerts?.overdue_emis || []).map((item) => ({
                id: item.id,
                title: item.lead_name,
                subtitle: `${item.overdue_days} days overdue`,
                value: formatCurrency(item.emi_amount, { compact: true }),
              }))}
            />
          </section>

          {/* ---------- KYC Pending + Recent Activity ---------- */}
          <section className="grid grid-cols-1 gap-4 xl:grid-cols-2">
            {/* KYC Pending */}
            <AlertCard
              title="KYC Pending"
              count={alerts?.kyc_pending?.length || 0}
              color="bg-cyan-500"
              emptyText="No pending KYC documents"
              onViewAll={() => navigate('/kyc')}
              items={(alerts?.kyc_pending || []).map((item) => ({
                id: item.id,
                title: item.lead_name,
                subtitle: item.document_type?.replace('_', ' '),
                value: '',
              }))}
            />

            {/* Recent Activity */}
            <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
              <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
                <h3 className="text-sm font-semibold text-slate-900">
                  Recent Activity
                </h3>

                <button
                  type="button"
                  onClick={fetchDashboard}
                  className="text-[10.5px] font-semibold text-blue-700 hover:text-blue-800"
                >
                  Refresh
                </button>
              </div>

              <div className="divide-y divide-slate-100 px-5">
                {activities.length === 0 ? (
                  <div className="py-8 text-center">
                    <p className="text-[11px] text-slate-400">
                      No recent activity
                    </p>
                  </div>
                ) : (
                  activities.map((activity, index) => (
                    <ActivityItem
                      key={`${activity.type}-${index}`}
                      activity={activity}
                    />
                  ))
                )}
              </div>
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}

export default Dashboard;