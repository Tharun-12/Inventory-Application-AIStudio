import React from 'react';
import {
  Receipt,
  ShoppingBag,
  Truck,
  ArrowLeftRight,
  SlidersHorizontal,
  Wallet,
  BarChart3,
  Users,
  Building2,
  Bell,
  Settings,
  ChevronRight,
  LogOut,
} from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import { ROLE_META, RouteName, UserRole } from '../../models/types';

export const MoreMenuScreen: React.FC = () => {
  const { navigate, db, currentRole, setCurrentRole, unreadNotificationsCount, setAuthStep } = useAppStore();

  const items: Array<{
    name: RouteName;
    label: string;
    desc: string;
    icon: React.ReactNode;
    meta?: string;
    restrictCashier?: boolean;
  }> = [
    { name: 'sales', label: 'Sales & Invoices', desc: 'History, returns and invoice previews', icon: <Receipt className="w-5 h-5" />, meta: `${db.sales.length}` },
    { name: 'purchases', label: 'Purchases', desc: 'Orders, receipts and supplier billing', icon: <ShoppingBag className="w-5 h-5" />, meta: `${db.purchases.length}`, restrictCashier: true },
    { name: 'suppliers', label: 'Suppliers', desc: 'Vendors, payables and payment logs', icon: <Truck className="w-5 h-5" />, meta: `${db.suppliers.length}`, restrictCashier: true },
    { name: 'transfers', label: 'Stock Transfers', desc: 'Approve, dispatch and receive branch stock', icon: <ArrowLeftRight className="w-5 h-5" />, meta: `${db.transfers.length}`, restrictCashier: true },
    { name: 'adjustments', label: 'Inventory Adjustments', desc: 'Damaged, missing or manual stock updates', icon: <SlidersHorizontal className="w-5 h-5" />, restrictCashier: true },
    { name: 'expenses', label: 'Expenses', desc: 'Rent, utilities, salaries and receipts', icon: <Wallet className="w-5 h-5" />, meta: `${db.expenses.length}`, restrictCashier: true },
    { name: 'reports', label: 'Reports & Analytics', desc: 'P&L, valuation, sales and comparisons', icon: <BarChart3 className="w-5 h-5" />, restrictCashier: true },
    { name: 'employees', label: 'Employees & Roles', desc: 'Staff accounts, branches and permissions', icon: <Users className="w-5 h-5" />, meta: `${db.employees.length}`, restrictCashier: true },
    { name: 'branches', label: 'Branches', desc: 'Multi-branch stock and performance', icon: <Building2 className="w-5 h-5" />, meta: `${db.branches.length}` },
    { name: 'notifications', label: 'Notifications', desc: 'Low-stock, sale and transfer alerts', icon: <Bell className="w-5 h-5" />, meta: unreadNotificationsCount > 0 ? `${unreadNotificationsCount} new` : undefined },
    { name: 'settings', label: 'Settings & Docs', desc: 'Business profile, tax, RN conversion map', icon: <Settings className="w-5 h-5" /> },
  ];

  const visibleItems = items.filter((item) => !(currentRole === 'cashier' && item.restrictCashier));

  return (
    <div className="p-4 sm:p-6 max-w-4xl mx-auto space-y-6 animate-kosh-fade">
      <div>
        <h1 className="font-display text-xl sm:text-2xl font-bold text-slate-900">More Modules</h1>
        <p className="text-sm text-slate-500 mt-0.5">
          Operations, accounting, branches and system preferences
        </p>
      </div>

      {/* Demo Role Switcher */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <p className="text-xs font-medium text-slate-500">Active demo role</p>
          <p className="text-sm font-bold text-slate-900 mt-0.5">{ROLE_META[currentRole].label}</p>
          <p className="text-xs text-slate-500 mt-0.5">{ROLE_META[currentRole].summary}</p>
        </div>
        <select
          value={currentRole}
          onChange={(e) => setCurrentRole(e.target.value as UserRole)}
          aria-label="Switch demo role"
          className="px-3 py-2 rounded-lg border border-slate-300 text-sm font-medium text-slate-800 bg-white focus:outline-none focus:ring-2 focus:ring-blue-600 cursor-pointer shrink-0"
        >
          {(Object.keys(ROLE_META) as UserRole[]).map((role) => (
            <option key={role} value={role}>
              {ROLE_META[role].label}
            </option>
          ))}
        </select>
      </div>

      <div className="bg-white border border-slate-200 rounded-xl divide-y divide-slate-100 overflow-hidden">
        {visibleItems.map((item) => (
          <button
            key={item.name}
            type="button"
            onClick={() => navigate(item.name)}
            className="w-full px-4 py-3.5 flex items-center justify-between gap-3 text-left hover:bg-slate-50 active:bg-slate-100 transition cursor-pointer"
          >
            <div className="flex items-center gap-3.5 min-w-0">
              <div className="w-10 h-10 rounded-lg bg-slate-100 text-blue-900 flex items-center justify-center shrink-0">
                {item.icon}
              </div>
              <div className="min-w-0">
                <p className="text-sm font-semibold text-slate-900 truncate">{item.label}</p>
                <p className="text-xs text-slate-500 truncate mt-0.5">{item.desc}</p>
              </div>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              {item.meta && (
                <span className="text-xs font-mono text-slate-500 tabular-nums">{item.meta}</span>
              )}
              <ChevronRight className="w-4 h-4 text-slate-400" />
            </div>
          </button>
        ))}
      </div>

      <button
        type="button"
        onClick={() => setAuthStep('splash')}
        className="w-full px-4 py-3 rounded-xl bg-white border border-slate-200 text-sm font-medium text-slate-700 hover:bg-slate-50 flex items-center justify-center gap-2 cursor-pointer"
      >
        <LogOut className="w-4 h-4" />
        Preview Auth & Onboarding Flow
      </button>
    </div>
  );
};
