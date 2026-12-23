import React, { useState } from 'react';
import { useAppStore } from '../../store/useAppStore';
import { AdjustmentReason } from '../../models/types';
import { formatDateTimeIN } from '../../core/utils/format';
import { ScreenHeader } from '../../components/SharedUI';

const REASON_LABELS: Record<AdjustmentReason, string> = {
  damaged_goods: 'Damaged goods',
  missing_stock: 'Missing / shrinkage',
  manual_correction: 'Manual correction',
  opening_stock: 'Opening stock correction',
};

export const AdjustmentsScreen: React.FC = () => {
  const { db, goBack, adjustStock, effectiveBranchId, getBranchStock } = useAppStore();
  const [branchId, setBranchId] = useState(effectiveBranchId);
  const [productId, setProductId] = useState(db.products[0]?.id ?? 1);
  const currentQty = getBranchStock(productId, branchId);
  const [newQuantity, setNewQuantity] = useState(String(currentQty));
  const [reason, setReason] = useState<AdjustmentReason>('manual_correction');
  const [note, setNote] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    adjustStock({
      branchId,
      productId,
      newQuantity: Math.max(0, Number(newQuantity) || 0),
      reason,
      note,
    });
    setNote('');
  };

  return (
    <div className="min-h-full bg-[#F4F6FA] pb-10">
      <ScreenHeader
        title="Inventory Adjustments"
        subtitle="Every adjustment generates a stock movement log"
        onBack={goBack}
      />
      <div className="p-4 sm:p-6 max-w-4xl mx-auto space-y-5 animate-kosh-fade">
        <form onSubmit={handleSubmit} className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5 space-y-4">
          <h2 className="font-display text-sm font-bold text-slate-900">Record adjustment</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <label className="block">
              <span className="text-xs font-medium text-slate-700">Branch</span>
              <select
                value={branchId}
                onChange={(e) => {
                  const bid = Number(e.target.value);
                  setBranchId(bid);
                  setNewQuantity(String(getBranchStock(productId, bid)));
                }}
                className="mt-1 w-full px-3 py-2.5 rounded-lg border border-slate-300 text-sm bg-white"
              >
                {db.branches.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
              </select>
            </label>
            <label className="block">
              <span className="text-xs font-medium text-slate-700">Product</span>
              <select
                value={productId}
                onChange={(e) => {
                  const pid = Number(e.target.value);
                  setProductId(pid);
                  setNewQuantity(String(getBranchStock(pid, branchId)));
                }}
                className="mt-1 w-full px-3 py-2.5 rounded-lg border border-slate-300 text-sm bg-white"
              >
                {db.products.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} (Current: {getBranchStock(p.id, branchId)})
                  </option>
                ))}
              </select>
            </label>
            <label className="block">
              <span className="text-xs font-medium text-slate-700">Reason</span>
              <select
                value={reason}
                onChange={(e) => setReason(e.target.value as AdjustmentReason)}
                className="mt-1 w-full px-3 py-2.5 rounded-lg border border-slate-300 text-sm bg-white"
              >
                {(Object.keys(REASON_LABELS) as AdjustmentReason[]).map((k) => (
                  <option key={k} value={k}>{REASON_LABELS[k]}</option>
                ))}
              </select>
            </label>
            <label className="block">
              <span className="text-xs font-medium text-slate-700">
                New Quantity <span className="text-slate-400 font-mono">(was {currentQty})</span>
              </span>
              <input
                type="number"
                min={0}
                required
                value={newQuantity}
                onChange={(e) => setNewQuantity(e.target.value)}
                className="mt-1 w-full px-3 py-2.5 rounded-lg border border-slate-300 text-sm font-mono"
              />
            </label>
          </div>
          <label className="block">
            <span className="text-xs font-medium text-slate-700">Notes</span>
            <input
              type="text"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Explain the reason for audit history"
              className="mt-1 w-full px-3 py-2.5 rounded-lg border border-slate-300 text-sm"
            />
          </label>
          <button
            type="submit"
            className="w-full sm:w-auto px-6 py-2.5 rounded-lg bg-blue-900 text-white text-sm font-semibold hover:bg-blue-800 cursor-pointer"
          >
            Apply Stock Adjustment
          </button>
        </form>

        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="px-4 py-3.5 border-b border-slate-100">
            <h3 className="font-display text-sm font-bold text-slate-900">Adjustment history</h3>
          </div>
          <div className="divide-y divide-slate-100">
            {db.stockAdjustments.map((adj) => {
              const p = db.products.find((x) => x.id === adj.productId);
              const b = db.branches.find((x) => x.id === adj.branchId);
              return (
                <div key={adj.id} className="px-4 py-3 flex items-center justify-between gap-3 text-xs">
                  <div className="min-w-0">
                    <p className="font-semibold text-slate-900">
                      {p?.name ?? 'Product'} · <span className="text-slate-500 font-normal">{REASON_LABELS[adj.reason]}</span>
                    </p>
                    <p className="text-slate-500 mt-0.5 truncate">
                      {b?.name} · {adj.note} · {formatDateTimeIN(adj.createdAt)}
                    </p>
                  </div>
                  <div className="text-right font-mono shrink-0">
                    <p className={`font-bold ${adj.delta >= 0 ? 'text-emerald-700' : 'text-red-700'}`}>
                      {adj.delta >= 0 ? `+${adj.delta}` : adj.delta}
                    </p>
                    <p className="text-slate-400">{adj.previousQuantity} → {adj.newQuantity}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
