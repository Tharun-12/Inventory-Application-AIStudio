import React, { useState } from 'react';
import { Plus, ChevronRight, IndianRupee } from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import { formatCompactINR, formatDateIN, formatINR, PAYMENT_METHOD_LABEL } from '../../core/utils/format';
import { ScreenHeader, SheetModal } from '../../components/SharedUI';
import { PaymentMethod } from '../../models/types';

export const SuppliersScreen: React.FC = () => {
  const { db, goBack, navigate, saveSupplier } = useAppStore();
  const [open, setOpen] = useState(false);
  const [name, setName] = useState('');
  const [contactPerson, setContactPerson] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [address, setAddress] = useState('');
  const [gstNumber, setGstNumber] = useState('');

  return (
    <div className="min-h-full bg-[#F4F6FA] pb-10">
      <ScreenHeader
        title="Suppliers"
        subtitle={`${db.suppliers.length} vendor accounts`}
        onBack={goBack}
        right={
          <button type="button" onClick={() => setOpen(true)} className="px-3 py-1.5 rounded-lg bg-blue-900 text-white text-xs font-semibold flex items-center gap-1 cursor-pointer">
            <Plus className="w-3.5 h-3.5" /> Add
          </button>
        }
      />
      <div className="p-4 sm:p-6 max-w-4xl mx-auto animate-kosh-fade">
        <div className="bg-white border border-slate-200 rounded-xl divide-y divide-slate-100 overflow-hidden">
          {db.suppliers.map((sup) => (
            <button
              key={sup.id}
              type="button"
              onClick={() => navigate('supplier_detail', { supplierId: sup.id })}
              className="w-full px-4 py-3.5 flex items-center justify-between gap-3 text-left hover:bg-slate-50 cursor-pointer"
            >
              <div className="min-w-0">
                <p className="text-sm font-semibold text-slate-900 truncate">{sup.name}</p>
                <p className="text-xs text-slate-500 mt-0.5 truncate">{sup.contactPerson} · {sup.phone}</p>
              </div>
              <div className="flex items-center gap-2 shrink-0 font-mono text-right">
                <div>
                  <p className="text-xs text-slate-500">{formatCompactINR(sup.totalPurchases)}</p>
                  <p className={`text-xs font-bold ${sup.outstandingAmount > 0 ? 'text-amber-700' : 'text-emerald-700'}`}>
                    {sup.outstandingAmount > 0 ? `Pay ${formatINR(sup.outstandingAmount)}` : 'Settled'}
                  </p>
                </div>
                <ChevronRight className="w-4 h-4 text-slate-400" />
              </div>
            </button>
          ))}
        </div>
      </div>

      <SheetModal open={open} onClose={() => setOpen(false)} title="Add Supplier">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            saveSupplier({ name, contactPerson, phone, email, address, gstNumber: gstNumber || undefined });
            setName(''); setContactPerson(''); setPhone(''); setEmail(''); setAddress(''); setGstNumber('');
            setOpen(false);
          }}
          className="space-y-3"
        >
          <input required value={name} onChange={(e) => setName(e.target.value)} placeholder="Supplier Business Name" className={inp} />
          <input required value={contactPerson} onChange={(e) => setContactPerson(e.target.value)} placeholder="Contact Person" className={inp} />
          <input required value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="Phone" className={inp} />
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email" className={inp} />
          <input value={address} onChange={(e) => setAddress(e.target.value)} placeholder="Address" className={inp} />
          <input value={gstNumber} onChange={(e) => setGstNumber(e.target.value.toUpperCase())} placeholder="GSTIN (Optional)" className={`${inp} font-mono`} />
          <button type="submit" className="w-full py-3 rounded-xl bg-blue-900 text-white text-sm font-semibold cursor-pointer">
            Save Supplier
          </button>
        </form>
      </SheetModal>
    </div>
  );
};

export const SupplierDetailScreen: React.FC = () => {
  const { db, route, goBack, navigate, recordSupplierPayment } = useAppStore();
  const sup = db.suppliers.find((s) => s.id === Number(route.params?.supplierId));
  const [payOpen, setPayOpen] = useState(false);
  const [amt, setAmt] = useState('');
  const [method, setMethod] = useState<PaymentMethod>('bank_transfer');
  const [ref, setRef] = useState('');

  if (!sup) return <ScreenHeader title="Supplier Not Found" onBack={goBack} />;

  const orders = db.purchases.filter((p) => p.supplierId === sup.id);
  const pays = db.supplierPayments.filter((p) => p.supplierId === sup.id);

  return (
    <div className="min-h-full bg-[#F4F6FA] pb-12">
      <ScreenHeader title={sup.name} subtitle={sup.contactPerson} onBack={goBack} />
      <div className="p-4 sm:p-6 max-w-4xl mx-auto space-y-4 animate-kosh-fade">
        <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-xs text-slate-500">Total Purchases</p>
              <p className="font-mono text-xl font-bold text-slate-900">{formatINR(sup.totalPurchases)}</p>
            </div>
            <div>
              <p className="text-xs text-slate-500">Outstanding Payable</p>
              <p className={`font-mono text-xl font-bold ${sup.outstandingAmount > 0 ? 'text-amber-700' : 'text-emerald-700'}`}>
                {formatINR(sup.outstandingAmount)}
              </p>
            </div>
          </div>
          <p className="text-xs text-slate-600 pt-3 border-t border-slate-100">
            {sup.phone} · {sup.email} · {sup.address}
            {sup.gstNumber && <span className="font-mono block mt-1">GSTIN: {sup.gstNumber}</span>}
          </p>
          <button
            type="button"
            onClick={() => {
              setAmt(String(sup.outstandingAmount || ''));
              setPayOpen(true);
            }}
            className="px-4 py-2.5 rounded-lg bg-blue-900 text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
          >
            <IndianRupee className="w-4 h-4" /> Record Supplier Payment
          </button>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="px-4 py-3 border-b border-slate-100">
            <h3 className="font-display text-sm font-bold text-slate-900">Purchase History ({orders.length})</h3>
          </div>
          <div className="divide-y divide-slate-100">
            {orders.map((po) => (
              <button key={po.id} type="button" onClick={() => navigate('purchase_detail', { purchaseId: po.id })} className="w-full px-4 py-3 flex justify-between text-xs hover:bg-slate-50 text-left cursor-pointer">
                <div>
                  <p className="font-mono font-semibold text-slate-900">{po.purchaseNumber}</p>
                  <p className="text-slate-500">{formatDateIN(po.createdAt)} · {po.status}</p>
                </div>
                <span className="font-mono font-bold text-slate-900">{formatINR(po.totalAmount)}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="px-4 py-3 border-b border-slate-100">
            <h3 className="font-display text-sm font-bold text-slate-900">Payments Sent ({pays.length})</h3>
          </div>
          <div className="divide-y divide-slate-100">
            {pays.map((p) => (
              <div key={p.id} className="px-4 py-3 flex justify-between text-xs">
                <div>
                  <p className="font-semibold text-slate-900">{PAYMENT_METHOD_LABEL[p.paymentMethod]} · <span className="font-mono">{p.reference}</span></p>
                  <p className="text-slate-500">{formatDateIN(p.paidAt)}</p>
                </div>
                <span className="font-mono font-bold text-emerald-700">{formatINR(p.amount)}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <SheetModal open={payOpen} onClose={() => setPayOpen(false)} title="Record Supplier Payment" subtitle={sup.name}>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            recordSupplierPayment(sup.id, Number(amt) || 0, method, ref);
            setPayOpen(false);
          }}
          className="space-y-3"
        >
          <input type="number" min={1} required value={amt} onChange={(e) => setAmt(e.target.value)} placeholder="Amount (₹)" className={`${inp} font-mono`} />
          <select value={method} onChange={(e) => setMethod(e.target.value as PaymentMethod)} className={inp}>
            {(Object.keys(PAYMENT_METHOD_LABEL) as PaymentMethod[]).map((m) => (
              <option key={m} value={m}>{PAYMENT_METHOD_LABEL[m]}</option>
            ))}
          </select>
          <input value={ref} onChange={(e) => setRef(e.target.value)} placeholder="UTR / NEFT reference" className={`${inp} font-mono`} />
          <button type="submit" className="w-full py-3 rounded-xl bg-blue-900 text-white text-sm font-semibold cursor-pointer">
            Save Payment
          </button>
        </form>
      </SheetModal>
    </div>
  );
};

const inp = 'w-full px-3 py-2.5 rounded-lg border border-slate-300 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-600';
