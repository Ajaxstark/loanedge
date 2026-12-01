import { useEffect, useMemo, useState } from 'react';
import Sidebar from '../components/Sidebar';
import api from '../api/axios';
import { formatCurrency } from '../utils/format';
import { LOAN_TYPE } from '../constants/status';
import { Loader, EmptyState, SummaryCard } from '../components/ui';

/* ============================================================
 * Helpers
 * ============================================================ */
function normalizeArray(response) {
  const payload = response?.data;

  if (Array.isArray(payload)) return payload;
  if (Array.isArray(payload?.data)) return payload.data;
  if (Array.isArray(payload?.products)) return payload.products;
  if (Array.isArray(payload?.data?.data)) return payload.data.data;

  return [];
}

function LoanTypeBadge({ type }) {
  const config = LOAN_TYPE[type] || {
    label: type || '—',
    badge: 'border-slate-200 bg-slate-50 text-slate-600',
  };

  return (
    <span
      className={`inline-flex rounded-md border px-2 py-1 text-[10.5px] font-semibold ${config.badge}`}
    >
      {config.label}
    </span>
  );
}

function StatusBadge({ status }) {
  const active = status === 'active';

  return (
    <span
      className={`inline-flex items-center gap-1.5 text-xs font-medium ${
        active ? 'text-emerald-700' : 'text-slate-500'
      }`}
    >
      <span
        className={`h-1.5 w-1.5 rounded-full ${
          active ? 'bg-emerald-500' : 'bg-slate-400'
        }`}
      />
      {active ? 'Active' : 'Inactive'}
    </span>
  );
}

/* ============================================================
 * Products Page
 * ============================================================ */
function Products() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');

  /* ------------------------------------------------------------
   * Fetch products
   * ------------------------------------------------------------ */
  const fetchProducts = async () => {
    setLoading(true);
    setError('');

    try {
      const response = await api.get('/products');
      setProducts(normalizeArray(response));
    } catch (err) {
      console.error('Product fetch error:', err);
      setError(
        err.response?.data?.message ||
          'Unable to load loan products. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  /* ------------------------------------------------------------
   * Filtered products
   * ------------------------------------------------------------ */
  const filteredProducts = useMemo(() => {
    const safeProducts = Array.isArray(products) ? products : [];
    const query = search.trim().toLowerCase();

    return safeProducts.filter((product) => {
      const matchesSearch =
        !query ||
        product.name?.toLowerCase().includes(query) ||
        product.loan_type?.toLowerCase().includes(query);

      const matchesType =
        typeFilter === 'all' || product.loan_type === typeFilter;

      const matchesStatus =
        statusFilter === 'all' || product.status === statusFilter;

      return matchesSearch && matchesType && matchesStatus;
    });
  }, [products, search, typeFilter, statusFilter]);

  /* ------------------------------------------------------------
   * Summary
   * ------------------------------------------------------------ */
  const summary = useMemo(() => {
    const safeProducts = Array.isArray(products) ? products : [];

    const active = safeProducts.filter((p) => p.status === 'active').length;

    const types = new Set(safeProducts.map((p) => p.loan_type)).size;

    const averageRate =
      safeProducts.length > 0
        ? (
            safeProducts.reduce(
              (total, p) => total + Number(p.interest_rate || 0),
              0
            ) / safeProducts.length
          ).toFixed(2)
        : '0.00';

    return {
      total: safeProducts.length,
      active,
      types,
      averageRate,
    };
  }, [products]);

  const hasFilters =
    search || typeFilter !== 'all' || statusFilter !== 'all';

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
                <span>Lending</span>
                <span>/</span>
                <span className="text-slate-600">Product Configuration</span>
              </div>

              <h1 className="mt-1.5 text-2xl font-bold tracking-tight text-slate-950">
                Loan Products
              </h1>

              <p className="mt-1 text-sm text-slate-500">
                Fixed loan offerings configured across LoanEdge.
              </p>
            </div>

            {/* Fixed Catalogue Badge */}
            <div className="inline-flex items-center gap-2 rounded-lg border border-blue-200 bg-blue-50 px-3.5 py-2">
              <svg
                className="h-4 w-4 text-blue-700"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <rect x="4" y="11" width="16" height="10" rx="2" />
                <path d="M8 11V7a4 4 0 1 1 8 0v4" />
              </svg>
              <span className="text-[11px] font-semibold text-blue-800">
                Fixed Catalogue
              </span>
            </div>
          </div>
        </header>

        <div className="p-8">
          {/* Summary Cards */}
          {!loading && products.length > 0 && (
            <section className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
              <SummaryCard
                label="Total products"
                value={summary.total}
                helper="All configured offerings"
                icon={
                  <svg
                    className="h-5 w-5"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                  >
                    <path d="M21 8v13H3V8" />
                    <path d="M1 3h22v5H1z" />
                    <path d="M10 12h4" />
                  </svg>
                }
              />

              <SummaryCard
                label="Active offerings"
                value={summary.active}
                color="text-emerald-700"
                helper="Currently available for lending"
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
                label="Loan categories"
                value={summary.types}
                color="text-blue-700"
                helper="Distinct loan types"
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
                    <path d="M4 7h16v13H4z" />
                    <path d="M8 7V4h8v3" />
                  </svg>
                }
              />

              <SummaryCard
                label="Average rate"
                value={`${summary.averageRate}%`}
                color="text-violet-700"
                helper="Across all products"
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
                  Product catalogue
                </h2>

                <p className="mt-0.5 text-xs text-slate-500">
                  {loading
                    ? 'Loading configured products...'
                    : `${filteredProducts.length} of ${products.length} products shown`}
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
                    placeholder="Search products"
                    className="h-9 w-full rounded-lg border border-slate-300 bg-white pl-9 pr-3 text-xs text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-blue-600 focus:ring-3 focus:ring-blue-600/10"
                  />
                </div>

                <select
                  value={typeFilter}
                  onChange={(event) => setTypeFilter(event.target.value)}
                  className="h-9 rounded-lg border border-slate-300 bg-white px-3 text-xs font-medium text-slate-700 outline-none focus:border-blue-600"
                >
                  <option value="all">All loan types</option>
                  <option value="personal">Personal</option>
                  <option value="business">Business</option>
                  <option value="gold">Gold</option>
                  <option value="vehicle">Vehicle</option>
                </select>

                <select
                  value={statusFilter}
                  onChange={(event) => setStatusFilter(event.target.value)}
                  className="h-9 rounded-lg border border-slate-300 bg-white px-3 text-xs font-medium text-slate-700 outline-none focus:border-blue-600"
                >
                  <option value="all">All statuses</option>
                  <option value="active">Active</option>
                  <option value="inactive">Inactive</option>
                </select>
              </div>
            </div>

            {loading ? (
              <Loader message="Loading loan products..." />
            ) : filteredProducts.length === 0 ? (
              <EmptyState
                icon={(props) => (
                  <svg
                    {...props}
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.7"
                  >
                    <path d="M4 7h16v13H4z" />
                    <path d="M8 7V4h8v3" />
                    <path d="M8 12h8" />
                  </svg>
                )}
                title={
                  hasFilters
                    ? 'No products match these filters'
                    : 'No loan products configured'
                }
                description={
                  hasFilters
                    ? 'Change or clear your filters to view other products.'
                    : 'Contact the Product Team for product configuration.'
                }
              />
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[900px] text-left">
                  <thead>
                    <tr className="border-b border-slate-200 bg-slate-50/70">
                      <th className="px-5 py-3 text-[10px] font-semibold uppercase tracking-[0.08em] text-slate-500">
                        Product
                      </th>
                      <th className="px-5 py-3 text-[10px] font-semibold uppercase tracking-[0.08em] text-slate-500">
                        Type
                      </th>
                      <th className="px-5 py-3 text-[10px] font-semibold uppercase tracking-[0.08em] text-slate-500">
                        Interest
                      </th>
                      <th className="px-5 py-3 text-[10px] font-semibold uppercase tracking-[0.08em] text-slate-500">
                        Amount range
                      </th>
                      <th className="px-5 py-3 text-[10px] font-semibold uppercase tracking-[0.08em] text-slate-500">
                        Tenure
                      </th>
                      <th className="px-5 py-3 text-[10px] font-semibold uppercase tracking-[0.08em] text-slate-500">
                        Status
                      </th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-slate-100">
                    {filteredProducts.map((product) => (
                      <tr
                        key={product.id}
                        className="transition hover:bg-slate-50/60"
                      >
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-3">
                            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#eaf1ff] text-xs font-bold text-blue-700">
                              {product.name?.charAt(0)?.toUpperCase() || 'L'}
                            </div>

                            <div>
                              <p className="text-[13px] font-semibold text-slate-900">
                                {product.name}
                              </p>
                              <p className="mt-0.5 text-[10.5px] text-slate-400">
                                Product ID #{product.id}
                              </p>
                            </div>
                          </div>
                        </td>

                        <td className="px-5 py-4">
                          <LoanTypeBadge type={product.loan_type} />
                        </td>

                        <td className="px-5 py-4">
                          <p className="text-[13px] font-semibold text-slate-800">
                            {product.interest_rate}%
                          </p>
                          <p className="mt-0.5 text-[10px] text-slate-400">
                            per annum
                          </p>
                        </td>

                        <td className="px-5 py-4 text-[12.5px] font-medium text-slate-700">
                          {formatCurrency(product.min_amount)}
                          {' – '}
                          {formatCurrency(product.max_amount)}
                        </td>

                        <td className="px-5 py-4 text-[12.5px] font-medium text-slate-700">
                          {product.min_tenure_months}
                          {' – '}
                          {product.max_tenure_months} months
                        </td>

                        <td className="px-5 py-4">
                          <StatusBadge status={product.status} />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>

          {/* Info Footer */}
          <div className="mt-6 flex items-start gap-2.5 rounded-lg border border-slate-200 bg-slate-50 px-4 py-3">
            <svg
              className="mt-0.5 h-4 w-4 shrink-0 text-slate-500"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
            >
              <circle cx="12" cy="12" r="9" />
              <path d="M12 11v5" />
              <path d="M12 8h.01" />
            </svg>

            <p className="text-[10.5px] leading-4 text-slate-500">
              Loan products are fixed and configured by the Product Team. Staff
              cannot create, edit, or delete products from this page.
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}

export default Products;