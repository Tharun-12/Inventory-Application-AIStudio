import React, { useState } from 'react';
import { Plus } from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import { formatCompactINR, formatDateIN, formatINR, PAYMENT_METHOD_LABEL } from '../../core/utils/format';
import { MetricTile, ScreenHeader, SheetModal } from '../../components/SharedUI';
import { ExpenseCategory, PaymentMethod } from '../../models/types';

const CATEGORIES: ExpenseCategory[] = [
  'Rent',
  'Electricity & Utilities',
  'Salaries',
  'Transport & Logistics',
  'Packaging',
  'Marketing',
  'Maintenance',
  'Miscellaneous',
];

export const ExpensesScreen: React.FC = () => {
  const { db, goBack, addExpense, effectiveBranchId, selectedBranchId } = useAppStore();
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<ExpenseCategory>('Rent');
  const [amount, setAmount] = useState('');
  const [branchId, setBranchId] = useState(effectiveBranchId);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('upi');
  const [expenseDate, setExpenseDate] = useState(new Date().toISOString().slice(0, 10));
  const [notes, setNotes] = useState('');

  const filtered = db.expenses.filter((e) => selectedBranchId === 'all' || e.branchId === selectedBranchId);
  const total = filtered.reduce((s, e) => s + e.amount, 0);

  return (
    <div className="min-h-full bg-[#F4F6FA] pb-10">
      <ScreenHeader
        title="Expenses"
        subtitle={`${filtered.length} recorded entries`}
        onBack={goBack}
        right={
          <button type="button" onClick={() => setOpen(true)} className="px-3 py-1.5 rounded-lg bg-blue-900 text-white text-xs font-semibold flex items-center gap-1 cursor-pointer">
            <Plus className="w-3.5 h-3.5" /> Add
          </button>
        }
      />

      <div className="p-4 sm:p-6 max-w-4xl mx-auto space-y-4 animate-kosh-fade">
        <div className="grid grid-cols-2 gap-3">
          <MetricTile label="Total operating expenses" value={formatCompactINR(total)} tone="warning" />
          <MetricTile label="Entries logged" value={String(filtered.length)} />
        </div>

        <div className="bg-white border border-slate-200 rounded-xl divide-y divide-slate-100 overflow-hidden">
          {filtered.map((exp) => {
            const b = db.branches.find((x) => x.id === exp.branchId);
            return (
              <div key={exp.id} className="px-4 py-3.5 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-slate-900 truncate">{exp.title}</p>
                  <p className="text-xs text-slate-500 mt-0.5 truncate">
                    {exp.category} · {b?.name} · {formatDateIN(exp.expenseDate)} · {PAYMENT_METHOD_LABEL[exp.paymentMethod]}
                  </p>
                </div>
                <span className="font-mono text-sm font-bold text-slate-900 tabular-nums shrink-0">
                  {formatINR(exp.amount)}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      <SheetModal open={open} onClose={() => setOpen(false)} title="Record Expense">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            addExpense({
              branchId,
              category,
              title,
              amount: Number(amount) || 0,
              paymentMethod,
              expenseDate: new Date(expenseDate).toISOString(),
              notes,
            });
            setTitle(''); setAmount(''); setNotes('');
            setOpen(false);
          }}
          className="space-y-3"
        >
          <input required value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Expense title" className={inp} />
          <select value={category} onChange={(e) => setCategory(e.target.value as ExpenseCategory)} className={inp}>
            {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
          <div className="grid grid-cols-2 gap-2.5">
            <input type="number" min={1} required value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="Amount (₹)" className={`${inp} font-mono`} />
            <input type="date" value={expenseDate} onChange={(e) => setExpenseDate(e.target.value)} className={inp} />
          </div>
          <div className="grid grid-cols-2 gap-2.5">
            <select value={branchId} onChange={(e) => setBranchId(Number(e.target.value))} className={inp}>
              {db.branches.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
            </select>
            <select value={paymentMethod} onChange={(e) => setPaymentMethod(e.target.value as PaymentMethod)} className={inp}>
              {(Object.keys(PAYMENT_METHOD_LABEL) as PaymentMethod[]).map((m) => (
                <option key={m} value={m}>{PAYMENT_METHOD_LABEL[m]}</option>
              ))}
            </select>
          </div>
          <input value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Receipt reference or notes" className={inp} />
          <button type="submit" className="w-full py-3 rounded-xl bg-blue-900 text-white text-sm font-semibold cursor-pointer">
            Save Expense
          </button>
        </form>
      </SheetModal>
    </div>
  );
};

const inp = 'w-full px-3 py-2.5 rounded-lg border border-slate-300 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-600';
