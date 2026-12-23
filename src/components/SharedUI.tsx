import React, { useState, useEffect } from 'react';
import {
  ChevronLeft,
  X,
  ScanBarcode,
  CheckCircle2,
  AlertTriangle,
  Info,
  Camera,
} from 'lucide-react';
import { Product } from '../models/types';
import { formatINR } from '../core/utils/format';

export const ScreenHeader: React.FC<{
  title: string;
  subtitle?: string;
  onBack?: () => void;
  right?: React.ReactNode;
}> = ({ title, subtitle, onBack, right }) => (
  <div className="sticky top-0 z-20 bg-white/95 backdrop-blur-sm border-b border-slate-200 px-4 py-3 flex items-center justify-between gap-3">
    <div className="flex items-center gap-2 min-w-0">
      {onBack && (
        <button
          type="button"
          onClick={onBack}
          className="min-w-[40px] min-h-[40px] -ml-2 rounded-lg flex items-center justify-center text-slate-700 hover:bg-slate-100 active:scale-95 transition cursor-pointer shrink-0"
          aria-label="Go back"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>
      )}
      <div className="min-w-0">
        <h1 className="font-display text-base sm:text-lg font-bold text-slate-900 truncate leading-tight">
          {title}
        </h1>
        {subtitle && (
          <p className="text-xs text-slate-500 truncate mt-0.5">{subtitle}</p>
        )}
      </div>
    </div>
    {right && <div className="flex items-center gap-2 shrink-0">{right}</div>}
  </div>
);

export const MetricTile: React.FC<{
  label: string;
  value: string;
  subtext?: string;
  tone?: 'default' | 'success' | 'warning' | 'danger' | 'accent';
  onClick?: () => void;
}> = ({ label, value, subtext, tone = 'default', onClick }) => {
  const valueTone =
    tone === 'success'
      ? 'text-emerald-700'
      : tone === 'warning'
      ? 'text-amber-700'
      : tone === 'danger'
      ? 'text-red-700'
      : tone === 'accent'
      ? 'text-blue-900'
      : 'text-slate-900';

  const Tag = onClick ? 'button' : 'div';
  return (
    <Tag
      type={onClick ? 'button' : undefined}
      onClick={onClick}
      className={`text-left bg-white border border-slate-200 rounded-xl p-4 w-full transition ${
        onClick ? 'hover:border-blue-300 hover:bg-slate-50/70 active:scale-[0.99] cursor-pointer' : ''
      }`}
    >
      <p className="text-xs font-medium text-slate-500 truncate">{label}</p>
      <p className={`font-display text-xl sm:text-2xl font-bold tabular-nums mt-1 tracking-tight ${valueTone}`}>
        {value}
      </p>
      {subtext && <p className="text-xs text-slate-500 mt-1 truncate">{subtext}</p>}
    </Tag>
  );
};

export const EmptyState: React.FC<{
  icon: React.ReactNode;
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
}> = ({ icon, title, description, actionLabel, onAction }) => (
  <div className="flex flex-col items-center justify-center text-center py-14 px-6 bg-white border border-slate-200 rounded-xl">
    <div className="w-12 h-12 rounded-xl bg-slate-100 text-slate-500 flex items-center justify-center mb-3">
      {icon}
    </div>
    <h3 className="font-display text-base font-semibold text-slate-900">{title}</h3>
    <p className="text-sm text-slate-500 mt-1 max-w-xs">{description}</p>
    {actionLabel && onAction && (
      <button
        type="button"
        onClick={onAction}
        className="mt-4 px-4 py-2.5 rounded-lg bg-blue-900 text-white text-sm font-medium hover:bg-blue-800 transition cursor-pointer"
      >
        {actionLabel}
      </button>
    )}
  </div>
);

export const SheetModal: React.FC<{
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  maxWidthClass?: string;
}> = ({ open, onClose, title, subtitle, children, maxWidthClass = 'max-w-lg' }) => {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center">
      <div
        className="fixed inset-0 bg-slate-900/45 backdrop-blur-[2px]"
        onClick={onClose}
        aria-hidden="true"
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className={`relative w-full ${maxWidthClass} bg-white rounded-t-3xl sm:rounded-2xl max-h-[88vh] flex flex-col border border-slate-200 shadow-2xl animate-kosh-sheet z-10 overflow-hidden`}
      >
        <div className="sm:hidden w-10 h-1.5 bg-slate-200 rounded-full mx-auto mt-2.5" />
        <div className="px-5 py-4 border-b border-slate-200 flex items-start justify-between gap-3 shrink-0">
          <div className="min-w-0">
            <h2 className="font-display text-base font-bold text-slate-900 truncate">{title}</h2>
            {subtitle && <p className="text-xs text-slate-500 mt-0.5">{subtitle}</p>}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="min-w-[36px] min-h-[36px] -mr-1.5 rounded-lg flex items-center justify-center text-slate-500 hover:bg-slate-100 cursor-pointer shrink-0"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="overflow-y-auto px-5 py-4 flex-1">{children}</div>
      </div>
    </div>
  );
};

export const BarcodeScannerModal: React.FC<{
  open: boolean;
  onClose: () => void;
  products: Product[];
  onScanProduct: (product: Product) => void;
}> = ({ open, onClose, products, onScanProduct }) => {
  const [manualCode, setManualCode] = useState('');
  const [error, setError] = useState('');

  const handleManualLookup = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = manualCode.trim().toLowerCase();
    const match = products.find(
      (p) =>
        p.barcode?.toLowerCase() === cleaned ||
        p.sku.toLowerCase() === cleaned ||
        p.name.toLowerCase().includes(cleaned)
    );
    if (match) {
      onScanProduct(match);
      setManualCode('');
      setError('');
      onClose();
    } else {
      setError('No product matches that barcode or SKU.');
    }
  };

  return (
    <SheetModal
      open={open}
      onClose={onClose}
      title="Barcode Scanner"
      subtitle="Simulated camera view — real device scanning uses Expo Camera"
    >
      <div className="space-y-4">
        <div className="relative rounded-xl bg-slate-900 text-white p-6 flex flex-col items-center justify-center aspect-[16/9] overflow-hidden">
          <div className="absolute inset-6 border-2 border-white/30 rounded-xl flex items-center justify-center">
            <div className="w-full h-0.5 bg-blue-400/90" />
          </div>
          <Camera className="w-8 h-8 text-white/70 mb-2" />
          <p className="text-sm font-medium">Camera viewfinder simulation</p>
          <p className="text-xs text-slate-300 mt-1">Select a sample barcode below to simulate scan</p>
        </div>

        <form onSubmit={handleManualLookup} className="flex gap-2">
          <input
            type="text"
            value={manualCode}
            onChange={(e) => {
              setManualCode(e.target.value);
              setError('');
            }}
            placeholder="Enter barcode or SKU (e.g. JWL-GN-22K)"
            className="flex-1 px-3 py-2.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-600"
          />
          <button
            type="submit"
            className="px-4 py-2.5 rounded-lg bg-blue-900 text-white text-sm font-medium hover:bg-blue-800 whitespace-nowrap shrink-0 cursor-pointer"
          >
            Lookup
          </button>
        </form>
        {error && <p className="text-xs text-red-700">{error}</p>}

        <div>
          <p className="text-xs font-semibold text-slate-600 mb-2">Quick simulated scans</p>
          <div className="divide-y divide-slate-100 border border-slate-200 rounded-xl overflow-hidden">
            {products.slice(0, 5).map((product) => (
              <button
                key={product.id}
                type="button"
                onClick={() => {
                  onScanProduct(product);
                  onClose();
                }}
                className="w-full flex items-center justify-between gap-3 px-3.5 py-2.5 text-left hover:bg-slate-50 cursor-pointer"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <ScanBarcode className="w-4 h-4 text-blue-800 shrink-0" />
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-slate-900 truncate">{product.name}</p>
                    <p className="text-xs font-mono text-slate-500">
                      {product.barcode || product.sku}
                    </p>
                  </div>
                </div>
                <span className="text-xs font-mono font-medium text-slate-700 tabular-nums shrink-0">
                  {formatINR(product.sellingPrice)}
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </SheetModal>
  );
};

export interface ToastItem {
  id: number;
  message: string;
  tone?: 'success' | 'warning' | 'info' | 'danger';
}

export const ToastBanner: React.FC<{ toast: ToastItem | null; onDismiss: () => void }> = ({
  toast,
  onDismiss,
}) => {
  if (!toast) return null;
  const styles =
    toast.tone === 'danger'
      ? 'bg-red-900 text-white'
      : toast.tone === 'warning'
      ? 'bg-amber-900 text-white'
      : toast.tone === 'info'
      ? 'bg-slate-900 text-white'
      : 'bg-emerald-900 text-white';

  const Icon =
    toast.tone === 'danger' || toast.tone === 'warning'
      ? AlertTriangle
      : toast.tone === 'info'
      ? Info
      : CheckCircle2;

  return (
    <div className="fixed bottom-20 lg:bottom-6 left-1/2 -translate-x-1/2 z-50 px-4 max-w-md w-full animate-kosh-fade">
      <div className={`${styles} rounded-xl px-4 py-3 shadow-lg flex items-center justify-between gap-3 text-sm`}>
        <div className="flex items-center gap-2.5 min-w-0">
          <Icon className="w-4 h-4 shrink-0" />
          <span className="truncate font-medium">{toast.message}</span>
        </div>
        <button
          type="button"
          onClick={onDismiss}
          className="text-white/80 hover:text-white cursor-pointer shrink-0"
          aria-label="Dismiss notification"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
