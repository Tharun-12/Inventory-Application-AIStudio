import React, { useMemo, useState } from 'react';
import { ChevronRight, Printer, RotateCcw, XCircle, Receipt } from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import {
  formatCompactINR,
  formatDateTimeIN,
  formatINR,
  isWithinDateRange,
  PAYMENT_METHOD_LABEL,
} from '../../core/utils/format';
import { EmptyState, MetricTile, ScreenHeader } from '../../components/SharedUI';
import { DateRangeKey, SaleStatus } from '../../models/types';

export const SalesScreen: React.FC = () => {
  const { db, goBack, navigate, selectedBranchId, setSelectedBranchId } = useAppStore();
  const [dateFilter, setDateFilter] = useState<DateRangeKey>('all');
  const [statusFilter, setStatusFilter] = useState<SaleStatus | 'all'>('all');

  const filtered = useMemo(
    () =>
      db.sales.filter((s) => {
        if (selectedBranchId !== 'all' && s.branchId !== selectedBranchId) return false;
        if (!isWithinDateRange(s.createdAt, dateFilter)) return false;
        if (statusFilter !== 'all' && s.status !== statusFilter) return false;
        return true;
      }),
    [db.sales, selectedBranchId, dateFilter, statusFilter]
  );

  const revenue = filtered
    .filter((s) => s.status !== 'cancelled' && s.status !== 'returned')
    .reduce((sum, s) => sum + s.totalAmount, 0);
  const due = filtered.reduce((sum, s) => sum + s.outstandingAmount, 0);

  return (
    <div className="min-h-full bg-[#F4F6FA] pb-10">
      <ScreenHeader
        title="Sales & Invoices"
        subtitle={`${filtered.length} invoices`}
        onBack={goBack}
        right={
          <button
            type="button"
            onClick={() => navigate('pos')}
            className="px-3 py-1.5 rounded-lg bg-blue-900 text-white text-xs font-semibold hover:bg-blue-800 whitespace-nowrap cursor-pointer"
          >
            New Sale
          </button>
        }
      />

      <div className="p-4 sm:p-6 max-w-5xl mx-auto space-y-4 animate-kosh-fade">
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          <MetricTile label="Net sales" value={formatCompactINR(revenue)} tone="accent" />
          <MetricTile label="Outstanding dues" value={formatCompactINR(due)} tone={due > 0 ? 'danger' : 'success'} />
          <MetricTile label="Returns / cancelled" value={String(filtered.filter((s) => s.status === 'returned' || s.status === 'cancelled').length)} />
        </div>

        <div className="grid grid-cols-3 gap-2">
          <select value={dateFilter} onChange={(e) => setDateFilter(e.target.value as DateRangeKey)} className="px-2.5 py-2 rounded-lg bg-white border border-slate-200 text-xs font-medium">
            <option value="all">All Dates</option>
            <option value="today">Today</option>
            <option value="week">This Week</option>
            <option value="month">This Month</option>
          </select>
          <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value as SaleStatus | 'all')} className="px-2.5 py-2 rounded-lg bg-white border border-slate-200 text-xs font-medium">
            <option value="all">All Status</option>
            <option value="completed">Paid / Completed</option>
            <option value="partial">Partial</option>
            <option value="unpaid">Unpaid</option>
            <option value="returned">Returned</option>
            <option value="cancelled">Cancelled</option>
          </select>
          <select
            value={selectedBranchId}
            onChange={(e) => setSelectedBranchId(e.target.value === 'all' ? 'all' : Number(e.target.value))}
            className="px-2.5 py-2 rounded-lg bg-white border border-slate-200 text-xs font-medium"
          >
            <option value="all">All Branches</option>
            {db.branches.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
          </select>
        </div>

        {filtered.length === 0 ? (
          <EmptyState
            icon={<Receipt className="w-6 h-6" />}
            title="No sales match filters"
            description="Create a new POS sale or adjust your filter range."
            actionLabel="Open POS"
            onAction={() => navigate('pos')}
          />
        ) : (
          <div className="bg-white border border-slate-200 rounded-xl divide-y divide-slate-100 overflow-hidden">
            {filtered.map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => navigate('sale_detail', { saleId: s.id })}
                className="w-full px-4 py-3.5 flex items-center justify-between gap-3 text-left hover:bg-slate-50 cursor-pointer"
              >
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-slate-900 truncate">
                    {s.customerName} · <span className="font-mono font-normal text-slate-500">{s.invoiceNumber}</span>
                  </p>
                  <p className="text-xs text-slate-500 mt-0.5 truncate">
                    {formatDateTimeIN(s.createdAt)} · {PAYMENT_METHOD_LABEL[s.paymentMethod]} ·{' '}
                    <span className={`font-semibold capitalize ${
                      s.status === 'completed' ? 'text-emerald-700' :
                      s.status === 'partial' ? 'text-amber-700' :
                      s.status === 'returned' || s.status === 'cancelled' ? 'text-slate-500' :
                      'text-red-700'
                    }`}>
                      {s.status}
                    </span>
                  </p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <div className="text-right font-mono">
                    <p className="text-sm font-bold text-slate-900 tabular-nums">{formatINR(s.totalAmount)}</p>
                    {s.outstandingAmount > 0 && (
                      <p className="text-[11px] text-red-700 tabular-nums">Due {formatINR(s.outstandingAmount)}</p>
                    )}
                  </div>
                  <ChevronRight className="w-4 h-4 text-slate-400" />
                </div>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export const SaleDetailScreen: React.FC = () => {
  const { db, route, goBack, returnSale, cancelSale, notify } = useAppStore();
  const sale = db.sales.find((s) => s.id === Number(route.params?.saleId));

  if (!sale) {
    return (
      <div>
        <ScreenHeader title="Invoice Not Found" onBack={goBack} />
      </div>
    );
  }

  const branch = db.branches.find((b) => b.id === sale.branchId);
  const canRevert = sale.status !== 'returned' && sale.status !== 'cancelled';

  return (
    <div className="min-h-full bg-[#F4F6FA] pb-12">
      <ScreenHeader
        title={sale.invoiceNumber}
        subtitle={`Status: ${sale.status}`}
        onBack={goBack}
        right={
          <button
            type="button"
            onClick={() => notify('Simulated invoice PDF preview ready', 'info')}
            className="px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-xs font-medium text-slate-700 flex items-center gap-1 cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5" /> Print
          </button>
        }
      />

      <div className="p-4 sm:p-6 max-w-3xl mx-auto space-y-4 animate-kosh-fade">
        <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 border-b border-slate-100 pb-4">
            <div>
              <h2 className="font-display text-lg font-bold text-slate-900">{db.company.name}</h2>
              <p className="text-xs text-slate-500">{branch?.name} · {branch?.address}</p>
              <p className="text-xs font-mono text-slate-500 mt-0.5">GSTIN: {db.company.gstNumber}</p>
            </div>
            <div className="sm:text-right text-xs text-slate-600 space-y-0.5">
              <p className="font-mono font-bold text-slate-900 text-sm">{sale.invoiceNumber}</p>
              <p>{formatDateTimeIN(sale.createdAt)}</p>
              <p>Cashier: {sale.cashierName}</p>
            </div>
          </div>

          <div className="text-sm">
            <p className="text-xs text-slate-500">Billed to</p>
            <p className="font-semibold text-slate-900">{sale.customerName}</p>
          </div>

          <div className="divide-y divide-slate-100 border-y border-slate-200">
            {sale.items.map((item, idx) => (
              <div key={idx} className="py-3 flex items-start justify-between gap-3 text-sm">
                <div>
                  <p className="font-medium text-slate-900">{item.productName}</p>
                  <p className="text-xs text-slate-500 font-mono">
                    {item.quantity} × {formatINR(item.unitPrice)}
                    {item.discountAmount > 0 ? ` · Disc ${formatINR(item.discountAmount)}` : ''}
                    {` · Tax ${formatINR(item.taxAmount)}`}
                  </p>
                </div>
                <span className="font-mono font-semibold text-slate-900 tabular-nums">{formatINR(item.lineTotal)}</span>
              </div>
            ))}
          </div>

          <div className="space-y-1.5 text-sm">
            <Row label="Subtotal" value={formatINR(sale.subtotal)} />
            <Row label="Discount" value={`- ${formatINR(sale.discount)}`} tone="text-emerald-700" />
            <Row label="GST / Tax" value={formatINR(sale.tax)} />
            <div className="flex justify-between font-bold text-base pt-2 border-t border-slate-200">
              <span>Grand Total</span>
              <span className="font-mono tabular-nums">{formatINR(sale.totalAmount)}</span>
            </div>
            <Row label={`Paid (${PAYMENT_METHOD_LABEL[sale.paymentMethod]})`} value={formatINR(sale.paidAmount)} tone="text-emerald-700" />
            <Row label="Outstanding" value={formatINR(sale.outstandingAmount)} tone={sale.outstandingAmount > 0 ? 'text-red-700 font-semibold' : undefined} />
          </div>
        </div>

        {canRevert && (
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => returnSale(sale.id)}
              className="py-3 rounded-xl bg-white border border-amber-300 text-amber-800 text-sm font-semibold flex items-center justify-center gap-1.5 hover:bg-amber-50 cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" /> Mark Returned
            </button>
            <button
              type="button"
              onClick={() => cancelSale(sale.id)}
              className="py-3 rounded-xl bg-white border border-red-200 text-red-700 text-sm font-semibold flex items-center justify-center gap-1.5 hover:bg-red-50 cursor-pointer"
            >
              <XCircle className="w-4 h-4" /> Cancel Invoice
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

const Row: React.FC<{ label: string; value: string; tone?: string }> = ({ label, value, tone }) => (
  <div className="flex justify-between text-slate-600">
    <span>{label}</span>
    <span className={`font-mono tabular-nums ${tone ?? ''}`}>{value}</span>
  </div>
);
