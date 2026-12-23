import React, { useState } from 'react';
import { Plus, ChevronRight, ArrowRight, CheckCircle2, Truck, XCircle } from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import { formatDateTimeIN, TRANSFER_STATUS_LABEL } from '../../core/utils/format';
import { ScreenHeader } from '../../components/SharedUI';

export const TransfersScreen: React.FC = () => {
  const { db, goBack, navigate } = useAppStore();

  return (
    <div className="min-h-full bg-[#F4F6FA] pb-10">
      <ScreenHeader
        title="Stock Transfers"
        subtitle="Destination stock updates strictly on Receipt"
        onBack={goBack}
        right={
          <button
            type="button"
            onClick={() => navigate('transfer_form')}
            className="px-3 py-1.5 rounded-lg bg-blue-900 text-white text-xs font-semibold flex items-center gap-1 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" /> New
          </button>
        }
      />

      <div className="p-4 sm:p-6 max-w-4xl mx-auto animate-kosh-fade">
        <div className="bg-white border border-slate-200 rounded-xl divide-y divide-slate-100 overflow-hidden">
          {db.transfers.map((tr) => {
            const src = db.branches.find((b) => b.id === tr.sourceBranchId);
            const dst = db.branches.find((b) => b.id === tr.destinationBranchId);
            const st = TRANSFER_STATUS_LABEL[tr.status];
            return (
              <button
                key={tr.id}
                type="button"
                onClick={() => navigate('transfer_detail', { transferId: tr.id })}
                className="w-full px-4 py-3.5 flex items-center justify-between gap-3 text-left hover:bg-slate-50 cursor-pointer"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
                    <span className="font-mono">{tr.reference}</span>
                    <span className={`text-xs font-semibold ${st.textClass}`}>· {st.label}</span>
                  </div>
                  <p className="text-xs text-slate-600 mt-1 flex items-center gap-1.5 truncate">
                    <span>{src?.name}</span>
                    <ArrowRight className="w-3 h-3 text-slate-400 shrink-0" />
                    <span>{dst?.name}</span>
                  </p>
                  <p className="text-[11px] text-slate-400 mt-0.5">
                    {tr.items.reduce((s, i) => s + i.quantity, 0)} total units · {formatDateTimeIN(tr.createdAt)}
                  </p>
                </div>
                <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export const TransferFormScreen: React.FC = () => {
  const { db, route, goBack, createTransfer, getBranchStock, navigate } = useAppStore();
  const initialProductId = route.params?.productId ? Number(route.params.productId) : db.products[0]?.id ?? 1;

  const [sourceBranchId, setSourceBranchId] = useState(db.branches[2]?.id ?? db.branches[0]?.id ?? 1);
  const [destinationBranchId, setDestinationBranchId] = useState(db.branches[1]?.id ?? db.branches[0]?.id ?? 2);
  const [productId, setProductId] = useState(initialProductId);
  const [quantity, setQuantity] = useState('2');
  const [notes, setNotes] = useState('');

  const availableSource = getBranchStock(productId, sourceBranchId);

  const handleSubmit = (asDraft: boolean) => {
    const qty = Math.max(1, Number(quantity) || 1);
    const created = createTransfer({
      sourceBranchId,
      destinationBranchId,
      items: [{ productId, quantity: qty }],
      notes,
      asDraft,
    });
    if (created) {
      navigate('transfer_detail', { transferId: created.id }, false);
    }
  };

  return (
    <div className="min-h-full bg-[#F4F6FA] pb-12">
      <ScreenHeader
        title="New Stock Transfer"
        subtitle="Creates request without incrementing destination stock"
        onBack={goBack}
      />
      <div className="p-4 sm:p-6 max-w-2xl mx-auto space-y-4 animate-kosh-fade">
        <div className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <label className="block">
              <span className="text-xs font-medium text-slate-700">Source Branch</span>
              <select value={sourceBranchId} onChange={(e) => setSourceBranchId(Number(e.target.value))} className={inp}>
                {db.branches.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
              </select>
            </label>
            <label className="block">
              <span className="text-xs font-medium text-slate-700">Destination Branch</span>
              <select value={destinationBranchId} onChange={(e) => setDestinationBranchId(Number(e.target.value))} className={inp}>
                {db.branches.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
              </select>
            </label>
          </div>

          <label className="block">
            <span className="text-xs font-medium text-slate-700">Product</span>
            <select value={productId} onChange={(e) => setProductId(Number(e.target.value))} className={inp}>
              {db.products.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} (Source avail: {getBranchStock(p.id, sourceBranchId)})
                </option>
              ))}
            </select>
          </label>

          <label className="block">
            <span className="text-xs font-medium text-slate-700">
              Transfer Quantity <span className="text-slate-400 font-mono">(Available at source: {availableSource})</span>
            </span>
            <input
              type="number"
              min={1}
              max={Math.max(1, availableSource)}
              value={quantity}
              onChange={(e) => setQuantity(e.target.value)}
              className={`${inp} font-mono`}
            />
          </label>

          <label className="block">
            <span className="text-xs font-medium text-slate-700">Notes</span>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Reason for transfer or dispatch instructions"
              className={inp}
            />
          </label>

          <p className="text-xs text-slate-500 bg-slate-50 border border-slate-200 rounded-lg p-3">
            Note: Source stock is deducted only when dispatched. Destination stock increases only when marked received.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => handleSubmit(true)}
            className="py-3 rounded-xl bg-white border border-slate-300 text-slate-700 text-sm font-medium hover:bg-slate-50 cursor-pointer"
          >
            Save as Draft
          </button>
          <button
            type="button"
            onClick={() => handleSubmit(false)}
            className="py-3 rounded-xl bg-blue-900 text-white text-sm font-semibold hover:bg-blue-800 cursor-pointer"
          >
            Submit Request
          </button>
        </div>
      </div>
    </div>
  );
};

export const TransferDetailScreen: React.FC = () => {
  const { db, route, goBack, transitionTransfer } = useAppStore();
  const tr = db.transfers.find((t) => t.id === Number(route.params?.transferId));
  if (!tr) return <ScreenHeader title="Transfer Not Found" onBack={goBack} />;

  const src = db.branches.find((b) => b.id === tr.sourceBranchId);
  const dst = db.branches.find((b) => b.id === tr.destinationBranchId);
  const st = TRANSFER_STATUS_LABEL[tr.status];

  return (
    <div className="min-h-full bg-[#F4F6FA] pb-12">
      <ScreenHeader title={tr.reference} subtitle={`Status: ${st.label}`} onBack={goBack} />
      <div className="p-4 sm:p-6 max-w-3xl mx-auto space-y-4 animate-kosh-fade">
        <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
          <div className="flex items-center justify-between gap-2 pb-4 border-b border-slate-100">
            <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
              <span>{src?.name}</span>
              <ArrowRight className="w-4 h-4 text-slate-400" />
              <span>{dst?.name}</span>
            </div>
            <span className={`text-xs font-bold ${st.textClass}`}>{st.label}</span>
          </div>

          <div className="divide-y divide-slate-100">
            {tr.items.map((item) => (
              <div key={item.productId} className="py-2.5 flex justify-between text-sm">
                <div>
                  <p className="font-medium text-slate-900">{item.productName}</p>
                  <p className="text-xs font-mono text-slate-500">{item.sku}</p>
                </div>
                <span className="font-mono font-bold text-slate-900">{item.quantity} units</span>
              </div>
            ))}
          </div>

          {tr.notes && <p className="text-xs text-slate-600 pt-2 border-t border-slate-100">{tr.notes}</p>}
        </div>

        {/* Workflow Actions */}
        <div className="flex flex-wrap gap-2.5">
          {tr.status === 'draft' && (
            <button type="button" onClick={() => transitionTransfer(tr.id, 'pending')} className={primaryBtn}>
              Submit for Approval
            </button>
          )}
          {tr.status === 'pending' && (
            <>
              <button type="button" onClick={() => transitionTransfer(tr.id, 'approved')} className={primaryBtn}>
                <CheckCircle2 className="w-4 h-4" /> Approve
              </button>
              <button type="button" onClick={() => transitionTransfer(tr.id, 'rejected')} className={dangerBtn}>
                <XCircle className="w-4 h-4" /> Reject
              </button>
            </>
          )}
          {tr.status === 'approved' && (
            <button type="button" onClick={() => transitionTransfer(tr.id, 'in_transit')} className={primaryBtn}>
              <Truck className="w-4 h-4" /> Dispatch from Source
            </button>
          )}
          {tr.status === 'in_transit' && (
            <button
              type="button"
              onClick={() => transitionTransfer(tr.id, 'received')}
              className="flex-1 py-3 px-4 rounded-xl bg-emerald-700 text-white text-sm font-semibold hover:bg-emerald-800 flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <CheckCircle2 className="w-4 h-4" /> Mark Received (Add to Destination)
            </button>
          )}
          {(tr.status === 'draft' || tr.status === 'pending' || tr.status === 'approved') && (
            <button type="button" onClick={() => transitionTransfer(tr.id, 'cancelled')} className={neutralBtn}>
              Cancel
            </button>
          )}
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <h3 className="font-display text-sm font-bold text-slate-900 mb-3">Status History</h3>
          <div className="space-y-3">
            {tr.history.map((h, i) => (
              <div key={i} className="text-xs border-b border-slate-100 pb-2.5 last:border-b-0 last:pb-0">
                <p className="font-semibold text-slate-900 capitalize">
                  {h.status.replace(/_/g, ' ')} · <span className="font-normal text-slate-500">{h.actor}</span>
                </p>
                <p className="text-slate-600 mt-0.5">{h.note}</p>
                <p className="text-[11px] text-slate-400 mt-0.5">{formatDateTimeIN(h.timestamp)}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

const inp = 'mt-1 w-full px-3 py-2.5 rounded-lg border border-slate-300 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-600';
const primaryBtn = 'flex-1 py-3 px-4 rounded-xl bg-blue-900 text-white text-sm font-semibold hover:bg-blue-800 flex items-center justify-center gap-1.5 cursor-pointer';
const dangerBtn = 'flex-1 py-3 px-4 rounded-xl bg-white border border-red-200 text-red-700 text-sm font-semibold hover:bg-red-50 flex items-center justify-center gap-1.5 cursor-pointer';
const neutralBtn = 'py-3 px-4 rounded-xl bg-white border border-slate-300 text-slate-700 text-sm font-medium hover:bg-slate-50 cursor-pointer';
