import React, { useState } from 'react';
import { useAppStore } from '../../store/useAppStore';
import { BusinessType, BUSINESS_TYPE_META } from '../../models/types';
import { ScreenHeader } from '../../components/SharedUI';

export const ProductFormScreen: React.FC = () => {
  const { db, route, goBack, saveProduct, navigate, effectiveBranchId } = useAppStore();
  const editId = route.params?.productId ? Number(route.params.productId) : undefined;
  const existing = editId ? db.products.find((p) => p.id === editId) : undefined;

  const [name, setName] = useState(existing?.name ?? '');
  const [sku, setSku] = useState(existing?.sku ?? `SKU-${Math.floor(1000 + Math.random() * 9000)}`);
  const [barcode, setBarcode] = useState(existing?.barcode ?? '');
  const [categoryId, setCategoryId] = useState(existing?.categoryId ?? db.categories[0]?.id ?? 1);
  const [brand, setBrand] = useState(existing?.brand ?? '');
  const [description, setDescription] = useState(existing?.description ?? '');
  const [purchasePrice, setPurchasePrice] = useState(String(existing?.purchasePrice ?? ''));
  const [sellingPrice, setSellingPrice] = useState(String(existing?.sellingPrice ?? ''));
  const [taxPercentage, setTaxPercentage] = useState(String(existing?.taxPercentage ?? db.company.defaultTaxPercentage));
  const [unit, setUnit] = useState(existing?.unit ?? 'Piece');
  const [minimumStock, setMinimumStock] = useState(String(existing?.minimumStock ?? '5'));
  const [openingStock, setOpeningStock] = useState('10');
  const [branchId, setBranchId] = useState(effectiveBranchId);
  const [bizType, setBizType] = useState<BusinessType>(existing?.businessType ?? db.company.businessType);

  // Industry-specific fields
  const [jMetal, setJMetal] = useState<'Gold' | 'Silver' | 'Platinum' | 'Diamond'>(existing?.jewelleryAttributes?.metalType ?? 'Gold');
  const [jPurity, setJPurity] = useState(existing?.jewelleryAttributes?.purity ?? '22K (916)');
  const [jGross, setJGross] = useState(String(existing?.jewelleryAttributes?.grossWeight ?? '10'));
  const [jNet, setJNet] = useState(String(existing?.jewelleryAttributes?.netWeight ?? '9.5'));
  const [jStone, setJStone] = useState(String(existing?.jewelleryAttributes?.stoneWeight ?? '0.5'));
  const [jMaking, setJMaking] = useState(String(existing?.jewelleryAttributes?.makingCharges ?? '4500'));
  const [jWastage, setJWastage] = useState(String(existing?.jewelleryAttributes?.wastagePercentage ?? '3.5'));
  const [jHsn, setJHsn] = useState(existing?.jewelleryAttributes?.hsnCode ?? '71131910');

  const [cSize, setCSize] = useState(existing?.clothingAttributes?.size ?? 'S, M, L, XL');
  const [cColour, setCColour] = useState(existing?.clothingAttributes?.colour ?? 'Indigo Blue');
  const [cFabric, setCFabric] = useState(existing?.clothingAttributes?.fabric ?? '100% Cotton');
  const [cStyle, setCStyle] = useState(existing?.clothingAttributes?.style ?? 'Regular Fit');

  const [eModel, setEModel] = useState(existing?.electronicsAttributes?.modelNumber ?? '');
  const [eSerial, setESerial] = useState(existing?.electronicsAttributes?.serialNumber ?? '');
  const [eImei, setEImei] = useState(existing?.electronicsAttributes?.imei ?? '');
  const [eWarranty, setEWarranty] = useState(existing?.electronicsAttributes?.warrantyPeriod ?? '12 Months');

  const [wBulk, setWBulk] = useState(String(existing?.wholesaleAttributes?.bulkPrice ?? ''));
  const [wMoq, setWMoq] = useState(String(existing?.wholesaleAttributes?.minimumOrderQuantity ?? '10'));
  const [wUom, setWUom] = useState(existing?.wholesaleAttributes?.unitOfMeasurement ?? 'Carton');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const saved = saveProduct(
      {
        id: existing?.id,
        name: name.trim(),
        sku: sku.trim().toUpperCase(),
        barcode: barcode.trim() || undefined,
        categoryId,
        brand: brand.trim() || 'House Brand',
        description: description.trim() || 'Commercial retail product.',
        imageUrl: existing?.imageUrl,
        vectorKind: existing?.vectorKind,
        purchasePrice: Number(purchasePrice) || 0,
        sellingPrice: Number(sellingPrice) || 0,
        taxPercentage: Number(taxPercentage) || 0,
        unit,
        status: existing?.status ?? 'active',
        businessType: bizType,
        minimumStock: Number(minimumStock) || 5,
        jewelleryAttributes:
          bizType === 'jewellery'
            ? {
                metalType: jMetal,
                purity: jPurity,
                grossWeight: Number(jGross) || 0,
                netWeight: Number(jNet) || 0,
                stoneWeight: Number(jStone) || 0,
                makingCharges: Number(jMaking) || 0,
                wastagePercentage: Number(jWastage) || 0,
                hsnCode: jHsn,
              }
            : undefined,
        clothingAttributes:
          bizType === 'clothing'
            ? {
                size: cSize,
                colour: cColour,
                fabric: cFabric,
                style: cStyle,
                variants: existing?.clothingAttributes?.variants ?? [],
              }
            : undefined,
        electronicsAttributes:
          bizType === 'electronics'
            ? {
                brand: brand.trim() || 'Generic',
                modelNumber: eModel,
                serialNumber: eSerial || undefined,
                imei: eImei || undefined,
                warrantyPeriod: eWarranty,
              }
            : undefined,
        wholesaleAttributes:
          bizType === 'wholesale'
            ? {
                bulkPrice: Number(wBulk) || Number(sellingPrice) || 0,
                minimumOrderQuantity: Number(wMoq) || 1,
                unitOfMeasurement: wUom,
                priceTiers: [
                  { minQty: 1, unitPrice: Number(sellingPrice) || 0 },
                  { minQty: Number(wMoq) || 10, unitPrice: Number(wBulk) || Number(sellingPrice) || 0 },
                ],
              }
            : undefined,
      },
      existing ? 0 : Number(openingStock) || 0,
      branchId
    );
    navigate('product_detail', { productId: saved.id }, false);
  };

  return (
    <div className="min-h-full bg-[#F4F6FA] pb-10">
      <ScreenHeader
        title={existing ? 'Edit Product' : 'Add Product'}
        subtitle={existing ? existing.sku : 'Common + industry-specific attributes'}
        onBack={goBack}
      />

      <form onSubmit={handleSubmit} className="p-4 sm:p-6 max-w-3xl mx-auto space-y-5 animate-kosh-fade">
        <div className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5 space-y-4">
          <h2 className="font-display text-sm font-bold text-slate-900">Basic information</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <Field label="Product Name" required>
              <input value={name} onChange={(e) => setName(e.target.value)} required className={inputCls} placeholder="e.g. Gold Bangle 22K" />
            </Field>
            <Field label="Brand">
              <input value={brand} onChange={(e) => setBrand(e.target.value)} className={inputCls} placeholder="e.g. Sri Vasavi Heritage" />
            </Field>
            <Field label="SKU" required>
              <input value={sku} onChange={(e) => setSku(e.target.value)} required className={`${inputCls} font-mono`} />
            </Field>
            <Field label="Barcode">
              <input value={barcode} onChange={(e) => setBarcode(e.target.value)} className={`${inputCls} font-mono`} placeholder="89012345..." />
            </Field>
            <Field label="Category">
              <select value={categoryId} onChange={(e) => setCategoryId(Number(e.target.value))} className={inputCls}>
                {db.categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </Field>
            <Field label="Attribute Template">
              <select value={bizType} onChange={(e) => setBizType(e.target.value as BusinessType)} className={inputCls}>
                {(Object.keys(BUSINESS_TYPE_META) as BusinessType[]).map((bt) => (
                  <option key={bt} value={bt}>{BUSINESS_TYPE_META[bt].shortLabel}</option>
                ))}
              </select>
            </Field>
          </div>
          <Field label="Description">
            <textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={2} className={inputCls} placeholder="Short catalogue description" />
          </Field>
        </div>

        {/* Pricing & Inventory */}
        <div className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5 space-y-4">
          <h2 className="font-display text-sm font-bold text-slate-900">Pricing, tax & stock</h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3.5">
            <Field label="Purchase Price (₹)" required>
              <input type="number" min={0} required value={purchasePrice} onChange={(e) => setPurchasePrice(e.target.value)} className={`${inputCls} font-mono`} />
            </Field>
            <Field label="Selling Price (₹)" required>
              <input type="number" min={0} required value={sellingPrice} onChange={(e) => setSellingPrice(e.target.value)} className={`${inputCls} font-mono`} />
            </Field>
            <Field label="Tax % (GST)">
              <select value={taxPercentage} onChange={(e) => setTaxPercentage(e.target.value)} className={`${inputCls} font-mono`}>
                {db.taxes.map((t) => <option key={t.id} value={t.percentage}>{t.percentage}%</option>)}
              </select>
            </Field>
            <Field label="Unit">
              <select value={unit} onChange={(e) => setUnit(e.target.value)} className={inputCls}>
                {db.units.map((u) => <option key={u} value={u}>{u}</option>)}
              </select>
            </Field>
            <Field label="Minimum Stock Alert">
              <input type="number" min={0} value={minimumStock} onChange={(e) => setMinimumStock(e.target.value)} className={`${inputCls} font-mono`} />
            </Field>
            {!existing && (
              <>
                <Field label="Opening Stock">
                  <input type="number" min={0} value={openingStock} onChange={(e) => setOpeningStock(e.target.value)} className={`${inputCls} font-mono`} />
                </Field>
                <Field label="Opening Branch">
                  <select value={branchId} onChange={(e) => setBranchId(Number(e.target.value))} className={inputCls}>
                    {db.branches.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
                  </select>
                </Field>
              </>
            )}
          </div>
        </div>

        {/* Industry-Specific Typed Fields */}
        {bizType === 'jewellery' && (
          <div className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5 space-y-4">
            <h2 className="font-display text-sm font-bold text-slate-900">Jewellery attributes</h2>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
              <Field label="Metal Type">
                <select value={jMetal} onChange={(e) => setJMetal(e.target.value as any)} className={inputCls}>
                  <option>Gold</option><option>Silver</option><option>Platinum</option><option>Diamond</option>
                </select>
              </Field>
              <Field label="Purity">
                <input value={jPurity} onChange={(e) => setJPurity(e.target.value)} className={inputCls} />
              </Field>
              <Field label="Gross Wt (g)">
                <input type="number" step="0.01" value={jGross} onChange={(e) => setJGross(e.target.value)} className={`${inputCls} font-mono`} />
              </Field>
              <Field label="Net Wt (g)">
                <input type="number" step="0.01" value={jNet} onChange={(e) => setJNet(e.target.value)} className={`${inputCls} font-mono`} />
              </Field>
              <Field label="Stone Wt (g)">
                <input type="number" step="0.01" value={jStone} onChange={(e) => setJStone(e.target.value)} className={`${inputCls} font-mono`} />
              </Field>
              <Field label="Making Charges (₹)">
                <input type="number" value={jMaking} onChange={(e) => setJMaking(e.target.value)} className={`${inputCls} font-mono`} />
              </Field>
              <Field label="Wastage %">
                <input type="number" step="0.1" value={jWastage} onChange={(e) => setJWastage(e.target.value)} className={`${inputCls} font-mono`} />
              </Field>
              <Field label="HSN Code">
                <input value={jHsn} onChange={(e) => setJHsn(e.target.value)} className={`${inputCls} font-mono`} />
              </Field>
            </div>
          </div>
        )}

        {bizType === 'clothing' && (
          <div className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5 space-y-4">
            <h2 className="font-display text-sm font-bold text-slate-900">Clothing attributes</h2>
            <div className="grid grid-cols-2 gap-3.5">
              <Field label="Size(s)"><input value={cSize} onChange={(e) => setCSize(e.target.value)} className={inputCls} /></Field>
              <Field label="Colour"><input value={cColour} onChange={(e) => setCColour(e.target.value)} className={inputCls} /></Field>
              <Field label="Fabric"><input value={cFabric} onChange={(e) => setCFabric(e.target.value)} className={inputCls} /></Field>
              <Field label="Style"><input value={cStyle} onChange={(e) => setCStyle(e.target.value)} className={inputCls} /></Field>
            </div>
          </div>
        )}

        {bizType === 'electronics' && (
          <div className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5 space-y-4">
            <h2 className="font-display text-sm font-bold text-slate-900">Electronics attributes</h2>
            <div className="grid grid-cols-2 gap-3.5">
              <Field label="Model Number"><input value={eModel} onChange={(e) => setEModel(e.target.value)} className={`${inputCls} font-mono`} /></Field>
              <Field label="Warranty Period"><input value={eWarranty} onChange={(e) => setEWarranty(e.target.value)} className={inputCls} /></Field>
              <Field label="Serial Number"><input value={eSerial} onChange={(e) => setESerial(e.target.value)} className={`${inputCls} font-mono`} /></Field>
              <Field label="IMEI (if applicable)"><input value={eImei} onChange={(e) => setEImei(e.target.value)} className={`${inputCls} font-mono`} /></Field>
            </div>
          </div>
        )}

        {bizType === 'wholesale' && (
          <div className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5 space-y-4">
            <h2 className="font-display text-sm font-bold text-slate-900">Wholesale pricing attributes</h2>
            <div className="grid grid-cols-3 gap-3.5">
              <Field label="Bulk Price (₹)"><input type="number" value={wBulk} onChange={(e) => setWBulk(e.target.value)} className={`${inputCls} font-mono`} /></Field>
              <Field label="Min Order Qty"><input type="number" value={wMoq} onChange={(e) => setWMoq(e.target.value)} className={`${inputCls} font-mono`} /></Field>
              <Field label="Unit Measure"><input value={wUom} onChange={(e) => setWUom(e.target.value)} className={inputCls} /></Field>
            </div>
          </div>
        )}

        <div className="flex gap-3">
          <button
            type="button"
            onClick={goBack}
            className="flex-1 py-3 rounded-xl bg-white border border-slate-300 text-sm font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="flex-1 py-3 rounded-xl bg-blue-900 text-white text-sm font-semibold hover:bg-blue-800 cursor-pointer"
          >
            {existing ? 'Save Changes' : 'Create Product'}
          </button>
        </div>
      </form>
    </div>
  );
};

const inputCls =
  'mt-1 w-full px-3 py-2.5 rounded-lg border border-slate-300 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-600';

const Field: React.FC<{ label: string; required?: boolean; children: React.ReactNode }> = ({
  label,
  required,
  children,
}) => (
  <label className="block">
    <span className="text-xs font-medium text-slate-700">
      {label} {required && <span className="text-red-600">*</span>}
    </span>
    {children}
  </label>
);
