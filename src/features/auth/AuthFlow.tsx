import React, { useState } from 'react';
import {
  ArrowRight,
  ChevronLeft,
  Building2,
  ShieldCheck,
  Store,
  UserCheck,
  Gem,
  Shirt,
  Smartphone,
  ShoppingBag,
  Boxes,
  Truck,
} from 'lucide-react';
import { BUSINESS_TYPE_META, BusinessType } from '../../models/types';
import { useAppStore } from '../../store/useAppStore';

const BIZ_ICONS: Record<BusinessType, React.ReactNode> = {
  jewellery: <Gem className="w-5 h-5" />,
  clothing: <Shirt className="w-5 h-5" />,
  electronics: <Smartphone className="w-5 h-5" />,
  general_retail: <ShoppingBag className="w-5 h-5" />,
  wholesale: <Boxes className="w-5 h-5" />,
  distribution: <Truck className="w-5 h-5" />,
};

export const AuthFlow: React.FC = () => {
  const { authStep, setAuthStep, completeAuthDemo, updateCompany, saveBranch, db } = useAppStore();
  const [phoneOrEmail, setPhoneOrEmail] = useState('suresh@srivasavi.in');
  const [password, setPassword] = useState('demo1234');
  const [otp, setOtp] = useState(['4', '8', '2', '9']);
  const [bizName, setBizName] = useState(db.company.name);
  const [gstNumber, setGstNumber] = useState(db.company.gstNumber);
  const [bizType, setBizType] = useState<BusinessType>(db.company.businessType);
  const [branchName, setBranchName] = useState('Madhapur Retail Branch');
  const [branchCity, setBranchCity] = useState('Hyderabad');
  const [ownerName, setOwnerName] = useState('Suresh Agarwal');

  const Header = ({ backTo, stepLabel }: { backTo: typeof authStep; stepLabel?: string }) => (
    <div className="flex items-center justify-between mb-6">
      <button
        type="button"
        onClick={() => setAuthStep(backTo)}
        className="flex items-center gap-1 text-sm font-medium text-slate-600 hover:text-slate-900 cursor-pointer"
      >
        <ChevronLeft className="w-4 h-4" />
        Back
      </button>
      {stepLabel && <span className="text-xs font-medium text-slate-500">{stepLabel}</span>}
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F4F6FA] flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-sm animate-kosh-fade">
        {authStep === 'splash' && (
          <div className="text-center py-8 space-y-6">
            <div className="w-16 h-16 rounded-2xl bg-blue-900 text-white font-display font-bold text-2xl flex items-center justify-center mx-auto">
              K
            </div>
            <div>
              <h1 className="font-display text-3xl font-bold tracking-tight text-slate-900">KoshPOS</h1>
              <p className="text-sm text-slate-500 mt-1">
                Smart Inventory & Multi-Branch Retail POS
              </p>
            </div>
            <div className="pt-4 space-y-2.5">
              <button
                type="button"
                onClick={() => setAuthStep('welcome')}
                className="w-full py-3 rounded-xl bg-blue-900 text-white text-sm font-semibold hover:bg-blue-800 transition cursor-pointer"
              >
                Continue to Welcome
              </button>
              <button
                type="button"
                onClick={completeAuthDemo}
                className="w-full py-3 rounded-xl border border-slate-200 text-slate-700 text-sm font-medium hover:bg-slate-50 transition cursor-pointer"
              >
                Open Live Prototype
              </button>
            </div>
          </div>
        )}

        {authStep === 'welcome' && (
          <div className="space-y-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-blue-900 text-white font-display font-bold text-lg flex items-center justify-center">
                K
              </div>
              <span className="font-display text-lg font-bold text-slate-900">KoshPOS</span>
            </div>
            <div>
              <h1 className="font-display text-2xl font-bold text-slate-900 leading-tight">
                Manage billing, stock, and every branch from one app.
              </h1>
              <p className="text-sm text-slate-600 mt-2">
                Purpose-built workflows for jewellery, clothing, electronics, general retail, wholesale, and distribution.
              </p>
            </div>
            <div className="space-y-3 border-y border-slate-100 py-4 text-sm text-slate-700">
              <div className="flex items-start gap-3">
                <Store className="w-4 h-4 text-blue-800 mt-0.5 shrink-0" />
                <span>Fast GST-ready POS billing with cash, UPI, card, and split credit ledger</span>
              </div>
              <div className="flex items-start gap-3">
                <Building2 className="w-4 h-4 text-blue-800 mt-0.5 shrink-0" />
                <span>Controlled inter-branch transfers with approval, dispatch, and receipt tracking</span>
              </div>
              <div className="flex items-start gap-3">
                <ShieldCheck className="w-4 h-4 text-blue-800 mt-0.5 shrink-0" />
                <span>Role-based interface for owners, managers, cashiers, and warehouse staff</span>
              </div>
            </div>
            <div className="space-y-2.5">
              <button
                type="button"
                onClick={() => setAuthStep('login')}
                className="w-full py-3 rounded-xl bg-blue-900 text-white text-sm font-semibold hover:bg-blue-800 flex items-center justify-center gap-2 cursor-pointer"
              >
                Sign in <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setAuthStep('signup')}
                className="w-full py-3 rounded-xl border border-slate-300 text-slate-800 text-sm font-medium hover:bg-slate-50 cursor-pointer"
              >
                Create Business Account
              </button>
              <button
                type="button"
                onClick={completeAuthDemo}
                className="w-full py-2 text-xs font-medium text-blue-800 hover:underline cursor-pointer"
              >
                Skip onboarding and enter live demo
              </button>
            </div>
          </div>
        )}

        {authStep === 'login' && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              setAuthStep('otp');
            }}
            className="space-y-4"
          >
            <Header backTo="welcome" stepLabel="Simulated Sign In" />
            <div>
              <h2 className="font-display text-xl font-bold text-slate-900">Sign in</h2>
              <p className="text-xs text-slate-500 mt-1">Simulated frontend flow — no real backend auth connected.</p>
            </div>
            <div className="space-y-3">
              <label className="block">
                <span className="text-xs font-medium text-slate-700">Email or Mobile</span>
                <input
                  type="text"
                  required
                  value={phoneOrEmail}
                  onChange={(e) => setPhoneOrEmail(e.target.value)}
                  className="mt-1 w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-600"
                />
              </label>
              <label className="block">
                <span className="text-xs font-medium text-slate-700">Password</span>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="mt-1 w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-600"
                />
              </label>
            </div>
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setAuthStep('forgot_password')}
                className="text-xs font-medium text-blue-800 hover:underline cursor-pointer"
              >
                Forgot password?
              </button>
            </div>
            <button
              type="submit"
              className="w-full py-3 rounded-xl bg-blue-900 text-white text-sm font-semibold hover:bg-blue-800 cursor-pointer"
            >
              Continue with OTP
            </button>
            <button
              type="button"
              onClick={completeAuthDemo}
              className="w-full py-2.5 rounded-xl border border-slate-200 text-slate-700 text-sm font-medium hover:bg-slate-50 cursor-pointer"
            >
              Quick Demo Login
            </button>
          </form>
        )}

        {authStep === 'signup' && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              setAuthStep('otp');
            }}
            className="space-y-4"
          >
            <Header backTo="welcome" stepLabel="Step 1 of 5" />
            <h2 className="font-display text-xl font-bold text-slate-900">Create account</h2>
            <div className="space-y-3">
              <label className="block">
                <span className="text-xs font-medium text-slate-700">Full Name</span>
                <input
                  type="text"
                  required
                  value={ownerName}
                  onChange={(e) => setOwnerName(e.target.value)}
                  className="mt-1 w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-600"
                />
              </label>
              <label className="block">
                <span className="text-xs font-medium text-slate-700">Work Email / Mobile</span>
                <input
                  type="text"
                  required
                  value={phoneOrEmail}
                  onChange={(e) => setPhoneOrEmail(e.target.value)}
                  className="mt-1 w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-600"
                />
              </label>
              <label className="block">
                <span className="text-xs font-medium text-slate-700">Create Password</span>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="mt-1 w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-600"
                />
              </label>
            </div>
            <button
              type="submit"
              className="w-full py-3 rounded-xl bg-blue-900 text-white text-sm font-semibold hover:bg-blue-800 cursor-pointer"
            >
              Send Verification OTP
            </button>
          </form>
        )}

        {authStep === 'forgot_password' && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              setAuthStep('otp');
            }}
            className="space-y-4"
          >
            <Header backTo="login" />
            <h2 className="font-display text-xl font-bold text-slate-900">Reset password</h2>
            <p className="text-sm text-slate-600">
              Enter your registered email or mobile number to receive a simulated 4-digit OTP.
            </p>
            <input
              type="text"
              required
              value={phoneOrEmail}
              onChange={(e) => setPhoneOrEmail(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
            <button
              type="submit"
              className="w-full py-3 rounded-xl bg-blue-900 text-white text-sm font-semibold hover:bg-blue-800 cursor-pointer"
            >
              Send OTP
            </button>
          </form>
        )}

        {authStep === 'otp' && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              setAuthStep('business_register');
            }}
            className="space-y-5"
          >
            <Header backTo="login" stepLabel="Step 2 of 5" />
            <div>
              <h2 className="font-display text-xl font-bold text-slate-900">Verify OTP</h2>
              <p className="text-sm text-slate-600 mt-1">
                Simulated code sent to <span className="font-medium text-slate-900">{phoneOrEmail}</span>
              </p>
            </div>
            <div className="grid grid-cols-4 gap-3">
              {otp.map((digit, i) => (
                <input
                  key={i}
                  type="text"
                  maxLength={1}
                  value={digit}
                  onChange={(e) => {
                    const next = [...otp];
                    next[i] = e.target.value.replace(/\D/g, '');
                    setOtp(next);
                  }}
                  className="text-center font-mono text-xl font-bold py-3 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-600"
                  aria-label={`OTP digit ${i + 1}`}
                />
              ))}
            </div>
            <button
              type="submit"
              className="w-full py-3 rounded-xl bg-blue-900 text-white text-sm font-semibold hover:bg-blue-800 cursor-pointer"
            >
              Verify & Setup Business
            </button>
          </form>
        )}

        {authStep === 'business_register' && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              updateCompany({ name: bizName, gstNumber });
              setAuthStep('business_type');
            }}
            className="space-y-4"
          >
            <Header backTo="otp" stepLabel="Step 3 of 5" />
            <h2 className="font-display text-xl font-bold text-slate-900">Business registration</h2>
            <div className="space-y-3">
              <label className="block">
                <span className="text-xs font-medium text-slate-700">Business Name</span>
                <input
                  type="text"
                  required
                  value={bizName}
                  onChange={(e) => setBizName(e.target.value)}
                  className="mt-1 w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-600"
                />
              </label>
              <label className="block">
                <span className="text-xs font-medium text-slate-700">GSTIN (Optional)</span>
                <input
                  type="text"
                  value={gstNumber}
                  onChange={(e) => setGstNumber(e.target.value.toUpperCase())}
                  className="mt-1 w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-blue-600"
                />
              </label>
            </div>
            <button
              type="submit"
              className="w-full py-3 rounded-xl bg-blue-900 text-white text-sm font-semibold hover:bg-blue-800 cursor-pointer"
            >
              Next: Select Business Type
            </button>
          </form>
        )}

        {authStep === 'business_type' && (
          <div className="space-y-4">
            <Header backTo="business_register" stepLabel="Step 4 of 5" />
            <div>
              <h2 className="font-display text-xl font-bold text-slate-900">Select business type</h2>
              <p className="text-xs text-slate-500 mt-1">
                Adapts default product fields across inventory and POS forms.
              </p>
            </div>
            <div className="space-y-2 max-h-80 overflow-y-auto pr-1">
              {(Object.keys(BUSINESS_TYPE_META) as BusinessType[]).map((key) => {
                const meta = BUSINESS_TYPE_META[key];
                const active = bizType === key;
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setBizType(key)}
                    className={`w-full flex items-start gap-3 p-3.5 rounded-xl border text-left transition cursor-pointer ${
                      active ? 'border-blue-800 bg-blue-50/70' : 'border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    <div className={`p-2 rounded-lg shrink-0 ${active ? 'bg-blue-900 text-white' : 'bg-slate-100 text-slate-600'}`}>
                      {BIZ_ICONS[key]}
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-slate-900">{meta.label}</p>
                      <p className="text-xs text-slate-500 mt-0.5">{meta.description}</p>
                    </div>
                  </button>
                );
              })}
            </div>
            <button
              type="button"
              onClick={() => {
                updateCompany({ businessType: bizType });
                setAuthStep('branch_create');
              }}
              className="w-full py-3 rounded-xl bg-blue-900 text-white text-sm font-semibold hover:bg-blue-800 cursor-pointer"
            >
              Continue to Branch Setup
            </button>
          </div>
        )}

        {authStep === 'branch_create' && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              saveBranch({
                name: branchName,
                code: `BR-${String(db.branches.length + 1).padStart(2, '0')}`,
                address: 'Main Commercial Road',
                city: branchCity,
                phone: '+91 40 2000 0000',
                managerName: ownerName,
                status: 'active',
              });
              setAuthStep('profile_setup');
            }}
            className="space-y-4"
          >
            <Header backTo="business_type" stepLabel="Step 5 of 5" />
            <h2 className="font-display text-xl font-bold text-slate-900">Create a branch</h2>
            <p className="text-xs text-slate-500">Add another store or skip directly to your profile setup.</p>
            <div className="space-y-3">
              <label className="block">
                <span className="text-xs font-medium text-slate-700">Branch Name</span>
                <input
                  type="text"
                  required
                  value={branchName}
                  onChange={(e) => setBranchName(e.target.value)}
                  className="mt-1 w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-600"
                />
              </label>
              <label className="block">
                <span className="text-xs font-medium text-slate-700">City</span>
                <input
                  type="text"
                  required
                  value={branchCity}
                  onChange={(e) => setBranchCity(e.target.value)}
                  className="mt-1 w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-600"
                />
              </label>
            </div>
            <button
              type="submit"
              className="w-full py-3 rounded-xl bg-blue-900 text-white text-sm font-semibold hover:bg-blue-800 cursor-pointer"
            >
              Add Branch & Finish
            </button>
            <button
              type="button"
              onClick={() => setAuthStep('profile_setup')}
              className="w-full py-2 text-xs font-medium text-slate-600 hover:text-slate-900 cursor-pointer"
            >
              Skip adding extra branch
            </button>
          </form>
        )}

        {authStep === 'profile_setup' && (
          <div className="text-center py-4 space-y-5">
            <div className="w-14 h-14 rounded-2xl bg-emerald-50 text-emerald-700 flex items-center justify-center mx-auto">
              <UserCheck className="w-7 h-7" />
            </div>
            <div>
              <h2 className="font-display text-xl font-bold text-slate-900">Workspace ready</h2>
              <p className="text-sm text-slate-600 mt-1">
                {bizName} is configured for {BUSINESS_TYPE_META[bizType].label}.
              </p>
            </div>
            <button
              type="button"
              onClick={completeAuthDemo}
              className="w-full py-3 rounded-xl bg-blue-900 text-white text-sm font-semibold hover:bg-blue-800 cursor-pointer"
            >
              Launch Dashboard
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
