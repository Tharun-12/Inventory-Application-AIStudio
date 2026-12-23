import React, { useState } from 'react';
import { RotateCcw, Code2 } from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import { BUSINESS_TYPE_META, BusinessType } from '../../models/types';
import { API_BASE_URL, API_ENDPOINTS, REACT_NATIVE_SCREEN_MAP } from '../../services/api/endpoints';
import { ScreenHeader } from '../../components/SharedUI';

export const SettingsScreen: React.FC = () => {
  const { db, goBack, updateCompany, addCategory, addTax, addUnit, resetDemoData } = useAppStore();
  const [name, setName] = useState(db.company.name);
  const [gstNumber, setGstNumber] = useState(db.company.gstNumber);
  const [invoicePrefix, setInvoicePrefix] = useState(db.company.invoicePrefix);
  const [bizType, setBizType] = useState<BusinessType>(db.company.businessType);
  const [newCat, setNewCat] = useState('');
  const [newUnit, setNewUnit] = useState('');
  const [newTaxName, setNewTaxName] = useState('');
  const [newTaxPct, setNewTaxPct] = useState('');

  return (
    <div className="min-h-full bg-[#F4F6FA] pb-14">
      <ScreenHeader title="Settings & Architecture" subtitle="Frontend prototype configuration & RN conversion map" onBack={goBack} />

      <div className="p-4 sm:p-6 max-w-4xl mx-auto space-y-5 animate-kosh-fade">
        {/* Business Profile */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            updateCompany({ name, gstNumber, invoicePrefix, businessType: bizType });
          }}
          className="bg-white border border-slate-200 rounded-xl p-5 space-y-4"
        >
          <h2 className="font-display text-sm font-bold text-slate-900">Business Profile & Invoice Settings</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <label className="block">
              <span className="text-xs font-medium text-slate-700">Business Name</span>
              <input value={name} onChange={(e) => setName(e.target.value)} className={inp} />
            </label>
            <label className="block">
              <span className="text-xs font-medium text-slate-700">Business Type</span>
              <select value={bizType} onChange={(e) => setBizType(e.target.value as BusinessType)} className={inp}>
                {(Object.keys(BUSINESS_TYPE_META) as BusinessType[]).map((bt) => (
                  <option key={bt} value={bt}>{BUSINESS_TYPE_META[bt].label}</option>
                ))}
              </select>
            </label>
            <label className="block">
              <span className="text-xs font-medium text-slate-700">GSTIN</span>
              <input value={gstNumber} onChange={(e) => setGstNumber(e.target.value.toUpperCase())} className={`${inp} font-mono`} />
            </label>
            <label className="block">
              <span className="text-xs font-medium text-slate-700">Invoice Number Prefix</span>
              <input value={invoicePrefix} onChange={(e) => setInvoicePrefix(e.target.value.toUpperCase())} className={`${inp} font-mono`} />
            </label>
          </div>
          <button type="submit" className="px-4 py-2 rounded-lg bg-blue-900 text-white text-xs font-semibold hover:bg-blue-800 cursor-pointer">
            Save Business Settings
          </button>
        </form>

        {/* Categories, Taxes & Units */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-3">
            <h3 className="font-display text-sm font-bold text-slate-900">Product Categories</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              {db.categories.map((c) => c.name).join(' · ')}
            </p>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!newCat.trim()) return;
                addCategory(newCat.trim(), 'all');
                setNewCat('');
              }}
              className="flex gap-2"
            >
              <input value={newCat} onChange={(e) => setNewCat(e.target.value)} placeholder="New category" className="flex-1 px-3 py-2 rounded-lg border border-slate-300 text-xs" />
              <button type="submit" className="px-3 py-2 rounded-lg bg-slate-900 text-white text-xs font-medium cursor-pointer">Add</button>
            </form>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-3">
            <h3 className="font-display text-sm font-bold text-slate-900">Units of Measurement</h3>
            <p className="text-xs text-slate-600 leading-relaxed">{db.units.join(' · ')}</p>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!newUnit.trim()) return;
                addUnit(newUnit.trim());
                setNewUnit('');
              }}
              className="flex gap-2"
            >
              <input value={newUnit} onChange={(e) => setNewUnit(e.target.value)} placeholder="New unit" className="flex-1 px-3 py-2 rounded-lg border border-slate-300 text-xs" />
              <button type="submit" className="px-3 py-2 rounded-lg bg-slate-900 text-white text-xs font-medium cursor-pointer">Add</button>
            </form>
          </div>
        </div>

        {/* Tax Slabs */}
        <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-3">
          <h3 className="font-display text-sm font-bold text-slate-900">Tax Configuration (GST)</h3>
          <div className="divide-y divide-slate-100 text-xs">
            {db.taxes.map((t) => (
              <div key={t.id} className="py-2 flex justify-between">
                <span className="text-slate-800">{t.name}</span>
                <span className="font-mono font-semibold text-slate-700">{t.percentage}%</span>
              </div>
            ))}
          </div>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!newTaxName.trim()) return;
              addTax(newTaxName.trim(), Number(newTaxPct) || 0);
              setNewTaxName(''); setNewTaxPct('');
            }}
            className="flex gap-2"
          >
            <input value={newTaxName} onChange={(e) => setNewTaxName(e.target.value)} placeholder="Slab name" className="flex-1 px-3 py-2 rounded-lg border border-slate-300 text-xs" />
            <input type="number" min={0} max={50} value={newTaxPct} onChange={(e) => setNewTaxPct(e.target.value)} placeholder="%" className="w-20 px-3 py-2 rounded-lg border border-slate-300 text-xs font-mono" />
            <button type="submit" className="px-3 py-2 rounded-lg bg-slate-900 text-white text-xs font-medium cursor-pointer">Add</button>
          </form>
        </div>

        {/* Simulated Integrations Disclosure */}
        <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-1.5 text-xs text-slate-600">
          <h3 className="font-display text-sm font-bold text-slate-900">Prototype Scope Notice</h3>
          <p>All inventory, POS billing, payment collection, barcode scanning, invoice printing, WhatsApp reminders, OTP verification, and authentication flows in this preview are simulated locally in browser memory (<span className="font-mono">localStorage</span>). No live backend, payment gateway, thermal printer, or WhatsApp service is connected.</p>
        </div>

        {/* React Native + Expo & REST API Integration Reference */}
        <div className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5 space-y-3">
          <div className="flex items-center gap-2">
            <Code2 className="w-4 h-4 text-blue-900" />
            <h3 className="font-display text-sm font-bold text-slate-900">
              React Native (Expo Router) & REST API Readiness
            </h3>
          </div>
          <p className="text-xs text-slate-600">
            This interactive prototype mirrors the exact Expo feature folder architecture and typed REST API layer prepared for your separate Node.js + Express + MySQL backend (<span className="font-mono">{API_BASE_URL}</span>).
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1 text-[11px] font-mono text-slate-600">
            <div className="p-2.5 bg-slate-50 border border-slate-100 rounded-lg">
              <p className="font-semibold text-slate-800 mb-1">Products & Inventory</p>
              <p>{API_ENDPOINTS.products.list}</p>
              <p>{API_ENDPOINTS.products.create}</p>
              <p>{API_ENDPOINTS.inventory.adjust}</p>
            </div>
            <div className="p-2.5 bg-slate-50 border border-slate-100 rounded-lg">
              <p className="font-semibold text-slate-800 mb-1">Sales & Transfers</p>
              <p>{API_ENDPOINTS.sales.create}</p>
              <p>{API_ENDPOINTS.transfers.approve(1)}</p>
              <p>{API_ENDPOINTS.transfers.receive(1)}</p>
            </div>
          </div>
          <p className="text-[11px] text-slate-500">
            Mapped Expo Router screens documented: {Object.keys(REACT_NATIVE_SCREEN_MAP).length} routes inside <span className="font-mono">src/services/api/endpoints.ts</span>.
          </p>
        </div>

        {/* Reset Demo Data */}
        <button
          type="button"
          onClick={resetDemoData}
          className="w-full py-3 rounded-xl bg-white border border-red-200 text-red-700 text-sm font-semibold hover:bg-red-50 flex items-center justify-center gap-2 cursor-pointer"
        >
          <RotateCcw className="w-4 h-4" /> Reset Demo Data to Initial State
        </button>
      </div>
    </div>
  );
};

const inp = 'mt-1 w-full px-3 py-2.5 rounded-lg border border-slate-300 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-600';
