import React, { useMemo, useState } from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import { Download } from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import { exportRowsToCSV, formatCompactINR, formatINR } from '../../core/utils/format';
import { MetricTile, ScreenHeader } from '../../components/SharedUI';

type ReportTab = 'pnl' | 'valuation' | 'outstanding' | 'branches';

export const ReportsScreen: React.FC = () => {
  const { db, goBack, getProductStock, notify } = useAppStore();
  const [tab, setTab] = useState<ReportTab>('pnl');

  const validSales = useMemo(
    () => db.sales.filter((s) => s.status !== 'cancelled' && s.status !== 'returned'),
    [db.sales]
  );

  const revenueExTax = validSales.reduce((s, x) => s + (x.totalAmount - x.tax), 0);
  const cogs = validSales.reduce((sum, s) => {
    return (
      sum +
      s.items.reduce((itemSum, it) => {
        const p = db.products.find((pr) => pr.id === it.productId);
        return itemSum + (p?.purchasePrice ?? 0) * it.quantity;
      }, 0)
    );
  }, 0);
  const expenses = db.expenses.reduce((s, e) => s + e.amount, 0);
  const grossProfit = revenueExTax - cogs;
  const netProfit = grossProfit - expenses;
  const totalInvCost = db.products.reduce((s, p) => s + p.purchasePrice * getProductStock(p.id, 'all'), 0);
  const totalInvRetail = db.products.reduce((s, p) => s + p.sellingPrice * getProductStock(p.id, 'all'), 0);

  const branchChart = db.branches.map((b) => ({
    name: b.code,
    fullName: b.name,
    Sales: db.sales
      .filter((s) => s.branchId === b.id && s.status !== 'cancelled' && s.status !== 'returned')
      .reduce((s, x) => s + x.totalAmount, 0),
    Purchases: db.purchases
      .filter((p) => p.branchId === b.id && p.status !== 'cancelled')
      .reduce((s, x) => s + x.totalAmount, 0),
    Expenses: db.expenses
      .filter((e) => e.branchId === b.id)
      .reduce((s, x) => s + x.amount, 0),
  }));

  const handleExport = () => {
    if (tab === 'valuation') {
      exportRowsToCSV(
        'koshpos-inventory-valuation.csv',
        ['SKU', 'Product', 'Qty', 'Cost Price', 'Selling Price', 'Total Cost Value'],
        db.products.map((p) => {
          const qty = getProductStock(p.id, 'all');
          return [p.sku, p.name, qty, p.purchasePrice, p.sellingPrice, qty * p.purchasePrice];
        })
      );
    } else {
      exportRowsToCSV(
        'koshpos-sales-report.csv',
        ['Invoice', 'Date', 'Customer', 'Status', 'Total', 'Paid', 'Outstanding'],
        validSales.map((s) => [s.invoiceNumber, s.createdAt, s.customerName, s.status, s.totalAmount, s.paidAmount, s.outstandingAmount])
      );
    }
    notify('CSV report exported');
  };

  return (
    <div className="min-h-full bg-[#F4F6FA] pb-12">
      <ScreenHeader
        title="Reports & Analytics"
        subtitle="P&L, valuation, receivables & branches"
        onBack={goBack}
        right={
          <button
            type="button"
            onClick={handleExport}
            className="px-3 py-1.5 rounded-lg bg-white border border-slate-200 text-xs font-medium text-slate-700 flex items-center gap-1 hover:bg-slate-50 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" /> CSV
          </button>
        }
      />

      <div className="p-4 sm:p-6 max-w-5xl mx-auto space-y-5 animate-kosh-fade">
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
          {([
            ['pnl', 'Profit & Loss'],
            ['valuation', 'Inventory Valuation'],
            ['outstanding', 'Receivables & Payables'],
            ['branches', 'Branch Comparison'],
          ] as const).map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setTab(key)}
              className={`px-3.5 py-2 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer ${
                tab === key ? 'bg-blue-900 text-white' : 'bg-white border border-slate-200 text-slate-600'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {tab === 'pnl' && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
              <MetricTile label="Revenue (excl. GST)" value={formatCompactINR(revenueExTax)} tone="accent" />
              <MetricTile label="COGS" value={formatCompactINR(cogs)} />
              <MetricTile label="Gross Profit" value={formatCompactINR(grossProfit)} tone={grossProfit >= 0 ? 'success' : 'danger'} />
              <MetricTile label="Net Profit" value={formatCompactINR(netProfit)} tone={netProfit >= 0 ? 'success' : 'danger'} />
            </div>

            <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-3 text-sm">
              <h3 className="font-display text-sm font-bold text-slate-900">Statement Summary</h3>
              <div className="flex justify-between py-2 border-b border-slate-100">
                <span className="text-slate-600">Net Sales Revenue (before GST)</span>
                <span className="font-mono font-semibold tabular-nums">{formatINR(revenueExTax)}</span>
              </div>
              <div className="flex justify-between py-2 border-b border-slate-100">
                <span className="text-slate-600">Less: Cost of Goods Sold (COGS)</span>
                <span className="font-mono font-semibold text-red-700 tabular-nums">- {formatINR(cogs)}</span>
              </div>
              <div className="flex justify-between py-2 border-b border-slate-100 font-semibold">
                <span>Gross Profit</span>
                <span className="font-mono text-emerald-700 tabular-nums">{formatINR(grossProfit)}</span>
              </div>
              <div className="flex justify-between py-2 border-b border-slate-100">
                <span className="text-slate-600">Less: Operating Expenses</span>
                <span className="font-mono font-semibold text-amber-700 tabular-nums">- {formatINR(expenses)}</span>
              </div>
              <div className="flex justify-between pt-2 font-bold text-base">
                <span>Net Profit / (Loss)</span>
                <span className={`font-mono tabular-nums ${netProfit >= 0 ? 'text-emerald-700' : 'text-red-700'}`}>
                  {formatINR(netProfit)}
                </span>
              </div>
            </div>
          </div>
        )}

        {tab === 'valuation' && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              <MetricTile label="Cost Valuation" value={formatCompactINR(totalInvCost)} />
              <MetricTile label="Potential Retail Value" value={formatCompactINR(totalInvRetail)} tone="accent" />
              <MetricTile label="Unrealised Margin" value={formatCompactINR(totalInvRetail - totalInvCost)} tone="success" />
            </div>

            <div className="bg-white border border-slate-200 rounded-xl divide-y divide-slate-100 overflow-hidden">
              {db.products.map((p) => {
                const qty = getProductStock(p.id, 'all');
                return (
                  <div key={p.id} className="px-4 py-3 flex items-center justify-between gap-3 text-xs">
                    <div className="min-w-0">
                      <p className="font-semibold text-slate-900 truncate">{p.name}</p>
                      <p className="font-mono text-slate-500">{p.sku} · {qty} {p.unit} × {formatINR(p.purchasePrice)}</p>
                    </div>
                    <span className="font-mono font-bold text-slate-900 tabular-nums shrink-0">
                      {formatINR(qty * p.purchasePrice)}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {tab === 'outstanding' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
              <div className="px-4 py-3 border-b border-slate-100 flex justify-between items-center">
                <h3 className="font-display text-sm font-bold text-slate-900">Customer Outstanding</h3>
                <span className="font-mono text-xs font-bold text-red-700">
                  {formatINR(db.customers.reduce((s, c) => s + c.totalOutstanding, 0))}
                </span>
              </div>
              <div className="divide-y divide-slate-100">
                {db.customers.filter((c) => c.totalOutstanding > 0).map((c) => (
                  <div key={c.id} className="px-4 py-3 flex justify-between text-xs">
                    <span className="font-medium text-slate-900">{c.name}</span>
                    <span className="font-mono font-bold text-red-700">{formatINR(c.totalOutstanding)}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
              <div className="px-4 py-3 border-b border-slate-100 flex justify-between items-center">
                <h3 className="font-display text-sm font-bold text-slate-900">Supplier Outstanding</h3>
                <span className="font-mono text-xs font-bold text-amber-700">
                  {formatINR(db.suppliers.reduce((s, x) => s + x.outstandingAmount, 0))}
                </span>
              </div>
              <div className="divide-y divide-slate-100">
                {db.suppliers.filter((s) => s.outstandingAmount > 0).map((s) => (
                  <div key={s.id} className="px-4 py-3 flex justify-between text-xs">
                    <span className="font-medium text-slate-900">{s.name}</span>
                    <span className="font-mono font-bold text-amber-700">{formatINR(s.outstandingAmount)}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {tab === 'branches' && (
          <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
            <h3 className="font-display text-sm font-bold text-slate-900">Branch Sales, Purchases & Expenses</h3>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={branchChart} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                  <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#475569' }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 11, fill: '#64748B' }} axisLine={false} tickLine={false} tickFormatter={(v) => `${Math.round(v / 1000)}K`} />
                  <Tooltip formatter={(val: any) => formatINR(Number(val))} contentStyle={{ borderRadius: 10, border: '1px solid #E2E8F0', fontSize: 12 }} />
                  <Bar dataKey="Sales" fill="#1E3A8A" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="Purchases" fill="#94A3B8" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="Expenses" fill="#D97706" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
