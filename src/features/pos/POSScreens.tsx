import React, { useMemo, useState } from 'react';
import {
  Search,
  ScanBarcode,
  Plus,
  Minus,
  ShoppingCart,
  Trash2,
  CheckCircle2,
  Printer,
  Share2,
  ArrowRight,
} from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import { formatDateTimeIN, formatINR, PAYMENT_METHOD_LABEL } from '../../core/utils/format';
import { ProductMedia } from '../../components/ProductMedia';
import { BarcodeScannerModal, EmptyState, ScreenHeader } from '../../components/SharedUI';
import { PaymentMethod } from '../../models/types';

function computeCartTotals(
  cart: ReturnType<typeof useAppStore>['cart'],
  globalDiscount = 0
) {
  let subtotal = 0;
  let itemDiscount = 0;
  let tax = 0;
  for (const item of cart) {
    const lineSub = item.unitPrice * item.quantity;
    const disc = Math.round((lineSub * item.discountPercent) / 100);
    const taxable = Math.max(0, lineSub - disc);
    const lineTax = Math.round((taxable * item.taxPercentage) / 100);
    subtotal += lineSub;
    itemDiscount += disc;
    tax += lineTax;
  }
  const discount = itemDiscount + Math.max(0, globalDiscount);
  const grandTotal = Math.max(0, subtotal - discount + tax);
  return { subtotal, itemDiscount, discount, tax, grandTotal };
}

export const POSScreen: React.FC = () => {
  const {
    db,
    cart,
    addToCart,
    updateCartQty,
    effectiveBranchId,
    setSelectedBranchId,
    getBranchStock,
    navigate,
  } = useAppStore();

  const [query, setQuery] = useState('');
  const [catId, setCatId] = useState<number | 'all'>('all');
  const [scannerOpen, setScannerOpen] = useState(false);

  const branchName = db.branches.find((b) => b.id === effectiveBranchId)?.name ?? 'Branch';

  const products = useMemo(() => {
    const q = query.trim().toLowerCase();
    return db.products.filter((p) => {
      if (p.status !== 'active') return false;
      if (catId !== 'all' && p.categoryId !== catId) return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q) ||
        (p.barcode?.toLowerCase().includes(q) ?? false)
      );
    });
  }, [db.products, query, catId]);

  const totals = computeCartTotals(cart);
  const cartCount = cart.reduce((s, i) => s + i.quantity, 0);

  return (
    <div className="p-4 sm:p-6 max-w-6xl mx-auto pb-28 space-y-4 animate-kosh-fade">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <h1 className="font-display text-xl sm:text-2xl font-bold text-slate-900">POS Billing</h1>
          <p className="text-xs text-slate-500 mt-0.5">Billing from {branchName}</p>
        </div>
        <select
          value={effectiveBranchId}
          onChange={(e) => setSelectedBranchId(Number(e.target.value))}
          aria-label="Select billing branch"
          className="px-3 py-2 rounded-lg bg-white border border-slate-200 text-xs sm:text-sm font-medium text-slate-700 cursor-pointer"
        >
          {db.branches.map((b) => (
            <option key={b.id} value={b.id}>{b.name}</option>
          ))}
        </select>
      </div>

      {/* Search + Scanner */}
      <div className="flex items-center gap-2">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search products or SKU for quick billing..."
            className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-white border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-600"
          />
        </div>
        <button
          type="button"
          onClick={() => setScannerOpen(true)}
          className="px-3.5 py-2.5 rounded-xl bg-blue-900 text-white text-sm font-medium flex items-center gap-1.5 hover:bg-blue-800 whitespace-nowrap cursor-pointer shrink-0"
        >
          <ScanBarcode className="w-4 h-4" />
          <span className="hidden sm:inline">Scan</span>
        </button>
      </div>

      {/* Category Filter */}
      <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
        <button
          type="button"
          onClick={() => setCatId('all')}
          className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer ${
            catId === 'all' ? 'bg-slate-900 text-white' : 'bg-white border border-slate-200 text-slate-600'
          }`}
        >
          All
        </button>
        {db.categories.map((c) => (
          <button
            key={c.id}
            type="button"
            onClick={() => setCatId(c.id)}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer ${
              catId === c.id ? 'bg-slate-900 text-white' : 'bg-white border border-slate-200 text-slate-600'
            }`}
          >
            {c.name}
          </button>
        ))}
      </div>

      {/* Product Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
        {products.map((product) => {
          const available = getBranchStock(product.id, effectiveBranchId);
          const inCart = cart.find((i) => i.productId === product.id);
          const outOfStock = available <= 0;
          return (
            <div
              key={product.id}
              className={`bg-white border rounded-xl overflow-hidden flex flex-col justify-between ${
                inCart ? 'border-blue-600 ring-1 ring-blue-100' : 'border-slate-200'
              }`}
            >
              <div>
                <ProductMedia product={product} className="w-full aspect-square" />
                <div className="p-3">
                  <p className="text-[11px] font-mono text-slate-500 truncate">{product.sku}</p>
                  <h3 className="text-sm font-semibold text-slate-900 line-clamp-2 leading-snug mt-0.5 min-h-[2.4rem]">
                    {product.name}
                  </h3>
                  <div className="flex items-baseline justify-between mt-1.5">
                    <span className="font-mono text-sm font-bold text-slate-900 tabular-nums">
                      {formatINR(product.sellingPrice)}
                    </span>
                    <span className={`text-[11px] font-medium ${outOfStock ? 'text-red-700' : 'text-emerald-700'}`}>
                      {outOfStock ? 'Out' : `${available} left`}
                    </span>
                  </div>
                </div>
              </div>

              <div className="px-3 pb-3">
                {inCart ? (
                  <div className="flex items-center justify-between bg-blue-900 text-white rounded-lg overflow-hidden h-9">
                    <button
                      type="button"
                      onClick={() => updateCartQty(product.id, inCart.quantity - 1)}
                      className="w-10 h-full flex items-center justify-center hover:bg-blue-800 cursor-pointer"
                      aria-label="Decrease quantity"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <span className="font-mono text-sm font-bold tabular-nums">{inCart.quantity}</span>
                    <button
                      type="button"
                      onClick={() => updateCartQty(product.id, inCart.quantity + 1)}
                      className="w-10 h-full flex items-center justify-center hover:bg-blue-800 cursor-pointer"
                      aria-label="Increase quantity"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    disabled={outOfStock}
                    onClick={() => addToCart(product.id)}
                    className={`w-full h-9 rounded-lg text-xs font-semibold flex items-center justify-center gap-1 transition cursor-pointer ${
                      outOfStock
                        ? 'bg-slate-100 text-slate-400 cursor-not-allowed'
                        : 'bg-blue-50 text-blue-900 border border-blue-200 hover:bg-blue-100'
                    }`}
                  >
                    <Plus className="w-3.5 h-3.5" /> Add
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Sticky Cart Summary Bar */}
      {cartCount > 0 && (
        <div className="fixed bottom-16 lg:bottom-4 left-3 right-3 lg:left-[264px] lg:right-6 z-30">
          <button
            type="button"
            onClick={() => navigate('pos_cart')}
            className="w-full max-w-4xl mx-auto px-4 py-3.5 rounded-xl bg-blue-900 text-white shadow-xl flex items-center justify-between gap-3 hover:bg-blue-800 active:scale-[0.99] transition cursor-pointer"
          >
            <div className="flex items-center gap-3 text-left">
              <div className="w-9 h-9 rounded-lg bg-white/15 flex items-center justify-center shrink-0">
                <ShoppingCart className="w-4 h-4" />
              </div>
              <div>
                <p className="text-xs text-blue-100">{cartCount} item(s) · incl. GST</p>
                <p className="font-mono text-base font-bold tabular-nums">{formatINR(totals.grandTotal)}</p>
              </div>
            </div>
            <span className="text-sm font-semibold flex items-center gap-1 whitespace-nowrap">
              View Cart <ArrowRight className="w-4 h-4" />
            </span>
          </button>
        </div>
      )}

      <BarcodeScannerModal
        open={scannerOpen}
        onClose={() => setScannerOpen(false)}
        products={db.products}
        onScanProduct={(prod) => addToCart(prod.id)}
      />
    </div>
  );
};

export const POSCartScreen: React.FC = () => {
  const { db, cart, updateCartQty, updateCartDiscount, removeFromCart, clearCart, goBack, navigate } = useAppStore();
  const totals = computeCartTotals(cart);

  return (
    <div className="min-h-full bg-[#F4F6FA] pb-12">
      <ScreenHeader
        title="Billing Cart"
        subtitle={`${cart.reduce((s, i) => s + i.quantity, 0)} items selected`}
        onBack={goBack}
        right={
          cart.length > 0 ? (
            <button
              type="button"
              onClick={clearCart}
              className="text-xs font-medium text-red-700 hover:underline cursor-pointer"
            >
              Clear
            </button>
          ) : undefined
        }
      />

      <div className="p-4 sm:p-6 max-w-3xl mx-auto space-y-4 animate-kosh-fade">
        {cart.length === 0 ? (
          <EmptyState
            icon={<ShoppingCart className="w-6 h-6" />}
            title="Your cart is empty"
            description="Scan a barcode or tap products on the POS screen to start billing."
            actionLabel="Back to POS"
            onAction={() => navigate('pos')}
          />
        ) : (
          <>
            <div className="bg-white border border-slate-200 rounded-xl divide-y divide-slate-100 overflow-hidden">
              {cart.map((item) => {
                const product = db.products.find((p) => p.id === item.productId);
                if (!product) return null;
                const lineSub = item.unitPrice * item.quantity;
                const lineDisc = Math.round((lineSub * item.discountPercent) / 100);
                const lineTax = Math.round(((lineSub - lineDisc) * item.taxPercentage) / 100);
                const lineTotal = lineSub - lineDisc + lineTax;
                return (
                  <div key={item.productId} className="p-4 space-y-3">
                    <div className="flex items-start gap-3">
                      <ProductMedia product={product} className="w-12 h-12 rounded-lg" />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2">
                          <p className="text-sm font-semibold text-slate-900">{product.name}</p>
                          <button
                            type="button"
                            onClick={() => removeFromCart(item.productId)}
                            className="text-slate-400 hover:text-red-700 p-1 cursor-pointer"
                            aria-label="Remove item"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                        <p className="text-xs text-slate-500 font-mono">
                          {formatINR(item.unitPrice)} × {item.quantity} · GST {item.taxPercentage}%
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-2">
                        <div className="flex items-center border border-slate-300 rounded-lg overflow-hidden h-8">
                          <button type="button" onClick={() => updateCartQty(item.productId, item.quantity - 1)} className="w-8 h-full flex items-center justify-center hover:bg-slate-100 cursor-pointer">
                            <Minus className="w-3 h-3" />
                          </button>
                          <span className="px-2.5 font-mono text-xs font-bold tabular-nums">{item.quantity}</span>
                          <button type="button" onClick={() => updateCartQty(item.productId, item.quantity + 1)} className="w-8 h-full flex items-center justify-center hover:bg-slate-100 cursor-pointer">
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>

                        <label className="flex items-center gap-1 text-xs text-slate-600">
                          <span>Disc %</span>
                          <input
                            type="number"
                            min={0}
                            max={100}
                            value={item.discountPercent}
                            onChange={(e) => updateCartDiscount(item.productId, Number(e.target.value) || 0)}
                            className="w-14 px-1.5 py-1 rounded border border-slate-300 font-mono text-xs text-center"
                          />
                        </label>
                      </div>
                      <span className="font-mono text-sm font-bold text-slate-900 tabular-nums">
                        {formatINR(lineTotal)}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-2 text-sm">
              <div className="flex justify-between text-slate-600">
                <span>Subtotal</span>
                <span className="font-mono tabular-nums">{formatINR(totals.subtotal)}</span>
              </div>
              <div className="flex justify-between text-emerald-700">
                <span>Item Discounts</span>
                <span className="font-mono tabular-nums">- {formatINR(totals.itemDiscount)}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>GST / Tax</span>
                <span className="font-mono tabular-nums">{formatINR(totals.tax)}</span>
              </div>
              <div className="flex justify-between font-bold text-base text-slate-900 pt-2.5 border-t border-slate-200">
                <span>Grand Total</span>
                <span className="font-mono tabular-nums">{formatINR(totals.grandTotal)}</span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => navigate('pos_checkout')}
              className="w-full py-3.5 rounded-xl bg-blue-900 text-white text-sm font-semibold hover:bg-blue-800 cursor-pointer"
            >
              Proceed to Checkout ({formatINR(totals.grandTotal)})
            </button>
          </>
        )}
      </div>
    </div>
  );
};

export const POSCheckoutScreen: React.FC = () => {
  const { db, cart, completeSale, goBack, navigate } = useAppStore();
  const [customerId, setCustomerId] = useState<string>('walkin');
  const [globalDiscount, setGlobalDiscount] = useState('0');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('upi');
  const totals = computeCartTotals(cart, Number(globalDiscount) || 0);
  const [paidAmount, setPaidAmount] = useState(String(totals.grandTotal));
  const [note, setNote] = useState('');

  const effectivePaid = Math.min(totals.grandTotal, Math.max(0, Number(paidAmount) || 0));
  const outstanding = Math.max(0, totals.grandTotal - effectivePaid);

  const handleComplete = (e: React.FormEvent) => {
    e.preventDefault();
    const sale = completeSale({
      customerId: customerId === 'walkin' ? undefined : Number(customerId),
      globalDiscount: Number(globalDiscount) || 0,
      paymentMethod,
      paidAmount: effectivePaid,
      note,
    });
    if (sale) {
      navigate('pos_success', { saleId: sale.id }, true);
    }
  };

  return (
    <div className="min-h-full bg-[#F4F6FA] pb-12">
      <ScreenHeader title="Checkout" subtitle="Simulated payment — no gateway charged" onBack={goBack} />

      <form onSubmit={handleComplete} className="p-4 sm:p-6 max-w-2xl mx-auto space-y-4 animate-kosh-fade">
        <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-3">
          <label className="block">
            <span className="text-xs font-medium text-slate-700">Customer</span>
            <select
              value={customerId}
              onChange={(e) => setCustomerId(e.target.value)}
              className="mt-1 w-full px-3 py-2.5 rounded-lg border border-slate-300 text-sm bg-white"
            >
              <option value="walkin">Walk-in Customer</option>
              {db.customers.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name} ({c.phone})
                </option>
              ))}
            </select>
          </label>

          <label className="block">
            <span className="text-xs font-medium text-slate-700">Additional Bill Discount (₹)</span>
            <input
              type="number"
              min={0}
              value={globalDiscount}
              onChange={(e) => {
                const disc = Number(e.target.value) || 0;
                setGlobalDiscount(e.target.value);
                const nextTotal = computeCartTotals(cart, disc).grandTotal;
                setPaidAmount(String(nextTotal));
              }}
              className="mt-1 w-full px-3 py-2.5 rounded-lg border border-slate-300 text-sm font-mono"
            />
          </label>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-3">
          <p className="text-xs font-semibold text-slate-700">Payment Method</p>
          <div className="grid grid-cols-3 sm:grid-cols-5 gap-2">
            {(['cash', 'upi', 'card', 'bank_transfer', 'other'] as PaymentMethod[]).map((method) => (
              <button
                key={method}
                type="button"
                onClick={() => setPaymentMethod(method)}
                className={`py-2.5 px-2 rounded-lg text-xs font-semibold border cursor-pointer transition ${
                  paymentMethod === method
                    ? 'bg-blue-900 border-blue-900 text-white'
                    : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                }`}
              >
                {PAYMENT_METHOD_LABEL[method]}
              </button>
            ))}
          </div>

          <div className="pt-2 space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-medium text-slate-700">Amount Received (₹)</span>
              <div className="flex gap-2">
                <button type="button" onClick={() => setPaidAmount(String(totals.grandTotal))} className="text-blue-800 font-semibold hover:underline cursor-pointer">Full</button>
                <button type="button" onClick={() => setPaidAmount(String(Math.round(totals.grandTotal / 2)))} className="text-blue-800 font-semibold hover:underline cursor-pointer">50%</button>
                <button type="button" onClick={() => setPaidAmount('0')} className="text-blue-800 font-semibold hover:underline cursor-pointer">Credit</button>
              </div>
            </div>
            <input
              type="number"
              min={0}
              max={totals.grandTotal}
              value={paidAmount}
              onChange={(e) => setPaidAmount(e.target.value)}
              className="w-full px-3 py-2.5 rounded-lg border border-slate-300 text-base font-mono font-bold"
            />
          </div>

          <label className="block">
            <span className="text-xs font-medium text-slate-700">Invoice Note (Optional)</span>
            <input
              type="text"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="e.g. Delivery instructions or reference"
              className="mt-1 w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
            />
          </label>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-2 text-sm">
          <div className="flex justify-between text-slate-600">
            <span>Grand Total</span>
            <span className="font-mono font-bold text-slate-900">{formatINR(totals.grandTotal)}</span>
          </div>
          <div className="flex justify-between text-emerald-700">
            <span>Paid Now ({PAYMENT_METHOD_LABEL[paymentMethod]})</span>
            <span className="font-mono font-semibold">{formatINR(effectivePaid)}</span>
          </div>
          <div className={`flex justify-between font-semibold pt-2 border-t border-slate-100 ${outstanding > 0 ? 'text-red-700' : 'text-slate-600'}`}>
            <span>Outstanding Balance</span>
            <span className="font-mono">{formatINR(outstanding)}</span>
          </div>
        </div>

        <button
          type="submit"
          className="w-full py-3.5 rounded-xl bg-emerald-700 text-white text-sm font-semibold hover:bg-emerald-800 cursor-pointer"
        >
          Complete Sale & Generate Invoice
        </button>
      </form>
    </div>
  );
};

export const POSSuccessScreen: React.FC = () => {
  const { db, route, navigate, notify } = useAppStore();
  const sale = db.sales.find((s) => s.id === Number(route.params?.saleId)) ?? db.sales[0];

  if (!sale) return null;

  return (
    <div className="min-h-full bg-[#F4F6FA] p-4 sm:p-6 flex items-center justify-center">
      <div className="w-full max-w-md bg-white border border-slate-200 rounded-2xl p-6 space-y-5 animate-kosh-fade">
        <div className="text-center">
          <div className="w-14 h-14 rounded-2xl bg-emerald-50 text-emerald-700 flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-8 h-8" />
          </div>
          <h1 className="font-display text-xl font-bold text-slate-900 mt-3">Sale Completed</h1>
          <p className="text-sm font-mono text-slate-500 mt-1">{sale.invoiceNumber}</p>
        </div>

        <div className="border-y border-slate-100 py-4 space-y-2 text-sm">
          <div className="flex justify-between">
            <span className="text-slate-500">Customer</span>
            <span className="font-medium text-slate-900">{sale.customerName}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-500">Date</span>
            <span className="text-slate-700">{formatDateTimeIN(sale.createdAt)}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-500">Total Amount</span>
            <span className="font-mono font-bold text-slate-900">{formatINR(sale.totalAmount)}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-500">Paid ({PAYMENT_METHOD_LABEL[sale.paymentMethod]})</span>
            <span className="font-mono text-emerald-700 font-semibold">{formatINR(sale.paidAmount)}</span>
          </div>
          {sale.outstandingAmount > 0 && (
            <div className="flex justify-between">
              <span className="text-slate-500">Outstanding</span>
              <span className="font-mono text-red-700 font-semibold">{formatINR(sale.outstandingAmount)}</span>
            </div>
          )}
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={() => notify('Simulated thermal/PDF print preview opened', 'info')}
            className="py-2.5 rounded-xl border border-slate-300 text-slate-700 text-xs sm:text-sm font-medium flex items-center justify-center gap-1.5 hover:bg-slate-50 cursor-pointer"
          >
            <Printer className="w-4 h-4" /> Print Preview
          </button>
          <button
            type="button"
            onClick={() => notify('Simulated invoice share link copied', 'info')}
            className="py-2.5 rounded-xl border border-slate-300 text-slate-700 text-xs sm:text-sm font-medium flex items-center justify-center gap-1.5 hover:bg-slate-50 cursor-pointer"
          >
            <Share2 className="w-4 h-4" /> Share Preview
          </button>
        </div>

        <div className="space-y-2">
          <button
            type="button"
            onClick={() => navigate('pos', undefined, true)}
            className="w-full py-3 rounded-xl bg-blue-900 text-white text-sm font-semibold hover:bg-blue-800 cursor-pointer"
          >
            Start New Sale
          </button>
          <button
            type="button"
            onClick={() => navigate('sale_detail', { saleId: sale.id })}
            className="w-full py-2.5 text-sm font-medium text-blue-800 hover:underline cursor-pointer"
          >
            View Full Invoice
          </button>
        </div>
      </div>
    </div>
  );
};
