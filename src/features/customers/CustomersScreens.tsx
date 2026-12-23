import React, { useMemo, useState } from 'react';
import {
  Search,
  Plus,
  Phone,
  MessageCircle,
  ShoppingCart,
  IndianRupee,
  ChevronRight,
  Edit3,
} from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import { formatCompactINR, formatDateIN, formatINR, PAYMENT_METHOD_LABEL } from '../../core/utils/format';
import { ScreenHeader, SheetModal } from '../../components/SharedUI';
import { PaymentMethod } from '../../models/types';

export const CustomersScreen: React.FC = () => {
  const { db, route, navigate, saveCustomer } = useAppStore();
  const [query, setQuery] = useState('');
  const [addOpen, setAddOpen] = useState(Boolean(route.params?.openAdd));
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('Hyderabad');
  const [gstNumber, setGstNumber] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return db.customers.filter(
      (c) =>
        !q ||
        c.name.toLowerCase().includes(q) ||
        c.phone.toLowerCase().includes(q) ||
        c.city.toLowerCase().includes(q)
    );
  }, [db.customers, query]);

  const totalDue = db.customers.reduce((s, c) => s + c.totalOutstanding, 0);

  return (
    <div className="p-4 sm:p-6 max-w-5xl mx-auto space-y-4 animate-kosh-fade">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-xl sm:text-2xl font-bold text-slate-900">Customers</h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            {db.customers.length} accounts · Outstanding{' '}
            <span className="font-mono font-semibold text-red-700">{formatCompactINR(totalDue)}</span>
          </p>
        </div>
        <button
          type="button"
          onClick={() => setAddOpen(true)}
          className="px-3.5 py-2 rounded-lg bg-blue-900 text-white text-xs sm:text-sm font-semibold hover:bg-blue-800 flex items-center gap-1.5 self-start sm:self-auto cursor-pointer"
        >
          <Plus className="w-4 h-4" /> Add Customer
        </button>
      </div>

      <div className="relative">
        <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search customer name, phone or city..."
          className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-white border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-600"
        />
      </div>

      <div className="bg-white border border-slate-200 rounded-xl divide-y divide-slate-100 overflow-hidden">
        {filtered.map((c) => (
          <button
            key={c.id}
            type="button"
            onClick={() => navigate('customer_detail', { customerId: c.id })}
            className="w-full px-4 py-3.5 flex items-center justify-between gap-3 text-left hover:bg-slate-50 cursor-pointer"
          >
            <div className="min-w-0">
              <p className="text-sm font-semibold text-slate-900 truncate">{c.name}</p>
              <p className="text-xs text-slate-500 mt-0.5 truncate">
                {c.phone} · {c.city}
              </p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <div className="text-right font-mono">
                <p className="text-xs text-slate-500 tabular-nums">Bought {formatCompactINR(c.totalPurchases)}</p>
                <p className={`text-xs font-bold tabular-nums ${c.totalOutstanding > 0 ? 'text-red-700' : 'text-emerald-700'}`}>
                  {c.totalOutstanding > 0 ? `Due ${formatINR(c.totalOutstanding)}` : 'Settled'}
                </p>
              </div>
              <ChevronRight className="w-4 h-4 text-slate-400" />
            </div>
          </button>
        ))}
      </div>

      <SheetModal open={addOpen} onClose={() => setAddOpen(false)} title="Add Customer">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            saveCustomer({ name, phone, email, address, city, gstNumber: gstNumber || undefined });
            setName(''); setPhone(''); setEmail(''); setAddress(''); setGstNumber('');
            setAddOpen(false);
          }}
          className="space-y-3"
        >
          <input required value={name} onChange={(e) => setName(e.target.value)} placeholder="Customer / Business Name" className={inp} />
          <input required value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="Phone (+91 ...)" className={inp} />
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email address" className={inp} />
          <input value={address} onChange={(e) => setAddress(e.target.value)} placeholder="Street address" className={inp} />
          <div className="grid grid-cols-2 gap-2.5">
            <input value={city} onChange={(e) => setCity(e.target.value)} placeholder="City" className={inp} />
            <input value={gstNumber} onChange={(e) => setGstNumber(e.target.value.toUpperCase())} placeholder="GSTIN (Optional)" className={`${inp} font-mono`} />
          </div>
          <button type="submit" className="w-full py-3 rounded-xl bg-blue-900 text-white text-sm font-semibold hover:bg-blue-800 cursor-pointer">
            Save Customer
          </button>
        </form>
      </SheetModal>
    </div>
  );
};

export const CustomerDetailScreen: React.FC = () => {
  const { db, route, goBack, navigate, recordCustomerPayment, saveCustomer, notify } = useAppStore();
  const customer = db.customers.find((c) => c.id === Number(route.params?.customerId));
  const [payOpen, setPayOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [payAmount, setPayAmount] = useState('');
  const [payMethod, setPayMethod] = useState<PaymentMethod>('upi');
  const [payRef, setPayRef] = useState('');
  const [eName, setEName] = useState(customer?.name ?? '');
  const [ePhone, setEPhone] = useState(customer?.phone ?? '');
  const [eEmail, setEEmail] = useState(customer?.email ?? '');
  const [eAddr, setEAddr] = useState(customer?.address ?? '');

  if (!customer) return <ScreenHeader title="Customer Not Found" onBack={goBack} />;

  const invoices = db.sales.filter((s) => s.customerId === customer.id);
  const payments = db.customerPayments.filter((p) => p.customerId === customer.id);

  return (
    <div className="min-h-full bg-[#F4F6FA] pb-12">
      <ScreenHeader
        title={customer.name}
        subtitle={customer.city}
        onBack={goBack}
        right={
          <button type="button" onClick={() => setEditOpen(true)} className="p-2 rounded-lg hover:bg-slate-100 text-slate-700 cursor-pointer" aria-label="Edit customer">
            <Edit3 className="w-4 h-4" />
          </button>
        }
      />

      <div className="p-4 sm:p-6 max-w-4xl mx-auto space-y-4 animate-kosh-fade">
        <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-xs text-slate-500">Total Purchases</p>
              <p className="font-mono text-xl font-bold text-slate-900 tabular-nums">{formatINR(customer.totalPurchases)}</p>
            </div>
            <div>
              <p className="text-xs text-slate-500">Outstanding Balance</p>
              <p className={`font-mono text-xl font-bold tabular-nums ${customer.totalOutstanding > 0 ? 'text-red-700' : 'text-emerald-700'}`}>
                {formatINR(customer.totalOutstanding)}
              </p>
            </div>
          </div>

          <div className="text-xs text-slate-600 space-y-1 pt-3 border-t border-slate-100">
            <p>{customer.phone} · {customer.email || 'No email'}</p>
            <p>{customer.address}, {customer.city}</p>
            {customer.gstNumber && <p className="font-mono">GSTIN: {customer.gstNumber}</p>}
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-2">
            <button type="button" onClick={() => notify(`Simulated dialer: ${customer.phone}`, 'info')} className={actionBtn}>
              <Phone className="w-4 h-4" /> Call
            </button>
            <button type="button" onClick={() => notify('Simulated WhatsApp reminder preview (not connected)', 'info')} className={actionBtn}>
              <MessageCircle className="w-4 h-4" /> WhatsApp
            </button>
            <button type="button" onClick={() => navigate('pos')} className={actionBtn}>
              <ShoppingCart className="w-4 h-4" /> Create Sale
            </button>
            <button
              type="button"
              onClick={() => {
                setPayAmount(String(customer.totalOutstanding || ''));
                setPayOpen(true);
              }}
              className="py-2.5 px-3 rounded-lg bg-blue-900 text-white text-xs font-semibold flex items-center justify-center gap-1.5 hover:bg-blue-800 cursor-pointer"
            >
              <IndianRupee className="w-4 h-4" /> Record Payment
            </button>
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="px-4 py-3 border-b border-slate-100">
            <h3 className="font-display text-sm font-bold text-slate-900">Invoices ({invoices.length})</h3>
          </div>
          {invoices.length === 0 ? (
            <p className="p-5 text-xs text-slate-500 text-center">No invoices billed to this customer yet.</p>
          ) : (
            <div className="divide-y divide-slate-100">
              {invoices.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => navigate('sale_detail', { saleId: s.id })}
                  className="w-full px-4 py-3 flex items-center justify-between text-left hover:bg-slate-50 text-xs cursor-pointer"
                >
                  <div>
                    <p className="font-mono font-semibold text-slate-900">{s.invoiceNumber}</p>
                    <p className="text-slate-500">{formatDateIN(s.createdAt)} · {s.status}</p>
                  </div>
                  <span className="font-mono font-bold text-slate-900">{formatINR(s.totalAmount)}</span>
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="px-4 py-3 border-b border-slate-100">
            <h3 className="font-display text-sm font-bold text-slate-900">Payment History ({payments.length})</h3>
          </div>
          {payments.length === 0 ? (
            <p className="p-5 text-xs text-slate-500 text-center">No ledger payments recorded yet.</p>
          ) : (
            <div className="divide-y divide-slate-100">
              {payments.map((p) => (
                <div key={p.id} className="px-4 py-3 flex items-center justify-between text-xs">
                  <div>
                    <p className="font-semibold text-slate-900">{PAYMENT_METHOD_LABEL[p.paymentMethod]} · <span className="font-mono">{p.reference}</span></p>
                    <p className="text-slate-500">{formatDateIN(p.paidAt)} {p.note && `· ${p.note}`}</p>
                  </div>
                  <span className="font-mono font-bold text-emerald-700">{formatINR(p.amount)}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <SheetModal open={payOpen} onClose={() => setPayOpen(false)} title="Record Payment" subtitle={customer.name}>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            recordCustomerPayment(customer.id, Number(payAmount) || 0, payMethod, payRef, 'Ledger collection');
            setPayOpen(false);
          }}
          className="space-y-3"
        >
          <input type="number" min={1} required value={payAmount} onChange={(e) => setPayAmount(e.target.value)} placeholder="Amount (₹)" className={`${inp} font-mono`} />
          <select value={payMethod} onChange={(e) => setPayMethod(e.target.value as PaymentMethod)} className={inp}>
            {(Object.keys(PAYMENT_METHOD_LABEL) as PaymentMethod[]).map((m) => (
              <option key={m} value={m}>{PAYMENT_METHOD_LABEL[m]}</option>
            ))}
          </select>
          <input value={payRef} onChange={(e) => setPayRef(e.target.value)} placeholder="Reference / UTR (optional)" className={`${inp} font-mono`} />
          <button type="submit" className="w-full py-3 rounded-xl bg-emerald-700 text-white text-sm font-semibold hover:bg-emerald-800 cursor-pointer">
            Save Payment
          </button>
        </form>
      </SheetModal>

      <SheetModal open={editOpen} onClose={() => setEditOpen(false)} title="Edit Customer">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            saveCustomer({
              id: customer.id,
              name: eName,
              phone: ePhone,
              email: eEmail,
              address: eAddr,
              city: customer.city,
              gstNumber: customer.gstNumber,
            });
            setEditOpen(false);
          }}
          className="space-y-3"
        >
          <input required value={eName} onChange={(e) => setEName(e.target.value)} className={inp} />
          <input required value={ePhone} onChange={(e) => setEPhone(e.target.value)} className={inp} />
          <input value={eEmail} onChange={(e) => setEEmail(e.target.value)} className={inp} />
          <input value={eAddr} onChange={(e) => setEAddr(e.target.value)} className={inp} />
          <button type="submit" className="w-full py-3 rounded-xl bg-blue-900 text-white text-sm font-semibold cursor-pointer">
            Save Changes
          </button>
        </form>
      </SheetModal>
    </div>
  );
};

const inp = 'w-full px-3 py-2.5 rounded-lg border border-slate-300 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-600';
const actionBtn = 'py-2.5 px-3 rounded-lg bg-slate-100 text-slate-800 text-xs font-semibold flex items-center justify-center gap-1.5 hover:bg-slate-200 cursor-pointer';
