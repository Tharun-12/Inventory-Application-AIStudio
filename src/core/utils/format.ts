import { DateRangeKey, PaymentMethod, StockStatus, TransferStatus } from '../../models/types';

export function formatINR(amount: number, showDecimals = false): string {
  const safe = Number.isFinite(amount) ? amount : 0;
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: showDecimals ? 2 : 0,
    maximumFractionDigits: showDecimals ? 2 : 0,
  }).format(safe);
}

export function formatCompactINR(amount: number): string {
  const safe = Number.isFinite(amount) ? amount : 0;
  const abs = Math.abs(safe);
  const sign = safe < 0 ? '-' : '';
  if (abs >= 10000000) return `${sign}₹${(abs / 10000000).toFixed(2)} Cr`;
  if (abs >= 100000) return `${sign}₹${(abs / 100000).toFixed(2)} L`;
  if (abs >= 1000) return `${sign}₹${(abs / 1000).toFixed(1)}K`;
  return formatINR(safe);
}

export function formatDateIN(isoString: string): string {
  const d = new Date(isoString);
  if (Number.isNaN(d.getTime())) return isoString;
  return d.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

export function formatDateTimeIN(isoString: string): string {
  const d = new Date(isoString);
  if (Number.isNaN(d.getTime())) return isoString;
  return `${formatDateIN(isoString)}, ${d.toLocaleTimeString('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  })}`;
}

export function isWithinDateRange(isoString: string, range: DateRangeKey): boolean {
  if (range === 'all') return true;
  const target = new Date(isoString).getTime();
  const now = Date.now();
  const dayMs = 86400000;
  if (range === 'today') {
    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);
    return target >= startOfToday.getTime();
  }
  if (range === 'week') {
    return target >= now - 7 * dayMs;
  }
  if (range === 'month') {
    return target >= now - 30 * dayMs;
  }
  return true;
}

export function computeStockStatus(
  quantity: number,
  minimumStock: number,
  activeStatus: 'active' | 'inactive' = 'active'
): StockStatus {
  if (activeStatus === 'inactive') return 'inactive';
  if (quantity <= 0) return 'out_of_stock';
  if (quantity <= minimumStock) return 'low_stock';
  return 'in_stock';
}

export const STOCK_STATUS_LABEL: Record<StockStatus, { label: string; textClass: string; bgClass: string }> = {
  in_stock: { label: 'In stock', textClass: 'text-emerald-700', bgClass: 'bg-emerald-50' },
  low_stock: { label: 'Low stock', textClass: 'text-amber-700', bgClass: 'bg-amber-50' },
  out_of_stock: { label: 'Out of stock', textClass: 'text-red-700', bgClass: 'bg-red-50' },
  inactive: { label: 'Inactive', textClass: 'text-slate-500', bgClass: 'bg-slate-100' },
};

export const TRANSFER_STATUS_LABEL: Record<TransferStatus, { label: string; textClass: string }> = {
  draft: { label: 'Draft', textClass: 'text-slate-600' },
  pending: { label: 'Pending approval', textClass: 'text-amber-700' },
  approved: { label: 'Approved', textClass: 'text-blue-700' },
  in_transit: { label: 'In transit', textClass: 'text-indigo-700' },
  received: { label: 'Received', textClass: 'text-emerald-700' },
  rejected: { label: 'Rejected', textClass: 'text-red-700' },
  cancelled: { label: 'Cancelled', textClass: 'text-slate-500' },
};

export const PAYMENT_METHOD_LABEL: Record<PaymentMethod, string> = {
  cash: 'Cash',
  upi: 'UPI',
  card: 'Card',
  bank_transfer: 'Bank Transfer',
  other: 'Other',
};

export function generateId(existing: Array<{ id: number }>): number {
  return existing.reduce((max, item) => Math.max(max, item.id), 0) + 1;
}

export function exportRowsToCSV(filename: string, headers: string[], rows: Array<Array<string | number>>) {
  const csv = [
    headers.join(','),
    ...rows.map((r) =>
      r
        .map((cell) => {
          const val = String(cell ?? '').replace(/"/g, '""');
          return /[",\n]/.test(val) ? `"${val}"` : val;
        })
        .join(',')
    ),
  ].join('\n');

  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
