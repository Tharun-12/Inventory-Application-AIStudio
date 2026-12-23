import React, { useState } from 'react';
import { Plus } from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import { ROLE_META, UserRole } from '../../models/types';
import { ScreenHeader, SheetModal } from '../../components/SharedUI';

export const EmployeesScreen: React.FC = () => {
  const { db, goBack, saveEmployee, currentRole, setCurrentRole } = useAppStore();
  const [open, setOpen] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [role, setRole] = useState<UserRole>('cashier');
  const [branchId, setBranchId] = useState(db.branches[0]?.id ?? 1);

  return (
    <div className="min-h-full bg-[#F4F6FA] pb-12">
      <ScreenHeader
        title="Employees & Roles"
        subtitle={`${db.employees.length} team members`}
        onBack={goBack}
        right={
          <button type="button" onClick={() => setOpen(true)} className="px-3 py-1.5 rounded-lg bg-blue-900 text-white text-xs font-semibold flex items-center gap-1 cursor-pointer">
            <Plus className="w-3.5 h-3.5" /> Add
          </button>
        }
      />

      <div className="p-4 sm:p-6 max-w-4xl mx-auto space-y-5 animate-kosh-fade">
        <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h2 className="font-display text-sm font-bold text-slate-900">Preview Demo Role Permissions</h2>
              <p className="text-xs text-slate-500 mt-0.5">{ROLE_META[currentRole].summary}</p>
            </div>
            <select
              value={currentRole}
              onChange={(e) => setCurrentRole(e.target.value as UserRole)}
              className="px-3 py-2 rounded-lg border border-slate-300 text-xs font-semibold bg-white cursor-pointer"
            >
              {(Object.keys(ROLE_META) as UserRole[]).map((r) => (
                <option key={r} value={r}>{ROLE_META[r].label}</option>
              ))}
            </select>
          </div>
          <p className="text-xs text-slate-600">
            Access: {ROLE_META[currentRole].permissions.join(' · ')}
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl divide-y divide-slate-100 overflow-hidden">
          {db.employees.map((emp) => {
            const branch = db.branches.find((b) => b.id === emp.branchId);
            return (
              <div key={emp.id} className="px-4 py-3.5 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-slate-900 truncate">{emp.name}</p>
                  <p className="text-xs text-slate-500 mt-0.5 truncate">
                    {ROLE_META[emp.role].label} · {branch?.name} · {emp.phone}
                  </p>
                  <p className="text-[11px] text-slate-400 mt-0.5 truncate">{emp.recentActivity}</p>
                </div>
                <span className="text-xs font-medium text-emerald-700 shrink-0">Active</span>
              </div>
            );
          })}
        </div>
      </div>

      <SheetModal open={open} onClose={() => setOpen(false)} title="Add Employee">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            saveEmployee({
              name,
              email,
              phone,
              role,
              branchId,
              status: 'active',
              joinedDate: new Date().toISOString(),
            });
            setName(''); setEmail(''); setPhone('');
            setOpen(false);
          }}
          className="space-y-3"
        >
          <input required value={name} onChange={(e) => setName(e.target.value)} placeholder="Full Name" className={inp} />
          <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Work Email" className={inp} />
          <input required value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="Phone (+91 ...)" className={inp} />
          <select value={role} onChange={(e) => setRole(e.target.value as UserRole)} className={inp}>
            {(Object.keys(ROLE_META) as UserRole[]).map((r) => (
              <option key={r} value={r}>{ROLE_META[r].label}</option>
            ))}
          </select>
          <select value={branchId} onChange={(e) => setBranchId(Number(e.target.value))} className={inp}>
            {db.branches.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
          </select>
          <button type="submit" className="w-full py-3 rounded-xl bg-blue-900 text-white text-sm font-semibold cursor-pointer">
            Add Team Member
          </button>
        </form>
      </SheetModal>
    </div>
  );
};

const inp = 'w-full px-3 py-2.5 rounded-lg border border-slate-300 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-600';
