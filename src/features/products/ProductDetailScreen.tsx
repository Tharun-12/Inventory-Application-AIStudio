import React, { useState } from 'react';
import {
  Edit3,
  Trash2,
  ArrowLeftRight,
  SlidersHorizontal,
  Archive,
  RotateCcw,
} from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import {
  computeStockStatus,
  formatDateTimeIN,
  formatINR,
  STOCK_STATUS_LABEL,
} from '../../core/utils/format';
import { ProductMedia } from '../../components/ProductMedia';
import { ScreenHeader, SheetModal } from '../../components/SharedUI';

export const ProductDetailScreen: React.FC = () => {
  const {
    db,
    route,
    goBack,
    navigate,
    getProductStock,
    getBranchStock,
    toggleProductStatus,
    deleteProduct,
    adjustStock,
    effectiveBranchId,
    currentRole,
  } = useAppStore();

  const productId = Number(route.params?.productId);
  const product = db.products.find((p) => p.id === productId);

  const [tab, setTab] = useState<'movements' | 'sales' | 'purchases'>('movements');
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [adjustOpen, setAdjustOpen] = useState(false);
  const [adjBranchId, setAdjBranchId] = useState(effectiveBranchId);
  const [adjQty, setAdjQty] = useState(String(product ? getBranchStock(product.id, effectiveBranchId) : 0));
  const [adjNote, setAdjNote] = useState('');

  if (!product) {
    return (
      <div>
        <ScreenHeader title="Product Not Found" onBack={goBack} />
        <p className="p-6 text-sm text-slate-600">This product may have been removed.</p>
      </div>
    );
  }

  const totalQty = getProductStock(product.id, 'all');
  const status = computeStockStatus(totalQty, product.minimumStock * db.branches.length, product.status);
  const statusMeta = STOCK_STATUS_LABEL[status];
  const category = db.categories.find((c) => c.id === product.categoryId);
  const margin = product.sellingPrice - product.purchasePrice;
  const marginPct = product.sellingPrice > 0 ? ((margin / product.sellingPrice) * 100).toFixed(1) : '0';

  const movements = db.stockMovements.filter((m) => m.productId === product.id);
  const productSales = db.sales.filter((s) => s.items.some((i) => i.productId === product.id));
  const productPurchases = db.purchases.filter((p) => p.items.some((i) => i.productId === product.id));

  const canModify = currentRole !== 'cashier';

  return (
    <div className="min-h-full bg-[#F4F6FA] pb-10">
      <ScreenHeader
        title={product.name}
        subtitle={`${product.sku} · ${category?.name ?? 'General'}`}
        onBack={goBack}
      />

      <div className="p-4 sm:p-6 max-w-4xl mx-auto space-y-5 animate-kosh-fade">
        {/* Hero Detail Card */}
        <div className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5 flex flex-col sm:flex-row gap-5">
          <ProductMedia product={product} className="w-full sm:w-44 aspect-square rounded-xl" />
          <div className="flex-1 min-w-0 flex flex-col justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 text-xs text-slate-500">
                <span>{product.brand}</span>
                <span>·</span>
                <span className={`font-semibold ${statusMeta.textClass}`}>{statusMeta.label}</span>
              </div>
              <h2 className="font-display text-xl font-bold text-slate-900 mt-1">{product.name}</h2>
              <p className="text-sm text-slate-600 mt-1.5 leading-relaxed">{product.description}</p>
              <div className="mt-3 text-xs text-slate-500 space-x-2 font-mono">
                <span>SKU: {product.sku}</span>
                {product.barcode && <span>· Barcode: {product.barcode}</span>}
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-3 border-t border-slate-100">
              <div>
                <p className="text-[11px] text-slate-500">Selling Price</p>
                <p className="font-mono text-base font-bold text-slate-900 tabular-nums">
                  {formatINR(product.sellingPrice)}
                </p>
              </div>
              <div>
                <p className="text-[11px] text-slate-500">Purchase Price</p>
                <p className="font-mono text-base font-semibold text-slate-700 tabular-nums">
                  {formatINR(product.purchasePrice)}
                </p>
              </div>
              <div>
                <p className="text-[11px] text-slate-500">Total Stock</p>
                <p className="font-mono text-base font-bold text-blue-900 tabular-nums">
                  {totalQty} {product.unit}
                </p>
              </div>
              <div>
                <p className="text-[11px] text-slate-500">Gross Margin</p>
                <p className="font-mono text-base font-semibold text-emerald-700 tabular-nums">
                  {marginPct}%
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Separate Actions Bar (Edit & Delete strictly separate from card tap) */}
        {canModify && (
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
            <button
              type="button"
              onClick={() => navigate('product_form', { productId: product.id })}
              className="py-2.5 px-3 rounded-xl bg-blue-900 text-white text-xs sm:text-sm font-medium flex items-center justify-center gap-1.5 hover:bg-blue-800 cursor-pointer"
            >
              <Edit3 className="w-4 h-4" /> Edit
            </button>
            <button
              type="button"
              onClick={() => {
                setAdjQty(String(getBranchStock(product.id, adjBranchId)));
                setAdjustOpen(true);
              }}
              className="py-2.5 px-3 rounded-xl bg-white border border-slate-200 text-slate-800 text-xs sm:text-sm font-medium flex items-center justify-center gap-1.5 hover:bg-slate-50 cursor-pointer"
            >
              <SlidersHorizontal className="w-4 h-4" /> Adjust Stock
            </button>
            <button
              type="button"
              onClick={() => navigate('transfer_form', { productId: product.id })}
              className="py-2.5 px-3 rounded-xl bg-white border border-slate-200 text-slate-800 text-xs sm:text-sm font-medium flex items-center justify-center gap-1.5 hover:bg-slate-50 cursor-pointer"
            >
              <ArrowLeftRight className="w-4 h-4" /> Transfer
            </button>
            <button
              type="button"
              onClick={() => toggleProductStatus(product.id)}
              className="py-2.5 px-3 rounded-xl bg-white border border-slate-200 text-slate-700 text-xs sm:text-sm font-medium flex items-center justify-center gap-1.5 hover:bg-slate-50 cursor-pointer"
            >
              {product.status === 'active' ? (
                <>
                  <Archive className="w-4 h-4" /> Archive
                </>
              ) : (
                <>
                  <RotateCcw className="w-4 h-4" /> Activate
                </>
              )}
            </button>
            <button
              type="button"
              onClick={() => setConfirmDelete(true)}
              className="col-span-2 sm:col-span-1 py-2.5 px-3 rounded-xl bg-white border border-red-200 text-red-700 text-xs sm:text-sm font-medium flex items-center justify-center gap-1.5 hover:bg-red-50 cursor-pointer"
            >
              <Trash2 className="w-4 h-4" /> Delete
            </button>
          </div>
        )}

        {/* Industry-Specific Attributes */}
        {(product.jewelleryAttributes ||
          product.clothingAttributes ||
          product.electronicsAttributes ||
          product.wholesaleAttributes) && (
          <div className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5">
            <h3 className="font-display text-sm font-bold text-slate-900 mb-3">
              {product.jewelleryAttributes
                ? 'Jewellery Specifications'
                : product.clothingAttributes
                ? 'Apparel & Variant Specifications'
                : product.electronicsAttributes
                ? 'Electronics & Warranty Specifications'
                : 'Wholesale Pricing Specifications'}
            </h3>
            {product.jewelleryAttributes && (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-sm">
                <Spec label="Metal Type" value={product.jewelleryAttributes.metalType} />
                <Spec label="Purity" value={product.jewelleryAttributes.purity} />
                <Spec label="Gross Weight" value={`${product.jewelleryAttributes.grossWeight} g`} mono />
                <Spec label="Net Weight" value={`${product.jewelleryAttributes.netWeight} g`} mono />
                <Spec label="Stone Weight" value={`${product.jewelleryAttributes.stoneWeight} g`} mono />
                <Spec label="Making Charges" value={formatINR(product.jewelleryAttributes.makingCharges)} mono />
                <Spec label="Wastage" value={`${product.jewelleryAttributes.wastagePercentage}%`} mono />
                <Spec label="HSN Code" value={product.jewelleryAttributes.hsnCode} mono />
              </div>
            )}
            {product.clothingAttributes && (
              <div className="space-y-3">
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-sm">
                  <Spec label="Sizes" value={product.clothingAttributes.size} />
                  <Spec label="Colour" value={product.clothingAttributes.colour} />
                  <Spec label="Fabric" value={product.clothingAttributes.fabric} />
                  <Spec label="Style" value={product.clothingAttributes.style} />
                </div>
                {product.clothingAttributes.variants.length > 0 && (
                  <div className="pt-3 border-t border-slate-100">
                    <p className="text-xs font-medium text-slate-500 mb-2">Variants</p>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                      {product.clothingAttributes.variants.map((v) => (
                        <div key={v.skuSuffix} className="px-3 py-2 rounded-lg bg-slate-50 border border-slate-100 flex items-center justify-between text-xs">
                          <span className="font-medium text-slate-800">{v.size} · {v.colour}</span>
                          <span className="font-mono font-semibold text-slate-700">{v.qty}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
            {product.electronicsAttributes && (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-sm">
                <Spec label="Brand" value={product.electronicsAttributes.brand} />
                <Spec label="Model Number" value={product.electronicsAttributes.modelNumber} mono />
                <Spec label="Serial Number" value={product.electronicsAttributes.serialNumber || '—'} mono />
                <Spec label="IMEI" value={product.electronicsAttributes.imei || '—'} mono />
                <Spec label="Warranty" value={product.electronicsAttributes.warrantyPeriod} />
                <Spec label="Tax Rate" value={`${product.taxPercentage}% GST`} mono />
              </div>
            )}
            {product.wholesaleAttributes && (
              <div className="space-y-3">
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-sm">
                  <Spec label="Bulk Price" value={formatINR(product.wholesaleAttributes.bulkPrice)} mono />
                  <Spec label="Min Order Qty" value={`${product.wholesaleAttributes.minimumOrderQuantity} ${product.unit}`} mono />
                  <Spec label="Unit Measure" value={product.wholesaleAttributes.unitOfMeasurement} />
                </div>
                <div className="pt-3 border-t border-slate-100 flex flex-wrap gap-3 text-xs">
                  {product.wholesaleAttributes.priceTiers.map((t) => (
                    <span key={t.minQty} className="text-slate-700">
                      {t.minQty}+ units: <strong className="font-mono">{formatINR(t.unitPrice)}</strong>
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Branch-wise Stock */}
        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="px-4 py-3.5 border-b border-slate-100">
            <h3 className="font-display text-sm font-bold text-slate-900">Branch-wise Stock</h3>
          </div>
          <div className="divide-y divide-slate-100">
            {db.branches.map((branch) => {
              const qty = getBranchStock(product.id, branch.id);
              const bStatus = computeStockStatus(qty, product.minimumStock, product.status);
              return (
                <div key={branch.id} className="px-4 py-3 flex items-center justify-between text-sm">
                  <div>
                    <p className="font-medium text-slate-900">{branch.name}</p>
                    <p className="text-xs text-slate-500 font-mono">{branch.code} · Min {product.minimumStock}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-mono font-bold text-slate-900 tabular-nums">
                      {qty} {product.unit}
                    </p>
                    <p className={`text-xs font-medium ${STOCK_STATUS_LABEL[bStatus].textClass}`}>
                      {STOCK_STATUS_LABEL[bStatus].label}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* History Tabs */}
        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="flex border-b border-slate-200 px-3 pt-2 gap-1">
            {([
              ['movements', `Stock History (${movements.length})`],
              ['sales', `Sales (${productSales.length})`],
              ['purchases', `Purchases (${productPurchases.length})`],
            ] as const).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setTab(key)}
                className={`px-3 py-2 text-xs font-semibold border-b-2 transition cursor-pointer whitespace-nowrap ${
                  tab === key ? 'border-blue-900 text-blue-900' : 'border-transparent text-slate-500 hover:text-slate-800'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="divide-y divide-slate-100">
            {tab === 'movements' &&
              (movements.length === 0 ? (
                <p className="p-6 text-sm text-slate-500 text-center">No stock movements logged yet.</p>
              ) : (
                movements.map((m) => (
                  <div key={m.id} className="px-4 py-3 flex items-center justify-between gap-3 text-xs">
                    <div className="min-w-0">
                      <p className="font-semibold text-slate-900 capitalize">
                        {m.type.replace(/_/g, ' ')} · <span className="font-mono">{m.reference}</span>
                      </p>
                      <p className="text-slate-500 mt-0.5 truncate">
                        {m.note} · {formatDateTimeIN(m.createdAt)}
                      </p>
                    </div>
                    <span className={`font-mono text-sm font-bold tabular-nums shrink-0 ${m.quantityChange >= 0 ? 'text-emerald-700' : 'text-red-700'}`}>
                      {m.quantityChange >= 0 ? `+${m.quantityChange}` : m.quantityChange}
                    </span>
                  </div>
                ))
              ))}

            {tab === 'sales' &&
              (productSales.length === 0 ? (
                <p className="p-6 text-sm text-slate-500 text-center">No sales recorded for this item.</p>
              ) : (
                productSales.map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => navigate('sale_detail', { saleId: s.id })}
                    className="w-full px-4 py-3 flex items-center justify-between text-left hover:bg-slate-50 text-xs cursor-pointer"
                  >
                    <div>
                      <p className="font-semibold text-slate-900 font-mono">{s.invoiceNumber}</p>
                      <p className="text-slate-500">{s.customerName} · {formatDateTimeIN(s.createdAt)}</p>
                    </div>
                    <span className="font-mono font-bold text-slate-900">{formatINR(s.totalAmount)}</span>
                  </button>
                ))
              ))}

            {tab === 'purchases' &&
              (productPurchases.length === 0 ? (
                <p className="p-6 text-sm text-slate-500 text-center">No purchases recorded for this item.</p>
              ) : (
                productPurchases.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => navigate('purchase_detail', { purchaseId: p.id })}
                    className="w-full px-4 py-3 flex items-center justify-between text-left hover:bg-slate-50 text-xs cursor-pointer"
                  >
                    <div>
                      <p className="font-semibold text-slate-900 font-mono">{p.purchaseNumber}</p>
                      <p className="text-slate-500">{p.supplierName} · {p.status}</p>
                    </div>
                    <span className="font-mono font-bold text-slate-900">{formatINR(p.totalAmount)}</span>
                  </button>
                ))
              ))}
          </div>
        </div>
      </div>

      {/* Quick Adjust Modal */}
      <SheetModal
        open={adjustOpen}
        onClose={() => setAdjustOpen(false)}
        title="Adjust Stock"
        subtitle={product.name}
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            adjustStock({
              branchId: adjBranchId,
              productId: product.id,
              newQuantity: Math.max(0, Number(adjQty) || 0),
              reason: 'manual_correction',
              note: adjNote,
            });
            setAdjustOpen(false);
          }}
          className="space-y-4"
        >
          <label className="block">
            <span className="text-xs font-medium text-slate-700">Branch</span>
            <select
              value={adjBranchId}
              onChange={(e) => {
                const bid = Number(e.target.value);
                setAdjBranchId(bid);
                setAdjQty(String(getBranchStock(product.id, bid)));
              }}
              className="mt-1 w-full px-3 py-2.5 rounded-lg border border-slate-300 text-sm"
            >
              {db.branches.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.name} (Current: {getBranchStock(product.id, b.id)})
                </option>
              ))}
            </select>
          </label>
          <label className="block">
            <span className="text-xs font-medium text-slate-700">New Exact Quantity</span>
            <input
              type="number"
              min={0}
              required
              value={adjQty}
              onChange={(e) => setAdjQty(e.target.value)}
              className="mt-1 w-full px-3 py-2.5 rounded-lg border border-slate-300 text-sm font-mono"
            />
          </label>
          <label className="block">
            <span className="text-xs font-medium text-slate-700">Reason / Note</span>
            <input
              type="text"
              value={adjNote}
              onChange={(e) => setAdjNote(e.target.value)}
              placeholder="e.g. Physical shelf count correction"
              className="mt-1 w-full px-3 py-2.5 rounded-lg border border-slate-300 text-sm"
            />
          </label>
          <button
            type="submit"
            className="w-full py-3 rounded-xl bg-blue-900 text-white text-sm font-semibold hover:bg-blue-800 cursor-pointer"
          >
            Save Stock Adjustment
          </button>
        </form>
      </SheetModal>

      {/* Delete Confirmation Modal */}
      <SheetModal
        open={confirmDelete}
        onClose={() => setConfirmDelete(false)}
        title="Delete product?"
        subtitle="This removes the product and its branch stock from the local prototype."
      >
        <div className="space-y-4">
          <p className="text-sm text-slate-600">
            Are you sure you want to delete <strong>{product.name}</strong> ({product.sku})? Consider archiving instead to preserve history.
          </p>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setConfirmDelete(false)}
              className="flex-1 py-2.5 rounded-lg border border-slate-300 text-sm font-medium text-slate-700 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={() => {
                deleteProduct(product.id);
                setConfirmDelete(false);
                navigate('inventory', undefined, true);
              }}
              className="flex-1 py-2.5 rounded-lg bg-red-700 text-white text-sm font-semibold hover:bg-red-800 cursor-pointer"
            >
              Delete Product
            </button>
          </div>
        </div>
      </SheetModal>
    </div>
  );
};

const Spec: React.FC<{ label: string; value: string; mono?: boolean }> = ({ label, value, mono }) => (
  <div>
    <p className="text-[11px] text-slate-500">{label}</p>
    <p className={`text-slate-900 font-medium mt-0.5 ${mono ? 'font-mono tabular-nums' : ''}`}>{value}</p>
  </div>
);
