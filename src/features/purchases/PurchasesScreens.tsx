import React, { useState } from 'react';
import { Plus, ChevronRight, CheckCircle2, Trash2 } from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import { formatCompactINR, formatDateIN, formatINR, PAYMENT_METHOD_LABEL } from '../../core/utils/format';
import { MetricTile, ScreenHeader } from '../../components/SharedUI';
import { PaymentMethod } from '../../models/types';

export const PurchasesScreen: React.FC = () => {
  const { db, goBack, navigate } = useAppStore();
  const totalValue = db.purchases.reduce((s, p) => s + p.totalAmount, 0);
  const payables = db.purchases.reduce((s, p) => s + p.outstandingAmount, 0);
  const pendingCount = db.purchases.filter((p) => p.status === 'pending' || p.status === 'ordered').length;

  return (
    <div className="min-h-full bg-[#F4F6FA] pb-10">
      <ScreenHeader
        title="Purchases"
        subtitle={`${db.purchases.length} purchase orders`}
        onBack={goBack}
        right={
          <button
            type="button"
            onClick={() => navigate('purchase_form')}
            className="px-3 py-1.5 rounded-lg bg-blue-900 text-white text-xs font-semibold flex items-center gap-1 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" /> Add
          </button>
        }
      />
      <div className="p-4 sm:p-6 max-w-5xl mx-auto space-y-4 animate-kosh-fade">
        <div className="grid grid-cols-3 gap-3">
          <MetricTile label="Total purchases" value={formatCompactINR(totalValue)} />
          <MetricTile label="Supplier payables" value={formatCompactINR(payables)} tone={payables > 0 ? 'warning' : 'success'} />
          <MetricTile label="Pending receipt" value={String(pendingCount)} tone={pendingCount > 0 ? 'accent' : 'default'} />
        </div>

        <div className="bg-white border border-slate-200 rounded-xl divide-y divide-slate-100 overflow-hidden">
          {db.purchases.map((po) => {
            const branch = db.branches.find((b) => b.id === po.branchId);
            return (
              <button
                key={po.id}
                type="button"
                onClick={() => navigate('purchase_detail', { purchaseId: po.id })}
                className="w-full px-4 py-3.5 flex items-center justify-between gap-3 text-left hover:bg-slate-50 cursor-pointer"
              >
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-slate-900 truncate">
                    {po.supplierName} · <span className="font-mono font-normal text-slate-500">{po.purchaseNumber}</span>
                  </p>
                  <p className="text-xs text-slate-500 mt-0.5 truncate">
                    {branch?.name} · {formatDateIN(po.createdAt)} ·{' '}
                    <span className={`font-semibold capitalize ${po.status === 'received' ? 'text-emerald-700' : 'text-amber-700'}`}>
                      {po.status}
                    </span>
                  </p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <span className="font-mono text-sm font-bold text-slate-900 tabular-nums">{formatINR(po.totalAmount)}</span>
                  <ChevronRight className="w-4 h-4 text-slate-400" />
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export const PurchaseFormScreen: React.FC = () => {
  const { db, goBack, createPurchase, effectiveBranchId, navigate } = useAppStore();
  const [branchId, setBranchId] = useState(effectiveBranchId);
  const [supplierId, setSupplierId] = useState(db.suppliers[0]?.id ?? 1);
  const [items, setItems] = useState([
    {
      productId: db.products[0]?.id ?? 1,
      quantity: 5,
      purchasePrice: db.products[0]?.purchasePrice ?? 1000,
      taxPercentage: db.products[0]?.taxPercentage ?? 18,
    },
  ]);
  const [discount, setDiscount] = useState('0');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('bank_transfer');
  const [paidAmount, setPaidAmount] = useState('0');
  const [markReceivedNow, setMarkReceivedNow] = useState(false);
  const [note, setNote] = useState('');

  const subtotal = items.reduce((s, i) => s + i.quantity * i.purchasePrice, 0);
  const tax = items.reduce((s, i) => s + Math.round((i.quantity * i.purchasePrice * i.taxPercentage) / 100), 0);
  const grandTotal = Math.max(0, subtotal - (Number(discount) || 0) + tax);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const po = createPurchase({
      branchId,
      supplierId,
      items,
      discount: Number(discount) || 0,
      paymentMethod,
      paidAmount: Number(paidAmount) || 0,
      markReceivedNow,
      note,
    });
    navigate('purchase_detail', { purchaseId: po.id }, false);
  };

  return (
    <div className="min-h-full bg-[#F4F6FA] pb-12">
      <ScreenHeader title="New Purchase Order" onBack={goBack} />
      <form onSubmit={handleSubmit} className="p-4 sm:p-6 max-w-3xl mx-auto space-y-4 animate-kosh-fade">
        <div className="bg-white border border-slate-200 rounded-xl p-4 grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <label className="block">
            <span className="text-xs font-medium text-slate-700">Supplier</span>
            <select value={supplierId} onChange={(e) => setSupplierId(Number(e.target.value))} className="mt-1 w-full px-3 py-2.5 rounded-lg border border-slate-300 text-sm bg-white">
              {db.suppliers.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
            </select>
          </label>
          <label className="block">
            <span className="text-xs font-medium text-slate-700">Receiving Branch</span>
            <select value={branchId} onChange={(e) => setBranchId(Number(e.target.value))} className="mt-1 w-full px-3 py-2.5 rounded-lg border border-slate-300 text-sm bg-white">
              {db.branches.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
            </select>
          </label>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-sm font-bold text-slate-900">Purchase items</h2>
            <button
              type="button"
              onClick={() =>
                setItems((prev) => [
                  ...prev,
                  {
                    productId: db.products[0]?.id ?? 1,
                    quantity: 1,
                    purchasePrice: db.products[0]?.purchasePrice ?? 1000,
                    taxPercentage: db.products[0]?.taxPercentage ?? 18,
                  },
                ])
              }
              className="text-xs font-semibold text-blue-800 hover:underline cursor-pointer"
            >
              + Add row
            </button>
          </div>

          {items.map((row, idx) => (
            <div key={idx} className="grid grid-cols-12 gap-2 items-end pt-2 border-t border-slate-100 first:border-t-0 first:pt-0">
              <div className="col-span-12 sm:col-span-5">
                <label className="text-[11px] text-slate-500">Product</label>
                <select
                  value={row.productId}
                  onChange={(e) => {
                    const pid = Number(e.target.value);
                    const p = db.products.find((x) => x.id === pid);
                    setItems((prev) =>
                      prev.map((it, i) =>
                        i === idx
                          ? { ...it, productId: pid, purchasePrice: p?.purchasePrice ?? 0, taxPercentage: p?.taxPercentage ?? 0 }
                          : it
                      )
                    );
                  }}
                  className="w-full px-2.5 py-2 rounded-lg border border-slate-300 text-xs bg-white"
                >
                  {db.products.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
                </select>
              </div>
              <div className="col-span-4 sm:col-span-2">
                <label className="text-[11px] text-slate-500">Qty</label>
                <input
                  type="number"
                  min={1}
                  value={row.quantity}
                  onChange={(e) =>
                    setItems((prev) =>
                      prev.map((it, i) => (i === idx ? { ...it, quantity: Math.max(1, Number(e.target.value) || 1) } : it))
                    )
                  }
                  className="w-full px-2.5 py-2 rounded-lg border border-slate-300 text-xs font-mono"
                />
              </div>
              <div className="col-span-6 sm:col-span-4">
                <label className="text-[11px] text-slate-500">Unit Cost (₹)</label>
                <input
                  type="number"
                  min={0}
                  value={row.purchasePrice}
                  onChange={(e) =>
                    setItems((prev) =>
                      prev.map((it, i) => (i === idx ? { ...it, purchasePrice: Number(e.target.value) || 0 } : it))
                    )
                  }
                  className="w-full px-2.5 py-2 rounded-lg border border-slate-300 text-xs font-mono"
                />
              </div>
              <div className="col-span-2 sm:col-span-1 flex justify-end">
                {items.length > 1 && (
                  <button
                    type="button"
                    onClick={() => setItems((prev) => prev.filter((_, i) => i !== idx))}
                    className="p-2 text-red-600 hover:bg-red-50 rounded-lg cursor-pointer"
                    aria-label="Remove item"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <label className="block">
              <span className="text-xs font-medium text-slate-700">Discount (₹)</span>
              <input type="number" min={0} value={discount} onChange={(e) => setDiscount(e.target.value)} className="mt-1 w-full px-3 py-2 rounded-lg border border-slate-300 text-sm font-mono" />
            </label>
            <label className="block">
              <span className="text-xs font-medium text-slate-700">Paid Amount (₹)</span>
              <input type="number" min={0} max={grandTotal} value={paidAmount} onChange={(e) => setPaidAmount(e.target.value)} className="mt-1 w-full px-3 py-2 rounded-lg border border-slate-300 text-sm font-mono" />
            </label>
            <label className="block">
              <span className="text-xs font-medium text-slate-700">Payment Method</span>
              <select value={paymentMethod} onChange={(e) => setPaymentMethod(e.target.value as PaymentMethod)} className="mt-1 w-full px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white">
                {(Object.keys(PAYMENT_METHOD_LABEL) as PaymentMethod[]).map((m) => (
                  <option key={m} value={m}>{PAYMENT_METHOD_LABEL[m]}</option>
                ))}
              </select>
            </label>
          </div>
          <label className="flex items-center gap-2.5 text-sm text-slate-800 pt-1 cursor-pointer">
            <input
              type="checkbox"
              checked={markReceivedNow}
              onChange={(e) => setMarkReceivedNow(e.target.checked)}
              className="rounded border-slate-300 text-blue-900 focus:ring-blue-600"
            />
            <span>Mark as received immediately (updates branch inventory right away)</span>
          </label>
          <input
            type="text"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Delivery notes (optional)"
            className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
          />
          <div className="flex justify-between pt-2 border-t border-slate-100 text-sm font-bold">
            <span>Total PO Value (incl. GST)</span>
            <span className="font-mono tabular-nums">{formatINR(grandTotal)}</span>
          </div>
        </div>

        <button
          type="submit"
          className="w-full py-3.5 rounded-xl bg-blue-900 text-white text-sm font-semibold hover:bg-blue-800 cursor-pointer"
        >
          Save Purchase Order
        </button>
      </form>
    </div>
  );
};

export const PurchaseDetailScreen: React.FC = () => {
  const { db, route, goBack, markPurchaseReceived } = useAppStore();
  const po = db.purchases.find((p) => p.id === Number(route.params?.purchaseId));
  if (!po) return <ScreenHeader title="Purchase Not Found" onBack={goBack} />;
  const branch = db.branches.find((b) => b.id === po.branchId);

  return (
    <div className="min-h-full bg-[#F4F6FA] pb-12">
      <ScreenHeader title={po.purchaseNumber} subtitle={`Status: ${po.status}`} onBack={goBack} />
      <div className="p-4 sm:p-6 max-w-3xl mx-auto space-y-4 animate-kosh-fade">
        <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
          <div className="flex items-start justify-between border-b border-slate-100 pb-4">
            <div>
              <h2 className="font-display text-lg font-bold text-slate-900">{po.supplierName}</h2>
              <p className="text-xs text-slate-500">To: {branch?.name}</p>
            </div>
            <span className={`text-xs font-semibold capitalize ${po.status === 'received' ? 'text-emerald-700' : 'text-amber-700'}`}>
              {po.status}
            </span>
          </div>

          <div className="divide-y divide-slate-100">
            {po.items.map((it, idx) => (
              <div key={idx} className="py-3 flex justify-between text-sm">
                <div>
                  <p className="font-medium text-slate-900">{it.productName}</p>
                  <p className="text-xs text-slate-500 font-mono">
                    {it.quantity} × {formatINR(it.purchasePrice)} · Tax {formatINR(it.taxAmount)}
                  </p>
                </div>
                <span className="font-mono font-semibold">{formatINR(it.lineTotal)}</span>
              </div>
            ))}
          </div>

          <div className="pt-3 border-t border-slate-200 space-y-1.5 text-sm">
            <div className="flex justify-between font-bold">
              <span>Grand Total</span>
              <span className="font-mono">{formatINR(po.totalAmount)}</span>
            </div>
            <div className="flex justify-between text-emerald-700">
              <span>Paid ({PAYMENT_METHOD_LABEL[po.paymentMethod]})</span>
              <span className="font-mono">{formatINR(po.paidAmount)}</span>
            </div>
            <div className="flex justify-between text-amber-700">
              <span>Outstanding Payable</span>
              <span className="font-mono">{formatINR(po.outstandingAmount)}</span>
            </div>
          </div>
        </div>

        {po.status === 'pending' && (
          <button
            type="button"
            onClick={() => markPurchaseReceived(po.id)}
            className="w-full py-3.5 rounded-xl bg-emerald-700 text-white text-sm font-semibold hover:bg-emerald-800 flex items-center justify-center gap-2 cursor-pointer"
          >
            <CheckCircle2 className="w-4 h-4" /> Mark Received & Update Inventory
          </button>
        )}
      </div>
    </div>
  );
};
