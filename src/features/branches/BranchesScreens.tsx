import React, { useState } from 'react';
import { Plus, ChevronRight, Building2, Edit3 } from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import { formatCompactINR, formatINR } from '../../core/utils/format';
import { MetricTile, ScreenHeader, SheetModal } from '../../components/SharedUI';

export const BranchesScreen: React.FC = () => {
  const { db, goBack, navigate, saveBranch } = useAppStore();
  const [open, setOpen] = useState(false);
  const [name, setName] = useState('');
  const [code, setCode] = useState('');
  const [city, setCity] = useState('Hyderabad');
  const [address, setAddress] = useState('');
  const [phone, setPhone] = useState('');
  const [managerName, setManagerName] = useState('');

  return (
    <div className="min-h-full bg-[#F4F6FA] pb-10">
      <ScreenHeader
        title="Branches"
        subtitle={`${db.branches.length} active locations`}
        onBack={goBack}
        right={
          <button type="button" onClick={() => setOpen(true)} className="px-3 py-1.5 rounded-lg bg-blue-900 text-white text-xs font-semibold flex items-center gap-1 cursor-pointer">
            <Plus className="w-3.5 h-3.5" /> Add
          </button>
        }
      />

      <div className="p-4 sm:p-6 max-w-4xl mx-auto space-y-3 animate-kosh-fade">
        {db.branches.map((branch) => {
          const salesSum = db.sales
            .filter((s) => s.branchId === branch.id && s.status !== 'cancelled' && s.status !== 'returned')
            .reduce((s, x) => s + x.totalAmount, 0);
          const stockUnits = db.inventory
            .filter((i) => i.branchId === branch.id)
            .reduce((s, i) => s + i.availableQuantity, 0);
          return (
            <button
              key={branch.id}
              type="button"
              onClick={() => navigate('branch_detail', { branchId: branch.id })}
              className="w-full bg-white border border-slate-200 rounded-xl p-4 flex items-center justify-between gap-3 text-left hover:border-blue-300 cursor-pointer"
            >
              <div className="flex items-start gap-3 min-w-0">
                <div className="w-10 h-10 rounded-lg bg-blue-50 text-blue-900 flex items-center justify-center shrink-0">
                  <Building2 className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-bold text-slate-900 truncate">
                    {branch.name} <span className="font-mono text-xs font-normal text-slate-500">· {branch.code}</span>
                  </p>
                  <p className="text-xs text-slate-500 mt-0.5 truncate">{branch.city} · Manager: {branch.managerName}</p>
                  <p className="text-xs font-mono text-slate-600 mt-1">
                    Sales {formatCompactINR(salesSum)} · {stockUnits} units on hand
                  </p>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
            </button>
          );
        })}
      </div>

      <SheetModal open={open} onClose={() => setOpen(false)} title="Add Branch">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            saveBranch({
              name,
              code: code.toUpperCase() || `BR-${db.branches.length + 1}`,
              city,
              address,
              phone,
              managerName,
              status: 'active',
            });
            setName(''); setCode(''); setAddress(''); setPhone(''); setManagerName('');
            setOpen(false);
          }}
          className="space-y-3"
        >
          <input required value={name} onChange={(e) => setName(e.target.value)} placeholder="Branch Name" className={inp} />
          <div className="grid grid-cols-2 gap-2.5">
            <input required value={code} onChange={(e) => setCode(e.target.value)} placeholder="Code (e.g. HYD-03)" className={`${inp} font-mono`} />
            <input required value={city} onChange={(e) => setCity(e.target.value)} placeholder="City" className={inp} />
          </div>
          <input value={address} onChange={(e) => setAddress(e.target.value)} placeholder="Address" className={inp} />
          <input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="Phone" className={inp} />
          <input required value={managerName} onChange={(e) => setManagerName(e.target.value)} placeholder="Branch Manager Name" className={inp} />
          <button type="submit" className="w-full py-3 rounded-xl bg-blue-900 text-white text-sm font-semibold cursor-pointer">
            Save Branch
          </button>
        </form>
      </SheetModal>
    </div>
  );
};

export const BranchDetailScreen: React.FC = () => {
  const { db, route, goBack, saveBranch, setSelectedBranchId, navigate } = useAppStore();
  const branch = db.branches.find((b) => b.id === Number(route.params?.branchId));
  const [editOpen, setEditOpen] = useState(false);
  const [name, setName] = useState(branch?.name ?? '');
  const [managerName, setManagerName] = useState(branch?.managerName ?? '');
  const [phone, setPhone] = useState(branch?.phone ?? '');

  if (!branch) return <ScreenHeader title="Branch Not Found" onBack={goBack} />;

  const sales = db.sales.filter((s) => s.branchId === branch.id && s.status !== 'cancelled' && s.status !== 'returned');
  const salesTotal = sales.reduce((s, x) => s + x.totalAmount, 0);
  const purchasesTotal = db.purchases.filter((p) => p.branchId === branch.id).reduce((s, x) => s + x.totalAmount, 0);
  const expensesTotal = db.expenses.filter((e) => e.branchId === branch.id).reduce((s, x) => s + x.amount, 0);
  const branchStock = db.inventory.filter((i) => i.branchId === branch.id);
  const stockValue = branchStock.reduce((s, inv) => {
    const p = db.products.find((x) => x.id === inv.productId);
    return s + (p?.purchasePrice ?? 0) * inv.availableQuantity;
  }, 0);

  return (
    <div className="min-h-full bg-[#F4F6FA] pb-12">
      <ScreenHeader
        title={branch.name}
        subtitle={`${branch.code} · ${branch.city}`}
        onBack={goBack}
        right={
          <button type="button" onClick={() => setEditOpen(true)} className="p-2 rounded-lg hover:bg-slate-100 cursor-pointer" aria-label="Edit branch">
            <Edit3 className="w-4 h-4 text-slate-700" />
          </button>
        }
      />

      <div className="p-4 sm:p-6 max-w-4xl mx-auto space-y-4 animate-kosh-fade">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <MetricTile label="Sales" value={formatCompactINR(salesTotal)} tone="accent" />
          <MetricTile label="Purchases" value={formatCompactINR(purchasesTotal)} />
          <MetricTile label="Expenses" value={formatCompactINR(expensesTotal)} tone="warning" />
          <MetricTile label="Stock value" value={formatCompactINR(stockValue)} tone="success" />
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="text-xs text-slate-600 space-y-0.5">
            <p className="font-semibold text-slate-900">{branch.managerName}</p>
            <p>{branch.address}, {branch.city}</p>
            <p>{branch.phone}</p>
          </div>
          <button
            type="button"
            onClick={() => {
              setSelectedBranchId(branch.id);
              navigate('pos');
            }}
            className="px-4 py-2 rounded-lg bg-blue-900 text-white text-xs font-semibold hover:bg-blue-800 cursor-pointer shrink-0"
          >
            Open POS for this Branch
          </button>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="px-4 py-3 border-b border-slate-100">
            <h3 className="font-display text-sm font-bold text-slate-900">Branch Inventory</h3>
          </div>
          <div className="divide-y divide-slate-100">
            {branchStock.map((inv) => {
              const p = db.products.find((x) => x.id === inv.productId);
              if (!p) return null;
              return (
                <button
                  key={inv.id}
                  type="button"
                  onClick={() => navigate('product_detail', { productId: p.id })}
                  className="w-full px-4 py-3 flex items-center justify-between text-xs hover:bg-slate-50 text-left cursor-pointer"
                >
                  <div>
                    <p className="font-semibold text-slate-900">{p.name}</p>
                    <p className="text-slate-500 font-mono">{p.sku} · {formatINR(p.sellingPrice)}</p>
                  </div>
                  <span className={`font-mono font-bold ${inv.availableQuantity <= 0 ? 'text-red-700' : inv.availableQuantity <= inv.minimumStock ? 'text-amber-700' : 'text-emerald-700'}`}>
                    {inv.availableQuantity} {p.unit}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <SheetModal open={editOpen} onClose={() => setEditOpen(false)} title="Edit Branch">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            saveBranch({
              id: branch.id,
              name,
              code: branch.code,
              address: branch.address,
              city: branch.city,
              phone,
              managerName,
              status: branch.status,
            });
            setEditOpen(false);
          }}
          className="space-y-3"
        >
          <input required value={name} onChange={(e) => setName(e.target.value)} className={inp} />
          <input required value={managerName} onChange={(e) => setManagerName(e.target.value)} className={inp} />
          <input value={phone} onChange={(e) => setPhone(e.target.value)} className={inp} />
          <button type="submit" className="w-full py-3 rounded-xl bg-blue-900 text-white text-sm font-semibold cursor-pointer">
            Save Changes
          </button>
        </form>
      </SheetModal>
    </div>
  );
};

const inp = 'w-full px-3 py-2.5 rounded-lg border border-slate-300 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-600';
