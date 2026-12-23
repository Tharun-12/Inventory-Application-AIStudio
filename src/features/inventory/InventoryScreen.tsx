import React, { useMemo, useState } from 'react';
import {
  Search,
  Plus,
  ScanBarcode,
  LayoutGrid,
  List,
  Package,
  SlidersHorizontal,
} from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import { computeStockStatus, formatINR, STOCK_STATUS_LABEL } from '../../core/utils/format';
import { ProductMedia } from '../../components/ProductMedia';
import { BarcodeScannerModal, EmptyState } from '../../components/SharedUI';
import { StockStatus } from '../../models/types';

export const InventoryScreen: React.FC = () => {
  const {
    db,
    route,
    navigate,
    selectedBranchId,
    setSelectedBranchId,
    getProductStock,
    getProductMinStock,
    currentRole,
  } = useAppStore();

  const initialStock = (route.params?.initialStockFilter as StockStatus | 'all') ?? 'all';

  const [query, setQuery] = useState('');
  const [categoryId, setCategoryId] = useState<number | 'all'>('all');
  const [brandFilter, setBrandFilter] = useState<string>('all');
  const [stockFilter, setStockFilter] = useState<StockStatus | 'all'>(initialStock);
  const [sortBy, setSortBy] = useState<'name' | 'price_asc' | 'price_desc' | 'stock_asc'>('name');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('list');
  const [scannerOpen, setScannerOpen] = useState(false);

  const brands = useMemo(
    () => Array.from(new Set(db.products.map((p) => p.brand))).sort(),
    [db.products]
  );

  const filteredProducts = useMemo(() => {
    const q = query.trim().toLowerCase();
    return db.products
      .filter((p) => {
        if (categoryId !== 'all' && p.categoryId !== categoryId) return false;
        if (brandFilter !== 'all' && p.brand !== brandFilter) return false;
        const qty = getProductStock(p.id, selectedBranchId);
        const min = getProductMinStock(p.id, selectedBranchId);
        const status = computeStockStatus(qty, min, p.status);
        if (stockFilter !== 'all' && status !== stockFilter) return false;
        if (!q) return true;
        return (
          p.name.toLowerCase().includes(q) ||
          p.sku.toLowerCase().includes(q) ||
          (p.barcode?.toLowerCase().includes(q) ?? false) ||
          p.brand.toLowerCase().includes(q)
        );
      })
      .sort((a, b) => {
        if (sortBy === 'price_asc') return a.sellingPrice - b.sellingPrice;
        if (sortBy === 'price_desc') return b.sellingPrice - a.sellingPrice;
        if (sortBy === 'stock_asc') {
          return getProductStock(a.id, selectedBranchId) - getProductStock(b.id, selectedBranchId);
        }
        return a.name.localeCompare(b.name);
      });
  }, [db.products, query, categoryId, brandFilter, stockFilter, sortBy, selectedBranchId, getProductStock, getProductMinStock]);

  const canModify = currentRole !== 'cashier';

  return (
    <div className="p-4 sm:p-6 max-w-6xl mx-auto space-y-4 animate-kosh-fade">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-xl sm:text-2xl font-bold text-slate-900">Inventory</h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            {filteredProducts.length} of {db.products.length} products · Tap any product for details
          </p>
        </div>

        <div className="flex items-center gap-2">
          {canModify && (
            <>
              <button
                type="button"
                onClick={() => navigate('adjustments')}
                className="px-3 py-2 rounded-lg bg-white border border-slate-200 text-xs sm:text-sm font-medium text-slate-700 hover:bg-slate-50 flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
              >
                <SlidersHorizontal className="w-4 h-4" /> Adjust
              </button>
              <button
                type="button"
                onClick={() => navigate('product_form')}
                className="px-3.5 py-2 rounded-lg bg-blue-900 text-white text-xs sm:text-sm font-semibold hover:bg-blue-800 flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
              >
                <Plus className="w-4 h-4" /> Add Product
              </button>
            </>
          )}
        </div>
      </div>

      {/* Search & Controls */}
      <div className="bg-white border border-slate-200 rounded-xl p-3 space-y-3">
        <div className="flex items-center gap-2">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search name, SKU, barcode or brand..."
              className="w-full pl-9 pr-3 py-2.5 rounded-lg bg-slate-50 border border-slate-200 text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
          </div>
          <button
            type="button"
            onClick={() => setScannerOpen(true)}
            className="min-w-[42px] min-h-[42px] rounded-lg border border-slate-200 bg-white flex items-center justify-center text-blue-900 hover:bg-slate-50 cursor-pointer shrink-0"
            aria-label="Scan barcode"
          >
            <ScanBarcode className="w-5 h-5" />
          </button>
          <div className="flex items-center p-1 bg-slate-100 rounded-lg shrink-0">
            <button
              type="button"
              onClick={() => setViewMode('list')}
              className={`p-1.5 rounded-md cursor-pointer ${viewMode === 'list' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-500'}`}
              aria-label="List view"
            >
              <List className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setViewMode('grid')}
              className={`p-1.5 rounded-md cursor-pointer ${viewMode === 'grid' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-500'}`}
              aria-label="Grid view"
            >
              <LayoutGrid className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Category Filter Buttons */}
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
          <button
            type="button"
            onClick={() => setCategoryId('all')}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer transition ${
              categoryId === 'all' ? 'bg-blue-900 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            All Categories
          </button>
          {db.categories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setCategoryId(cat.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer transition ${
                categoryId === cat.id ? 'bg-blue-900 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {cat.name}
            </button>
          ))}
        </div>

        {/* Secondary filters */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          <select
            value={selectedBranchId}
            onChange={(e) => setSelectedBranchId(e.target.value === 'all' ? 'all' : Number(e.target.value))}
            aria-label="Filter by branch"
            className="px-2.5 py-2 rounded-lg border border-slate-200 text-xs font-medium text-slate-700 bg-white focus:outline-none focus:ring-2 focus:ring-blue-600"
          >
            <option value="all">All Branches</option>
            {db.branches.map((b) => (
              <option key={b.id} value={b.id}>{b.name}</option>
            ))}
          </select>

          <select
            value={stockFilter}
            onChange={(e) => setStockFilter(e.target.value as StockStatus | 'all')}
            aria-label="Filter by stock status"
            className="px-2.5 py-2 rounded-lg border border-slate-200 text-xs font-medium text-slate-700 bg-white focus:outline-none focus:ring-2 focus:ring-blue-600"
          >
            <option value="all">All Stock Status</option>
            <option value="in_stock">In Stock</option>
            <option value="low_stock">Low Stock</option>
            <option value="out_of_stock">Out of Stock</option>
            <option value="inactive">Inactive</option>
          </select>

          <select
            value={brandFilter}
            onChange={(e) => setBrandFilter(e.target.value)}
            aria-label="Filter by brand"
            className="px-2.5 py-2 rounded-lg border border-slate-200 text-xs font-medium text-slate-700 bg-white focus:outline-none focus:ring-2 focus:ring-blue-600"
          >
            <option value="all">All Brands</option>
            {brands.map((b) => (
              <option key={b} value={b}>{b}</option>
            ))}
          </select>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
            aria-label="Sort products"
            className="px-2.5 py-2 rounded-lg border border-slate-200 text-xs font-medium text-slate-700 bg-white focus:outline-none focus:ring-2 focus:ring-blue-600"
          >
            <option value="name">Sort: Name A–Z</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
            <option value="stock_asc">Stock: Lowest First</option>
          </select>
        </div>
      </div>

      {/* Product Listing — Tapping any card opens Product Details */}
      {filteredProducts.length === 0 ? (
        <EmptyState
          icon={<Package className="w-6 h-6" />}
          title="No matching products"
          description="Try clearing your filters or add a new product to the catalogue."
          actionLabel={canModify ? 'Add Product' : undefined}
          onAction={canModify ? () => navigate('product_form') : undefined}
        />
      ) : viewMode === 'grid' ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
          {filteredProducts.map((product) => {
            const qty = getProductStock(product.id, selectedBranchId);
            const min = getProductMinStock(product.id, selectedBranchId);
            const status = computeStockStatus(qty, min, product.status);
            const statusMeta = STOCK_STATUS_LABEL[status];
            return (
              <button
                key={product.id}
                type="button"
                onClick={() => navigate('product_detail', { productId: product.id })}
                className="text-left bg-white border border-slate-200 rounded-xl overflow-hidden hover:border-blue-300 active:scale-[0.99] transition flex flex-col cursor-pointer"
              >
                <ProductMedia product={product} className="w-full aspect-square" />
                <div className="p-3 flex-1 flex flex-col justify-between gap-2">
                  <div>
                    <p className="text-xs text-slate-500 font-mono truncate">{product.sku}</p>
                    <h3 className="text-sm font-semibold text-slate-900 line-clamp-2 leading-snug mt-0.5">
                      {product.name}
                    </h3>
                  </div>
                  <div className="pt-2 border-t border-slate-100">
                    <div className="flex items-baseline justify-between gap-1">
                      <span className="font-mono text-sm font-bold text-slate-900 tabular-nums">
                        {formatINR(product.sellingPrice)}
                      </span>
                      <span className={`text-[11px] font-semibold ${statusMeta.textClass}`}>
                        {qty} {product.unit}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-500 mt-0.5">
                      Cost {formatINR(product.purchasePrice)} · {statusMeta.label}
                    </p>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      ) : (
        <div className="bg-white border border-slate-200 rounded-xl divide-y divide-slate-100 overflow-hidden">
          {filteredProducts.map((product) => {
            const qty = getProductStock(product.id, selectedBranchId);
            const min = getProductMinStock(product.id, selectedBranchId);
            const status = computeStockStatus(qty, min, product.status);
            const statusMeta = STOCK_STATUS_LABEL[status];
            const cat = db.categories.find((c) => c.id === product.categoryId);
            return (
              <button
                key={product.id}
                type="button"
                onClick={() => navigate('product_detail', { productId: product.id })}
                className="w-full px-4 py-3 flex items-center gap-3.5 text-left hover:bg-slate-50 active:bg-slate-100 transition cursor-pointer"
              >
                <ProductMedia product={product} className="w-14 h-14 rounded-xl" />
                <div className="flex-1 min-w-0">
                  <div className="flex items-baseline justify-between gap-2">
                    <h3 className="text-sm font-semibold text-slate-900 truncate">{product.name}</h3>
                    <span className="font-mono text-sm font-bold text-slate-900 tabular-nums shrink-0">
                      {formatINR(product.sellingPrice)}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 truncate mt-0.5">
                    <span className="font-mono">{product.sku}</span> · {cat?.name ?? 'General'} · Cost{' '}
                    <span className="font-mono tabular-nums">{formatINR(product.purchasePrice)}</span>
                  </p>
                  <div className="flex items-center gap-2 mt-1 text-xs">
                    <span className={`font-semibold ${statusMeta.textClass}`}>
                      {statusMeta.label} ({qty} {product.unit})
                    </span>
                    {product.barcode && (
                      <span className="text-slate-400 font-mono truncate hidden sm:inline">
                        · {product.barcode}
                      </span>
                    )}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      )}

      <BarcodeScannerModal
        open={scannerOpen}
        onClose={() => setScannerOpen(false)}
        products={db.products}
        onScanProduct={(prod) => navigate('product_detail', { productId: prod.id })}
      />
    </div>
  );
};
