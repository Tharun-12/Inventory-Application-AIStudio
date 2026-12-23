import React, { useMemo, useState } from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import {
  Plus,
  ScanBarcode,
  ShoppingCart,
  ArrowLeftRight,
  UserPlus,
  PackagePlus,
  Bell,
  ChevronRight,
  AlertTriangle,
} from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import {
  computeStockStatus,
  formatCompactINR,
  formatDateIN,
  formatINR,
  isWithinDateRange,
} from '../../core/utils/format';
import { BarcodeScannerModal, MetricTile } from '../../components/SharedUI';
import { ProductMedia } from '../../components/ProductMedia';
import { BUSINESS_TYPE_META, DateRangeKey } from '../../models/types';

export const DashboardScreen: React.FC = () => {
  const {
    db,
    selectedBranchId,
    setSelectedBranchId,
    dateRange,
    setDateRange,
    navigate,
    getProductStock,
    getProductMinStock,
    unreadNotificationsCount,
    addToCart,
    currentRole,
  } = useAppStore();

  const [scannerOpen, setScannerOpen] = useState(false);

  const filteredSales = useMemo(
    () =>
      db.sales.filter(
        (s) =>
          s.status !== 'cancelled' &&
          s.status !== 'returned' &&
          (selectedBranchId === 'all' || s.branchId === selectedBranchId) &&
          isWithinDateRange(s.createdAt, dateRange)
      ),
    [db.sales, selectedBranchId, dateRange]
  );

  const filteredPurchases = useMemo(
    () =>
      db.purchases.filter(
        (p) =>
          p.status !== 'cancelled' &&
          (selectedBranchId === 'all' || p.branchId === selectedBranchId) &&
          isWithinDateRange(p.createdAt, dateRange)
      ),
    [db.purchases, selectedBranchId, dateRange]
  );

  const todaySales = useMemo(
    () =>
      db.sales
        .filter(
          (s) =>
            s.status !== 'cancelled' &&
            s.status !== 'returned' &&
            (selectedBranchId === 'all' || s.branchId === selectedBranchId) &&
            isWithinDateRange(s.createdAt, 'today')
        )
        .reduce((sum, s) => sum + s.totalAmount, 0),
    [db.sales, selectedBranchId]
  );

  const todayPurchases = useMemo(
    () =>
      db.purchases
        .filter(
          (p) =>
            p.status !== 'cancelled' &&
            (selectedBranchId === 'all' || p.branchId === selectedBranchId) &&
            isWithinDateRange(p.createdAt, 'today')
        )
        .reduce((sum, p) => sum + p.totalAmount, 0),
    [db.purchases, selectedBranchId]
  );

  const inventoryValue = useMemo(() => {
    return db.products.reduce((sum, p) => {
      const qty = getProductStock(p.id, selectedBranchId);
      return sum + qty * p.purchasePrice;
    }, 0);
  }, [db.products, getProductStock, selectedBranchId]);

  const grossProfit = useMemo(() => {
    return filteredSales.reduce((profit, s) => {
      const cogs = s.items.reduce((sum, it) => {
        const prod = db.products.find((p) => p.id === it.productId);
        return sum + (prod?.purchasePrice ?? 0) * it.quantity;
      }, 0);
      return profit + (s.totalAmount - s.tax - cogs);
    }, 0);
  }, [filteredSales, db.products]);

  const totalOutstanding = useMemo(
    () => db.customers.reduce((sum, c) => sum + c.totalOutstanding, 0),
    [db.customers]
  );

  const lowStockProducts = useMemo(
    () =>
      db.products.filter((p) => {
        const status = computeStockStatus(
          getProductStock(p.id, selectedBranchId),
          getProductMinStock(p.id, selectedBranchId),
          p.status
        );
        return status === 'low_stock' || status === 'out_of_stock';
      }),
    [db.products, getProductStock, getProductMinStock, selectedBranchId]
  );

  // Weekly sales chart (last 7 days dynamically grounded in real store sales)
  const weeklyChartData = useMemo(() => {
    const days: Array<{ label: string; sales: number; purchases: number }> = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const dayKey = d.toDateString();
      const salesSum = db.sales
        .filter(
          (s) =>
            s.status !== 'cancelled' &&
            s.status !== 'returned' &&
            (selectedBranchId === 'all' || s.branchId === selectedBranchId) &&
            new Date(s.createdAt).toDateString() === dayKey
        )
        .reduce((a, b) => a + b.totalAmount, 0);
      const purchSum = db.purchases
        .filter(
          (p) =>
            p.status !== 'cancelled' &&
            (selectedBranchId === 'all' || p.branchId === selectedBranchId) &&
            new Date(p.createdAt).toDateString() === dayKey
        )
        .reduce((a, b) => a + b.totalAmount, 0);
      days.push({
        label: d.toLocaleDateString('en-IN', { weekday: 'short' }),
        sales: salesSum,
        purchases: purchSum,
      });
    }
    return days;
  }, [db.sales, db.purchases, selectedBranchId]);

  // Monthly revenue trend (baseline historical trend + current month live total)
  const monthlyRevenueData = useMemo(() => {
    const currentMonthSales = db.sales
      .filter((s) => s.status !== 'cancelled' && s.status !== 'returned' && (selectedBranchId === 'all' || s.branchId === selectedBranchId))
      .reduce((sum, s) => sum + s.totalAmount, 0);
    const scale = selectedBranchId === 'all' ? 1 : 0.42;
    return [
      { month: 'Jul', revenue: Math.round(285000 * scale) },
      { month: 'Aug', revenue: Math.round(312000 * scale) },
      { month: 'Sep', revenue: Math.round(298000 * scale) },
      { month: 'Oct', revenue: Math.round(426000 * scale) },
      { month: 'Nov', revenue: Math.round(389000 * scale) },
      { month: 'Dec', revenue: currentMonthSales },
    ];
  }, [db.sales, selectedBranchId]);

  const branchPerformance = useMemo(() => {
    return db.branches.map((b) => {
      const revenue = db.sales
        .filter((s) => s.branchId === b.id && s.status !== 'cancelled' && s.status !== 'returned')
        .reduce((sum, s) => sum + s.totalAmount, 0);
      return { id: b.id, name: b.name.split(' ')[0], fullName: b.name, revenue };
    });
  }, [db.branches, db.sales]);

  const bestSellers = useMemo(() => {
    const tally = new Map<number, { qty: number; revenue: number }>();
    filteredSales.forEach((s) =>
      s.items.forEach((it) => {
        const cur = tally.get(it.productId) ?? { qty: 0, revenue: 0 };
        tally.set(it.productId, { qty: cur.qty + it.quantity, revenue: cur.revenue + it.lineTotal });
      })
    );
    return Array.from(tally.entries())
      .map(([productId, stats]) => ({
        product: db.products.find((p) => p.id === productId),
        ...stats,
      }))
      .filter((x) => x.product)
      .sort((a, b) => b.revenue - a.revenue)
      .slice(0, 4);
  }, [filteredSales, db.products]);

  const recentMovements = useMemo(
    () =>
      db.stockMovements
        .filter((m) => selectedBranchId === 'all' || m.branchId === selectedBranchId)
        .slice(0, 5),
    [db.stockMovements, selectedBranchId]
  );

  const quickActions = [
    { label: 'New sale', icon: <ShoppingCart className="w-4 h-4" />, onClick: () => navigate('pos') },
    { label: 'Add product', icon: <PackagePlus className="w-4 h-4" />, onClick: () => navigate('product_form'), hide: currentRole === 'cashier' },
    { label: 'Add purchase', icon: <Plus className="w-4 h-4" />, onClick: () => navigate('purchase_form'), hide: currentRole === 'cashier' },
    { label: 'Add customer', icon: <UserPlus className="w-4 h-4" />, onClick: () => navigate('customers', { openAdd: true }) },
    { label: 'Scan barcode', icon: <ScanBarcode className="w-4 h-4" />, onClick: () => setScannerOpen(true) },
    { label: 'Stock transfer', icon: <ArrowLeftRight className="w-4 h-4" />, onClick: () => navigate('transfer_form'), hide: currentRole === 'cashier' },
  ].filter((a) => !a.hide);

  return (
    <div className="p-4 sm:p-6 space-y-6 animate-kosh-fade max-w-6xl mx-auto">
      {/* Top greeting + Branch/Date Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="font-display text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
            {db.company.name}
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            {BUSINESS_TYPE_META[db.company.businessType].label} ·{' '}
            {selectedBranchId === 'all'
              ? `All ${db.branches.length} branches`
              : db.branches.find((b) => b.id === selectedBranchId)?.name}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={selectedBranchId}
            onChange={(e) =>
              setSelectedBranchId(e.target.value === 'all' ? 'all' : Number(e.target.value))
            }
            aria-label="Select branch"
            className="px-3 py-2 rounded-lg bg-white border border-slate-200 text-xs sm:text-sm font-medium text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-600 cursor-pointer"
          >
            <option value="all">All Branches</option>
            {db.branches.map((b) => (
              <option key={b.id} value={b.id}>
                {b.name}
              </option>
            ))}
          </select>

          <select
            value={dateRange}
            onChange={(e) => setDateRange(e.target.value as DateRangeKey)}
            aria-label="Select date range"
            className="px-3 py-2 rounded-lg bg-white border border-slate-200 text-xs sm:text-sm font-medium text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-600 cursor-pointer"
          >
            <option value="today">Today</option>
            <option value="week">Last 7 Days</option>
            <option value="month">Last 30 Days</option>
            <option value="all">All Time</option>
          </select>

          <button
            type="button"
            onClick={() => navigate('notifications')}
            className="relative min-w-[38px] min-h-[38px] px-2.5 rounded-lg bg-white border border-slate-200 flex items-center justify-center text-slate-700 hover:bg-slate-50 cursor-pointer"
            aria-label="Notifications"
          >
            <Bell className="w-4 h-4" />
            {unreadNotificationsCount > 0 && (
              <span className="ml-1 text-xs font-mono font-bold text-red-700">
                {unreadNotificationsCount}
              </span>
            )}
          </button>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-3 sm:grid-cols-6 gap-2.5">
        {quickActions.map((act) => (
          <button
            key={act.label}
            type="button"
            onClick={act.onClick}
            className="flex flex-col items-center justify-center gap-1.5 py-3 px-2 rounded-xl bg-white border border-slate-200 text-slate-800 hover:border-blue-300 hover:text-blue-900 active:scale-[0.98] transition cursor-pointer"
          >
            <span className="text-blue-800">{act.icon}</span>
            <span className="text-[11px] sm:text-xs font-medium whitespace-nowrap truncate max-w-full">
              {act.label}
            </span>
          </button>
        ))}
      </div>

      {/* 8 Business KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <MetricTile
          label="Today's sales"
          value={formatCompactINR(todaySales)}
          subtext={`${db.sales.filter((s) => isWithinDateRange(s.createdAt, 'today')).length} invoices today`}
          tone="accent"
          onClick={() => navigate('sales')}
        />
        <MetricTile
          label="Today's purchases"
          value={formatCompactINR(todayPurchases)}
          subtext={`${filteredPurchases.length} orders in period`}
          onClick={() => navigate('purchases')}
        />
        <MetricTile
          label="Total inventory value"
          value={formatCompactINR(inventoryValue)}
          subtext="At purchase cost"
          onClick={() => navigate('inventory')}
        />
        <MetricTile
          label="Gross profit"
          value={formatCompactINR(grossProfit)}
          subtext={`${dateRange === 'all' ? 'All time' : `Selected: ${dateRange}`}`}
          tone={grossProfit >= 0 ? 'success' : 'danger'}
          onClick={() => navigate('reports')}
        />
        <MetricTile
          label="Total outstanding"
          value={formatCompactINR(totalOutstanding)}
          subtext="Customer receivables"
          tone={totalOutstanding > 0 ? 'danger' : 'success'}
          onClick={() => navigate('customers')}
        />
        <MetricTile
          label="Low-stock products"
          value={String(lowStockProducts.length)}
          subtext="Below minimum level"
          tone={lowStockProducts.length > 0 ? 'warning' : 'success'}
          onClick={() => navigate('inventory', { initialStockFilter: 'low_stock' })}
        />
        <MetricTile
          label="Total products"
          value={String(db.products.length)}
          subtext={`${db.categories.length} categories`}
          onClick={() => navigate('inventory')}
        />
        <MetricTile
          label="Total customers"
          value={String(db.customers.length)}
          subtext="Active accounts"
          onClick={() => navigate('customers')}
        />
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="font-display text-sm sm:text-base font-bold text-slate-900">
                Weekly Sales vs Purchases
              </h2>
              <p className="text-xs text-slate-500">Last 7 days in INR</p>
            </div>
            <div className="flex items-center gap-3 text-xs text-slate-600">
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-sm bg-blue-900 inline-block" /> Sales
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-sm bg-slate-300 inline-block" /> Purchases
              </span>
            </div>
          </div>
          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={weeklyChartData} margin={{ top: 4, right: 4, left: -12, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                <XAxis dataKey="label" tick={{ fontSize: 11, fill: '#64748B' }} axisLine={false} tickLine={false} />
                <YAxis
                  tick={{ fontSize: 11, fill: '#64748B' }}
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(v) => (v >= 1000 ? `${Math.round(v / 1000)}K` : String(v))}
                />
                <Tooltip
                  formatter={(value: any) => formatINR(Number(value))}
                  contentStyle={{ borderRadius: 10, border: '1px solid #E2E8F0', fontSize: 12 }}
                />
                <Bar dataKey="sales" fill="#1E3A8A" radius={[4, 4, 0, 0]} maxBarSize={24} />
                <Bar dataKey="purchases" fill="#CBD5E1" radius={[4, 4, 0, 0]} maxBarSize={24} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="font-display text-sm sm:text-base font-bold text-slate-900">
                Monthly Revenue
              </h2>
              <p className="text-xs text-slate-500">6-month revenue trajectory</p>
            </div>
            <button
              type="button"
              onClick={() => navigate('reports')}
              className="text-xs font-medium text-blue-800 hover:underline cursor-pointer"
            >
              View reports
            </button>
          </div>
          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={monthlyRevenueData} margin={{ top: 4, right: 4, left: -12, bottom: 0 }}>
                <defs>
                  <linearGradient id="revFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#1E3A8A" stopOpacity={0.18} />
                    <stop offset="95%" stopColor="#1E3A8A" stopOpacity={0.01} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#64748B' }} axisLine={false} tickLine={false} />
                <YAxis
                  tick={{ fontSize: 11, fill: '#64748B' }}
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(v) => `${Math.round(v / 1000)}K`}
                />
                <Tooltip
                  formatter={(value: any) => formatINR(Number(value))}
                  contentStyle={{ borderRadius: 10, border: '1px solid #E2E8F0', fontSize: 12 }}
                />
                <Area type="monotone" dataKey="revenue" stroke="#1E3A8A" strokeWidth={2.2} fill="url(#revFill)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Operational Lists: Low Stock + Best Sellers */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="px-4 py-3.5 border-b border-slate-100 flex items-center justify-between">
            <h2 className="font-display text-sm sm:text-base font-bold text-slate-900">
              Low-stock alerts
            </h2>
            <button
              type="button"
              onClick={() => navigate('inventory', { initialStockFilter: 'low_stock' })}
              className="text-xs font-medium text-blue-800 hover:underline cursor-pointer"
            >
              View all ({lowStockProducts.length})
            </button>
          </div>
          {lowStockProducts.length === 0 ? (
            <p className="p-6 text-sm text-slate-500 text-center">All products are comfortably stocked.</p>
          ) : (
            <div className="divide-y divide-slate-100">
              {lowStockProducts.slice(0, 4).map((p) => {
                const qty = getProductStock(p.id, selectedBranchId);
                const min = getProductMinStock(p.id, selectedBranchId);
                const isOut = qty <= 0;
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => navigate('product_detail', { productId: p.id })}
                    className="w-full px-4 py-3 flex items-center justify-between gap-3 text-left hover:bg-slate-50 cursor-pointer"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <ProductMedia product={p} className="w-10 h-10 rounded-lg" />
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-slate-900 truncate">{p.name}</p>
                        <p className="text-xs text-slate-500 font-mono truncate">
                          {p.sku} · Min {min}
                        </p>
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <p className={`text-xs font-semibold flex items-center justify-end gap-1 ${isOut ? 'text-red-700' : 'text-amber-700'}`}>
                        <AlertTriangle className="w-3.5 h-3.5" />
                        {isOut ? 'Out of stock' : `${qty} left`}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="px-4 py-3.5 border-b border-slate-100 flex items-center justify-between">
            <h2 className="font-display text-sm sm:text-base font-bold text-slate-900">
              Best-selling products
            </h2>
            <button
              type="button"
              onClick={() => navigate('reports')}
              className="text-xs font-medium text-blue-800 hover:underline cursor-pointer"
            >
              Details
            </button>
          </div>
          <div className="divide-y divide-slate-100">
            {bestSellers.map(({ product, qty, revenue }) => (
              <button
                key={product!.id}
                type="button"
                onClick={() => navigate('product_detail', { productId: product!.id })}
                className="w-full px-4 py-3 flex items-center justify-between gap-3 text-left hover:bg-slate-50 cursor-pointer"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <ProductMedia product={product!} className="w-10 h-10 rounded-lg" />
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-slate-900 truncate">{product!.name}</p>
                    <p className="text-xs text-slate-500">
                      {qty} {product!.unit}(s) sold
                    </p>
                  </div>
                </div>
                <span className="text-sm font-mono font-semibold text-slate-900 tabular-nums shrink-0">
                  {formatINR(revenue)}
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Recent Transactions + Branch Performance + Stock Movements */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2 bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="px-4 py-3.5 border-b border-slate-100 flex items-center justify-between">
            <h2 className="font-display text-sm sm:text-base font-bold text-slate-900">
              Recent transactions
            </h2>
            <button
              type="button"
              onClick={() => navigate('sales')}
              className="text-xs font-medium text-blue-800 hover:underline cursor-pointer"
            >
              View all sales
            </button>
          </div>
          <div className="divide-y divide-slate-100">
            {filteredSales.slice(0, 5).map((sale) => (
              <button
                key={sale.id}
                type="button"
                onClick={() => navigate('sale_detail', { saleId: sale.id })}
                className="w-full px-4 py-3 flex items-center justify-between gap-3 text-left hover:bg-slate-50 cursor-pointer"
              >
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-slate-900 truncate">{sale.customerName}</p>
                  <p className="text-xs text-slate-500 mt-0.5 truncate">
                    <span className="font-mono">{sale.invoiceNumber}</span> · {formatDateIN(sale.createdAt)} ·{' '}
                    <span className={sale.outstandingAmount > 0 ? 'text-amber-700 font-medium' : 'text-emerald-700 font-medium'}>
                      {sale.outstandingAmount > 0 ? `Due ${formatINR(sale.outstandingAmount)}` : 'Paid'}
                    </span>
                  </p>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <span className="text-sm font-mono font-semibold text-slate-900 tabular-nums">
                    {formatINR(sale.totalAmount)}
                  </span>
                  <ChevronRight className="w-4 h-4 text-slate-400" />
                </div>
              </button>
            ))}
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-col justify-between gap-5">
          <div>
            <div className="flex items-center justify-between mb-3">
              <h2 className="font-display text-sm sm:text-base font-bold text-slate-900">
                Branch performance
              </h2>
              <button
                type="button"
                onClick={() => navigate('branches')}
                className="text-xs font-medium text-blue-800 hover:underline cursor-pointer"
              >
                Manage
              </button>
            </div>
            <div className="space-y-3">
              {branchPerformance.map((b) => {
                const max = Math.max(...branchPerformance.map((x) => x.revenue), 1);
                const pct = Math.round((b.revenue / max) * 100);
                return (
                  <button
                    key={b.id}
                    type="button"
                    onClick={() => navigate('branch_detail', { branchId: b.id })}
                    className="w-full text-left group cursor-pointer"
                  >
                    <div className="flex items-center justify-between text-xs mb-1">
                      <span className="font-medium text-slate-700 group-hover:text-blue-900 truncate">
                        {b.fullName}
                      </span>
                      <span className="font-mono font-semibold text-slate-900 tabular-nums ml-2">
                        {formatCompactINR(b.revenue)}
                      </span>
                    </div>
                    <div className="w-full h-2 rounded-full bg-slate-100 overflow-hidden">
                      <div className="h-full bg-blue-900 rounded-full" style={{ width: `${pct}%` }} />
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="pt-4 border-t border-slate-100">
            <h3 className="text-xs font-semibold text-slate-700 mb-2">Recent stock movements</h3>
            <div className="space-y-2">
              {recentMovements.slice(0, 3).map((m) => {
                const prod = db.products.find((p) => p.id === m.productId);
                return (
                  <div key={m.id} className="flex items-center justify-between gap-2 text-xs">
                    <span className="text-slate-600 truncate">{prod?.name ?? 'Item'} · {m.reference}</span>
                    <span
                      className={`font-mono font-semibold tabular-nums shrink-0 ${
                        m.quantityChange >= 0 ? 'text-emerald-700' : 'text-red-700'
                      }`}
                    >
                      {m.quantityChange >= 0 ? `+${m.quantityChange}` : m.quantityChange}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      <BarcodeScannerModal
        open={scannerOpen}
        onClose={() => setScannerOpen(false)}
        products={db.products}
        onScanProduct={(prod) => {
          addToCart(prod.id);
          navigate('pos');
        }}
      />
    </div>
  );
};
