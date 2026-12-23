/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import {
  Home,
  Package,
  ShoppingCart,
  Users,
  Grid,
  Smartphone,
  Monitor,
  Bell,
  Receipt,
  ShoppingBag,
  ArrowLeftRight,
  BarChart3,
  Building2,
  Settings,
  Wallet,
  Truck,
} from 'lucide-react';
import { AppProvider, useAppStore } from './store/useAppStore';
import { AuthFlow } from './features/auth/AuthFlow';
import { DashboardScreen } from './features/dashboard/DashboardScreen';
import { InventoryScreen } from './features/inventory/InventoryScreen';
import { AdjustmentsScreen } from './features/inventory/AdjustmentsScreen';
import { ProductDetailScreen } from './features/products/ProductDetailScreen';
import { ProductFormScreen } from './features/products/ProductFormScreen';
import { POSCartScreen, POSCheckoutScreen, POSScreen, POSSuccessScreen } from './features/pos/POSScreens';
import { SaleDetailScreen, SalesScreen } from './features/sales/SalesScreens';
import { PurchaseDetailScreen, PurchaseFormScreen, PurchasesScreen } from './features/purchases/PurchasesScreens';
import { CustomerDetailScreen, CustomersScreen } from './features/customers/CustomersScreens';
import { SupplierDetailScreen, SuppliersScreen } from './features/suppliers/SuppliersScreens';
import { BranchDetailScreen, BranchesScreen } from './features/branches/BranchesScreens';
import { TransferDetailScreen, TransferFormScreen, TransfersScreen } from './features/transfers/TransfersScreens';
import { ExpensesScreen } from './features/expenses/ExpensesScreen';
import { ReportsScreen } from './features/reports/ReportsScreen';
import { EmployeesScreen } from './features/employees/EmployeesScreen';
import { NotificationsScreen } from './features/notifications/NotificationsScreen';
import { SettingsScreen } from './features/settings/SettingsScreen';
import { MoreMenuScreen } from './features/more/MoreMenuScreen';
import { ToastBanner } from './components/SharedUI';
import { MainTab, ROLE_META, RouteName } from './models/types';
import { REACT_NATIVE_SCREEN_MAP } from './services/api/endpoints';

const ScreenRouter: React.FC = () => {
  const { route } = useAppStore();
  switch (route.name) {
    case 'home':
      return <DashboardScreen />;
    case 'inventory':
      return <InventoryScreen />;
    case 'product_detail':
      return <ProductDetailScreen />;
    case 'product_form':
      return <ProductFormScreen />;
    case 'adjustments':
      return <AdjustmentsScreen />;
    case 'pos':
      return <POSScreen />;
    case 'pos_cart':
      return <POSCartScreen />;
    case 'pos_checkout':
      return <POSCheckoutScreen />;
    case 'pos_success':
      return <POSSuccessScreen />;
    case 'sales':
      return <SalesScreen />;
    case 'sale_detail':
      return <SaleDetailScreen />;
    case 'purchases':
      return <PurchasesScreen />;
    case 'purchase_form':
      return <PurchaseFormScreen />;
    case 'purchase_detail':
      return <PurchaseDetailScreen />;
    case 'customers':
      return <CustomersScreen />;
    case 'customer_detail':
      return <CustomerDetailScreen />;
    case 'suppliers':
      return <SuppliersScreen />;
    case 'supplier_detail':
      return <SupplierDetailScreen />;
    case 'branches':
      return <BranchesScreen />;
    case 'branch_detail':
      return <BranchDetailScreen />;
    case 'transfers':
      return <TransfersScreen />;
    case 'transfer_form':
      return <TransferFormScreen />;
    case 'transfer_detail':
      return <TransferDetailScreen />;
    case 'expenses':
      return <ExpensesScreen />;
    case 'reports':
      return <ReportsScreen />;
    case 'employees':
      return <EmployeesScreen />;
    case 'notifications':
      return <NotificationsScreen />;
    case 'settings':
      return <SettingsScreen />;
    case 'more':
      return <MoreMenuScreen />;
    default:
      return <DashboardScreen />;
  }
};

const BOTTOM_TABS: Array<{ id: MainTab; label: string; route: RouteName; icon: React.ReactNode }> = [
  { id: 'home', label: 'Home', route: 'home', icon: <Home className="w-5 h-5" /> },
  { id: 'inventory', label: 'Inventory', route: 'inventory', icon: <Package className="w-5 h-5" /> },
  { id: 'pos', label: 'POS', route: 'pos', icon: <ShoppingCart className="w-5 h-5" /> },
  { id: 'customers', label: 'Customers', route: 'customers', icon: <Users className="w-5 h-5" /> },
  { id: 'more', label: 'More', route: 'more', icon: <Grid className="w-5 h-5" /> },
];

const SIDEBAR_OPS: Array<{ route: RouteName; label: string; icon: React.ReactNode; restrictCashier?: boolean }> = [
  { route: 'sales', label: 'Sales', icon: <Receipt className="w-4 h-4" /> },
  { route: 'purchases', label: 'Purchases', icon: <ShoppingBag className="w-4 h-4" />, restrictCashier: true },
  { route: 'suppliers', label: 'Suppliers', icon: <Truck className="w-4 h-4" />, restrictCashier: true },
  { route: 'transfers', label: 'Transfers', icon: <ArrowLeftRight className="w-4 h-4" />, restrictCashier: true },
  { route: 'expenses', label: 'Expenses', icon: <Wallet className="w-4 h-4" />, restrictCashier: true },
  { route: 'reports', label: 'Reports', icon: <BarChart3 className="w-4 h-4" />, restrictCashier: true },
  { route: 'branches', label: 'Branches', icon: <Building2 className="w-4 h-4" /> },
  { route: 'employees', label: 'Employees', icon: <Users className="w-4 h-4" />, restrictCashier: true },
  { route: 'settings', label: 'Settings', icon: <Settings className="w-4 h-4" /> },
];

const AppShell: React.FC = () => {
  const {
    authStep,
    route,
    activeTab,
    navigate,
    cart,
    unreadNotificationsCount,
    previewMode,
    setPreviewMode,
    currentRole,
    toast,
    dismissToast,
  } = useAppStore();

  if (authStep !== 'authenticated') {
    return (
      <>
        <AuthFlow />
        <ToastBanner toast={toast} onDismiss={dismissToast} />
      </>
    );
  }

  const cartCount = cart.reduce((s, i) => s + i.quantity, 0);
  const rnInfo = REACT_NATIVE_SCREEN_MAP[route.name];

  // Mobile Phone Frame Prototype Preview Mode (desktop toggle)
  if (previewMode === 'mobile_frame') {
    return (
      <div className="min-h-screen bg-[#E9EDF4] flex flex-col lg:flex-row items-center justify-center gap-8 p-4 sm:p-6">
        <div className="relative w-full max-w-[400px] h-[820px] max-h-[92vh] bg-[#F4F6FA] rounded-[42px] border-[10px] border-slate-900 shadow-2xl flex flex-col overflow-hidden">
          {/* Simulated Phone Status Bar */}
          <div className="bg-white px-6 pt-2.5 pb-1.5 flex items-center justify-between text-[11px] font-semibold text-slate-900 shrink-0 border-b border-slate-100">
            <span>9:41</span>
            <div className="w-20 h-4 bg-slate-900 rounded-full" aria-hidden="true" />
            <span>5G · 92%</span>
          </div>

          <div className="flex-1 overflow-y-auto no-scrollbar">
            <ScreenRouter />
          </div>

          {/* Mobile 5-Tab Bottom Bar */}
          <nav
            aria-label="Primary mobile navigation"
            className="bg-white/95 backdrop-blur-md border-t border-slate-200 grid grid-cols-5 h-16 shrink-0"
          >
            {BOTTOM_TABS.map((t) => {
              const isActive = activeTab === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => navigate(t.route, undefined, true)}
                  className={`relative flex flex-col items-center justify-center gap-0.5 cursor-pointer transition ${
                    isActive ? 'text-blue-900' : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  {t.icon}
                  <span className="text-[10px] font-semibold">{t.label}</span>
                  {t.id === 'pos' && cartCount > 0 && (
                    <span className="absolute top-1.5 right-3.5 text-[10px] font-mono font-bold bg-blue-900 text-white rounded-full min-w-[16px] h-4 px-1 flex items-center justify-center">
                      {cartCount}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Clean React Native Conversion Guide Card beside Phone Frame */}
        <div className="hidden lg:block w-80 bg-white border border-slate-200 rounded-2xl p-5 space-y-4 shadow-sm">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-base font-bold text-slate-900">Mobile Prototype</h2>
            <button
              type="button"
              onClick={() => setPreviewMode('responsive')}
              className="px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-xs font-medium text-slate-800 flex items-center gap-1.5 cursor-pointer"
            >
              <Monitor className="w-3.5 h-3.5" /> Full View
            </button>
          </div>
          <p className="text-xs text-slate-600 leading-relaxed">
            Interactive 400px thumb-zone mobile frame mirroring the React Native + Expo Router navigation stack.
          </p>
          <div className="border-t border-slate-100 pt-3 space-y-2 text-xs">
            <div>
              <span className="text-slate-400">Active Role</span>
              <p className="font-semibold text-slate-900">{ROLE_META[currentRole].label}</p>
            </div>
            <div>
              <span className="text-slate-400">Expo Router Target</span>
              <p className="font-mono text-blue-900">{rnInfo?.expoRoute ?? 'app/(tabs)/index.tsx'}</p>
            </div>
            <div>
              <span className="text-slate-400">Prepared API Calls</span>
              <div className="font-mono text-[11px] text-slate-700 space-y-0.5 mt-0.5">
                {(rnInfo?.apiCalls ?? []).map((call) => (
                  <p key={call}>{call}</p>
                ))}
              </div>
            </div>
          </div>
        </div>

        <ToastBanner toast={toast} onDismiss={dismissToast} />
      </div>
    );
  }

  // Default Responsive Shell (Full desktop sidebar on lg+, native bottom tab bar on mobile)
  return (
    <div className="min-h-screen bg-[#F4F6FA] flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex flex-col w-60 bg-white border-r border-slate-200 fixed inset-y-0 left-0 z-30">
        <div className="px-5 py-4 border-b border-slate-100 flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-blue-900 text-white font-display font-bold text-sm flex items-center justify-center shrink-0">
            K
          </div>
          <span className="font-display text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap">
            KoshPOS
          </span>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-5">
          <div className="space-y-1">
            {BOTTOM_TABS.slice(0, 4).map((t) => {
              const isActive = activeTab === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => navigate(t.route, undefined, true)}
                  className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-sm font-medium transition cursor-pointer ${
                    isActive
                      ? 'bg-blue-50 text-blue-900 font-semibold'
                      : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    {t.icon}
                    <span>{t.label}</span>
                  </span>
                  {t.id === 'pos' && cartCount > 0 && (
                    <span className="font-mono text-xs font-bold text-blue-900">{cartCount}</span>
                  )}
                </button>
              );
            })}
          </div>

          <div className="pt-3 border-t border-slate-100 space-y-1">
            <p className="px-3 pb-1 text-[11px] font-semibold text-slate-400">Operations</p>
            {SIDEBAR_OPS.filter((o) => !(currentRole === 'cashier' && o.restrictCashier)).map((op) => {
              const isActive = route.name === op.route;
              return (
                <button
                  key={op.route}
                  type="button"
                  onClick={() => navigate(op.route, undefined, true)}
                  className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm font-medium transition cursor-pointer ${
                    isActive
                      ? 'bg-blue-50 text-blue-900 font-semibold'
                      : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                  }`}
                >
                  {op.icon}
                  <span>{op.label}</span>
                </button>
              );
            })}
          </div>
        </nav>

        <div className="p-3 border-t border-slate-100 space-y-2">
          <button
            type="button"
            onClick={() => setPreviewMode('mobile_frame')}
            className="w-full px-3 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-xs font-semibold text-slate-800 flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <Smartphone className="w-4 h-4" /> Mobile Frame Preview
          </button>
          <button
            type="button"
            onClick={() => navigate('notifications')}
            className="w-full px-3 py-2 rounded-lg text-xs font-medium text-slate-600 hover:bg-slate-50 flex items-center justify-between cursor-pointer"
          >
            <span className="flex items-center gap-1.5">
              <Bell className="w-3.5 h-3.5" /> Notifications
            </span>
            {unreadNotificationsCount > 0 && (
              <span className="font-mono font-bold text-red-700">{unreadNotificationsCount}</span>
            )}
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 lg:pl-60 pb-20 lg:pb-6 min-w-0">
        <ScreenRouter />
      </main>

      {/* Mobile Bottom 5-Tab Navigation Bar */}
      <nav
        aria-label="Primary mobile navigation"
        className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-200 grid grid-cols-5 h-16 pb-safe"
      >
        {BOTTOM_TABS.map((t) => {
          const isActive = activeTab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => navigate(t.route, undefined, true)}
              className={`relative flex flex-col items-center justify-center gap-0.5 cursor-pointer transition ${
                isActive ? 'text-blue-900' : 'text-slate-500'
              }`}
            >
              {t.icon}
              <span className="text-[10px] font-semibold tracking-tight">{t.label}</span>
              {t.id === 'pos' && cartCount > 0 && (
                <span className="absolute top-1.5 right-4 text-[10px] font-mono font-bold bg-blue-900 text-white rounded-full min-w-[16px] h-4 px-1 flex items-center justify-center">
                  {cartCount}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      <ToastBanner toast={toast} onDismiss={dismissToast} />
    </div>
  );
};

export default function App() {
  return (
    <AppProvider>
      <AppShell />
    </AppProvider>
  );
}
