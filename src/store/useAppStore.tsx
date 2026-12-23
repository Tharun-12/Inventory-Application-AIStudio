import React, { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';
import {
  AdjustmentReason,
  AuthStep,
  Branch,
  BusinessType,
  CartItem,
  Customer,
  DateRangeKey,
  Employee,
  Expense,
  ExpenseCategory,
  MainTab,
  PaymentMethod,
  Product,
  Purchase,
  RouteName,
  RouteState,
  Sale,
  SaleItem,
  StockMovementType,
  StockTransfer,
  Supplier,
  TransferStatus,
  UserRole,
} from '../models/types';
import { createSeedDatabase, MockDatabase } from '../services/mock/seedData';
import { generateId } from '../core/utils/format';
import { ToastItem } from '../components/SharedUI';

const STORAGE_KEY = 'koshpos_mock_db_v1';

interface CheckoutPayload {
  customerId?: number;
  globalDiscount: number;
  paymentMethod: PaymentMethod;
  paidAmount: number;
  note?: string;
}

interface AppContextValue {
  db: MockDatabase;
  // Navigation
  route: RouteState;
  history: RouteState[];
  navigate: (name: RouteName, params?: Record<string, any>, resetStack?: boolean) => void;
  goBack: () => void;
  activeTab: MainTab;
  // Auth / Onboarding
  authStep: AuthStep;
  setAuthStep: (step: AuthStep) => void;
  completeAuthDemo: () => void;
  // Active Session / Filters
  currentRole: UserRole;
  setCurrentRole: (role: UserRole) => void;
  selectedBranchId: number | 'all';
  setSelectedBranchId: (branchId: number | 'all') => void;
  effectiveBranchId: number; // always a concrete branch for POS / forms
  dateRange: DateRangeKey;
  setDateRange: (range: DateRangeKey) => void;
  previewMode: 'responsive' | 'mobile_frame';
  setPreviewMode: (mode: 'responsive' | 'mobile_frame') => void;
  // Inventory helpers
  getProductStock: (productId: number, branchId?: number | 'all') => number;
  getBranchStock: (productId: number, branchId: number) => number;
  getProductMinStock: (productId: number, branchId?: number | 'all') => number;
  // Toast
  toast: ToastItem | null;
  notify: (message: string, tone?: ToastItem['tone']) => void;
  dismissToast: () => void;
  // Mutations
  updateCompany: (patch: Partial<MockDatabase['company']>) => void;
  saveProduct: (product: Omit<Product, 'id' | 'companyId' | 'createdAt' | 'updatedAt'> & { id?: number }, openingStock?: number, targetBranchId?: number) => Product;
  toggleProductStatus: (productId: number) => void;
  deleteProduct: (productId: number) => void;
  adjustStock: (input: {
    branchId: number;
    productId: number;
    newQuantity: number;
    reason: AdjustmentReason;
    note: string;
  }) => void;
  // POS Cart
  cart: CartItem[];
  addToCart: (productId: number) => void;
  updateCartQty: (productId: number, qty: number) => void;
  updateCartDiscount: (productId: number, discountPercent: number) => void;
  removeFromCart: (productId: number) => void;
  clearCart: () => void;
  completeSale: (payload: CheckoutPayload) => Sale | null;
  returnSale: (saleId: number) => void;
  cancelSale: (saleId: number) => void;
  // Purchases
  createPurchase: (input: {
    branchId: number;
    supplierId: number;
    items: Array<{ productId: number; quantity: number; purchasePrice: number; taxPercentage: number }>;
    discount: number;
    paymentMethod: PaymentMethod;
    paidAmount: number;
    markReceivedNow: boolean;
    note?: string;
  }) => Purchase;
  markPurchaseReceived: (purchaseId: number) => void;
  // Customers & Suppliers
  saveCustomer: (input: Omit<Customer, 'id' | 'companyId' | 'totalPurchases' | 'totalOutstanding' | 'createdAt'> & { id?: number }) => Customer;
  recordCustomerPayment: (customerId: number, amount: number, paymentMethod: PaymentMethod, reference: string, note: string) => void;
  saveSupplier: (input: Omit<Supplier, 'id' | 'companyId' | 'totalPurchases' | 'outstandingAmount' | 'createdAt'> & { id?: number }) => Supplier;
  recordSupplierPayment: (supplierId: number, amount: number, paymentMethod: PaymentMethod, reference: string) => void;
  // Branches
  saveBranch: (input: Omit<Branch, 'id' | 'companyId' | 'createdAt'> & { id?: number }) => Branch;
  // Transfers
  createTransfer: (input: {
    sourceBranchId: number;
    destinationBranchId: number;
    items: Array<{ productId: number; quantity: number }>;
    notes: string;
    asDraft?: boolean;
  }) => StockTransfer | null;
  transitionTransfer: (transferId: number, nextStatus: TransferStatus, note?: string) => void;
  // Expenses
  addExpense: (input: {
    branchId: number;
    category: ExpenseCategory;
    title: string;
    amount: number;
    paymentMethod: PaymentMethod;
    expenseDate: string;
    notes: string;
  }) => Expense;
  // Employees
  saveEmployee: (input: Omit<Employee, 'id' | 'companyId' | 'lastActiveAt' | 'recentActivity'> & { id?: number }) => Employee;
  // Categories, Taxes, Units
  addCategory: (name: string, businessType: BusinessType | 'all') => void;
  addTax: (name: string, percentage: number) => void;
  addUnit: (unitName: string) => void;
  // Notifications
  markNotificationRead: (id: number) => void;
  markAllNotificationsRead: () => void;
  unreadNotificationsCount: number;
  // Reset
  resetDemoData: () => void;
}

const AppContext = createContext<AppContextValue | null>(null);

function loadInitialDb(): MockDatabase {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as MockDatabase;
      if (parsed && Array.isArray(parsed.products) && Array.isArray(parsed.branches)) {
        return parsed;
      }
    }
  } catch {
    // ignore corrupted storage
  }
  return createSeedDatabase();
}

const TAB_FOR_ROUTE: Record<RouteName, MainTab> = {
  home: 'home',
  notifications: 'home',
  inventory: 'inventory',
  product_detail: 'inventory',
  product_form: 'inventory',
  adjustments: 'inventory',
  pos: 'pos',
  pos_cart: 'pos',
  pos_checkout: 'pos',
  pos_success: 'pos',
  customers: 'customers',
  customer_detail: 'customers',
  more: 'more',
  sales: 'more',
  sale_detail: 'more',
  purchases: 'more',
  purchase_form: 'more',
  purchase_detail: 'more',
  suppliers: 'more',
  supplier_detail: 'more',
  branches: 'more',
  branch_detail: 'more',
  transfers: 'more',
  transfer_form: 'more',
  transfer_detail: 'more',
  expenses: 'more',
  reports: 'more',
  employees: 'more',
  settings: 'more',
};

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [db, setDb] = useState<MockDatabase>(loadInitialDb);
  const [route, setRoute] = useState<RouteState>({ name: 'home' });
  const [history, setHistory] = useState<RouteState[]>([]);
  const [authStep, setAuthStep] = useState<AuthStep>('authenticated');
  const [currentRole, setCurrentRole] = useState<UserRole>('business_owner');
  const [selectedBranchId, setSelectedBranchId] = useState<number | 'all'>('all');
  const [dateRange, setDateRange] = useState<DateRangeKey>('month');
  const [previewMode, setPreviewMode] = useState<'responsive' | 'mobile_frame'>('responsive');
  const [cart, setCart] = useState<CartItem[]>([]);
  const [toast, setToast] = useState<ToastItem | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
    } catch {
      // ignore storage quota errors
    }
  }, [db]);

  const notify = useCallback((message: string, tone: ToastItem['tone'] = 'success') => {
    const id = Date.now();
    setToast({ id, message, tone });
    window.setTimeout(() => {
      setToast((prev) => (prev?.id === id ? null : prev));
    }, 3200);
  }, []);

  const dismissToast = useCallback(() => setToast(null), []);

  const navigate = useCallback((name: RouteName, params?: Record<string, any>, resetStack = false) => {
    setRoute((prev) => {
      if (resetStack) {
        setHistory([]);
      } else if (prev.name !== name || JSON.stringify(prev.params) !== JSON.stringify(params)) {
        setHistory((h) => [...h.slice(-20), prev]);
      }
      return { name, params };
    });
  }, []);

  const goBack = useCallback(() => {
    setHistory((prev) => {
      if (prev.length === 0) {
        setRoute({ name: 'home' });
        return [];
      }
      const next = prev[prev.length - 1];
      setRoute(next);
      return prev.slice(0, -1);
    });
  }, []);

  const effectiveBranchId = useMemo(
    () => (selectedBranchId === 'all' ? db.branches[0]?.id ?? 1 : selectedBranchId),
    [selectedBranchId, db.branches]
  );

  const actorName = useMemo(() => {
    const emp = db.employees.find((e) => e.role === currentRole);
    return emp?.name ?? 'Suresh Agarwal';
  }, [db.employees, currentRole]);

  const getBranchStock = useCallback(
    (productId: number, branchId: number) =>
      db.inventory.find((i) => i.productId === productId && i.branchId === branchId)?.availableQuantity ?? 0,
    [db.inventory]
  );

  const getProductStock = useCallback(
    (productId: number, branchId: number | 'all' = selectedBranchId) => {
      if (branchId === 'all') {
        return db.inventory
          .filter((i) => i.productId === productId)
          .reduce((sum, i) => sum + i.availableQuantity, 0);
      }
      return getBranchStock(productId, branchId);
    },
    [db.inventory, selectedBranchId, getBranchStock]
  );

  const getProductMinStock = useCallback(
    (productId: number, branchId: number | 'all' = selectedBranchId) => {
      const prod = db.products.find((p) => p.id === productId);
      const base = prod?.minimumStock ?? 5;
      if (branchId === 'all') return base * Math.max(1, db.branches.length);
      return db.inventory.find((i) => i.productId === productId && i.branchId === branchId)?.minimumStock ?? base;
    },
    [db.products, db.inventory, db.branches.length, selectedBranchId]
  );

  const updateCompany = useCallback((patch: Partial<MockDatabase['company']>) => {
    setDb((prev) => ({ ...prev, company: { ...prev.company, ...patch } }));
    notify('Business profile updated');
  }, [notify]);

  const saveProduct: AppContextValue['saveProduct'] = useCallback(
    (input, openingStock = 0, targetBranchId) => {
      const now = new Date().toISOString();
      const existing = input.id ? db.products.find((p) => p.id === input.id) : undefined;
      const newId = existing ? existing.id : generateId(db.products);
      const saved: Product = existing
        ? { ...existing, ...input, id: existing.id, updatedAt: now }
        : {
            ...input,
            id: newId,
            companyId: db.company.id,
            createdAt: now,
            updatedAt: now,
          };

      setDb((prev) => {
        if (existing) {
          return {
            ...prev,
            products: prev.products.map((p) => (p.id === existing.id ? saved : p)),
          };
        }
        const branchForOpen = targetBranchId ?? prev.branches[0]?.id ?? 1;
        let nextInvId = generateId(prev.inventory);
        const newInvRows = prev.branches.map((b) => ({
          id: nextInvId++,
          branchId: b.id,
          productId: saved.id,
          availableQuantity: b.id === branchForOpen ? Math.max(0, openingStock) : 0,
          reservedQuantity: 0,
          minimumStock: input.minimumStock,
          updatedAt: now,
        }));
        const nextMovements =
          openingStock > 0
            ? [
                {
                  id: generateId(prev.stockMovements),
                  branchId: branchForOpen,
                  productId: saved.id,
                  type: 'opening_stock' as StockMovementType,
                  quantityChange: openingStock,
                  previousQuantity: 0,
                  newQuantity: openingStock,
                  reference: `OPEN-${saved.sku}`,
                  note: 'Opening stock recorded on product creation',
                  performedBy: actorName,
                  createdAt: now,
                },
                ...prev.stockMovements,
              ]
            : prev.stockMovements;
        return {
          ...prev,
          products: [saved, ...prev.products],
          inventory: [...prev.inventory, ...newInvRows],
          stockMovements: nextMovements,
        };
      });
      notify(input.id ? 'Product updated successfully' : 'Product added to catalogue');
      return saved;
    },
    [db.products, db.company.id, actorName, notify]
  );

  const toggleProductStatus = useCallback((productId: number) => {
    setDb((prev) => ({
      ...prev,
      products: prev.products.map((p) =>
        p.id === productId ? { ...p, status: p.status === 'active' ? 'inactive' : 'active', updatedAt: new Date().toISOString() } : p
      ),
    }));
    notify('Product status updated', 'info');
  }, [notify]);

  const deleteProduct = useCallback((productId: number) => {
    setDb((prev) => ({
      ...prev,
      products: prev.products.filter((p) => p.id !== productId),
      inventory: prev.inventory.filter((i) => i.productId !== productId),
    }));
    setCart((c) => c.filter((i) => i.productId !== productId));
    notify('Product removed from catalogue', 'info');
  }, [notify]);

  const adjustStock: AppContextValue['adjustStock'] = useCallback(
    ({ branchId, productId, newQuantity, reason, note }) => {
      const now = new Date().toISOString();
      setDb((prev) => {
        const existing = prev.inventory.find((i) => i.branchId === branchId && i.productId === productId);
        const previousQuantity = existing?.availableQuantity ?? 0;
        const delta = newQuantity - previousQuantity;
        const nextInv = existing
          ? prev.inventory.map((i) =>
              i.id === existing.id ? { ...i, availableQuantity: newQuantity, updatedAt: now } : i
            )
          : [
              ...prev.inventory,
              {
                id: generateId(prev.inventory),
                branchId,
                productId,
                availableQuantity: newQuantity,
                reservedQuantity: 0,
                minimumStock: prev.products.find((p) => p.id === productId)?.minimumStock ?? 5,
                updatedAt: now,
              },
            ];
        const adjustment = {
          id: generateId(prev.stockAdjustments),
          branchId,
          productId,
          reason,
          previousQuantity,
          newQuantity,
          delta,
          note: note.trim() || 'Stock adjustment logged',
          performedBy: actorName,
          createdAt: now,
        };
        const movement = {
          id: generateId(prev.stockMovements),
          branchId,
          productId,
          type: (delta >= 0 ? 'adjustment_add' : 'adjustment_remove') as StockMovementType,
          quantityChange: delta,
          previousQuantity,
          newQuantity,
          reference: `ADJ-${adjustment.id}`,
          note: `${reason.replace(/_/g, ' ')}${note ? `: ${note}` : ''}`,
          performedBy: actorName,
          createdAt: now,
        };
        return {
          ...prev,
          inventory: nextInv,
          stockAdjustments: [adjustment, ...prev.stockAdjustments],
          stockMovements: [movement, ...prev.stockMovements],
        };
      });
      notify('Stock adjustment recorded and movement logged');
    },
    [actorName, notify]
  );

  // POS Cart
  const addToCart = useCallback(
    (productId: number) => {
      const product = db.products.find((p) => p.id === productId);
      if (!product) return;
      const available = getBranchStock(productId, effectiveBranchId);
      if (available <= 0) {
        notify(`${product.name} is out of stock at this branch`, 'warning');
        return;
      }
      setCart((prev) => {
        const existing = prev.find((i) => i.productId === productId);
        if (existing) {
          if (existing.quantity >= available) {
            notify(`Only ${available} ${product.unit}(s) available at this branch`, 'warning');
            return prev;
          }
          return prev.map((i) =>
            i.productId === productId ? { ...i, quantity: i.quantity + 1 } : i
          );
        }
        return [
          ...prev,
          {
            productId,
            quantity: 1,
            unitPrice: product.sellingPrice,
            discountPercent: 0,
            taxPercentage: product.taxPercentage,
          },
        ];
      });
      notify(`Added ${product.name} to cart`);
    },
    [db.products, effectiveBranchId, getBranchStock, notify]
  );

  const updateCartQty = useCallback(
    (productId: number, qty: number) => {
      if (qty <= 0) {
        setCart((prev) => prev.filter((i) => i.productId !== productId));
        return;
      }
      const available = getBranchStock(productId, effectiveBranchId);
      if (qty > available) {
        notify(`Max available stock here is ${available}`, 'warning');
        return;
      }
      setCart((prev) => prev.map((i) => (i.productId === productId ? { ...i, quantity: qty } : i)));
    },
    [effectiveBranchId, getBranchStock, notify]
  );

  const updateCartDiscount = useCallback((productId: number, discountPercent: number) => {
    const safe = Math.max(0, Math.min(100, discountPercent));
    setCart((prev) => prev.map((i) => (i.productId === productId ? { ...i, discountPercent: safe } : i)));
  }, []);

  const removeFromCart = useCallback((productId: number) => {
    setCart((prev) => prev.filter((i) => i.productId !== productId));
  }, []);

  const clearCart = useCallback(() => setCart([]), []);

  const completeSale: AppContextValue['completeSale'] = useCallback(
    (payload) => {
      if (cart.length === 0) return null;
      const now = new Date().toISOString();

      const items: SaleItem[] = cart.map((item) => {
        const prod = db.products.find((p) => p.id === item.productId)!;
        const lineSub = item.unitPrice * item.quantity;
        const lineDisc = Math.round((lineSub * item.discountPercent) / 100);
        const taxable = Math.max(0, lineSub - lineDisc);
        const taxAmt = Math.round((taxable * item.taxPercentage) / 100);
        return {
          productId: prod.id,
          productName: prod.name,
          sku: prod.sku,
          quantity: item.quantity,
          unitPrice: item.unitPrice,
          discountAmount: lineDisc,
          taxAmount: taxAmt,
          lineTotal: taxable + taxAmt,
        };
      });

      const subtotal = items.reduce((s, i) => s + i.unitPrice * i.quantity, 0);
      const itemDiscount = items.reduce((s, i) => s + i.discountAmount, 0);
      const totalDiscount = itemDiscount + Math.max(0, payload.globalDiscount);
      const rawTax = items.reduce((s, i) => s + i.taxAmount, 0);
      const totalAmount = Math.max(0, subtotal - totalDiscount + rawTax);
      const paidAmount = Math.min(totalAmount, Math.max(0, payload.paidAmount));
      const outstandingAmount = Math.max(0, totalAmount - paidAmount);
      const status: Sale['status'] =
        outstandingAmount === 0 ? 'completed' : paidAmount > 0 ? 'partial' : 'unpaid';

      const saleId = generateId(db.sales);
      const invoiceNumber = `${db.company.invoicePrefix}-${1042 + saleId}`;
      const customer = payload.customerId ? db.customers.find((c) => c.id === payload.customerId) : undefined;

      const createdSale: Sale = {
        id: saleId,
        invoiceNumber,
        branchId: effectiveBranchId,
        customerId: customer?.id,
        customerName: customer?.name ?? 'Walk-in Customer',
        items,
        subtotal,
        discount: totalDiscount,
        tax: rawTax,
        totalAmount,
        paidAmount,
        outstandingAmount,
        paymentMethod: payload.paymentMethod,
        status,
        cashierName: actorName,
        createdAt: now,
        note: payload.note,
      };

      setDb((prev) => {
        const nextInv = [...prev.inventory];
        let movId = generateId(prev.stockMovements);
        const newMovements = [...prev.stockMovements];
        const newNotifs = [...prev.notifications];
        let notifId = generateId(prev.notifications);

        for (const item of items) {
          const idx = nextInv.findIndex(
            (inv) => inv.branchId === effectiveBranchId && inv.productId === item.productId
          );
          if (idx >= 0) {
            const oldQty = nextInv[idx].availableQuantity;
            const newQty = Math.max(0, oldQty - item.quantity);
            nextInv[idx] = { ...nextInv[idx], availableQuantity: newQty, updatedAt: now };
            newMovements.unshift({
              id: movId++,
              branchId: effectiveBranchId,
              productId: item.productId,
              type: 'sale',
              quantityChange: -item.quantity,
              previousQuantity: oldQty,
              newQuantity: newQty,
              reference: invoiceNumber,
              note: `POS sale to ${createdSale.customerName}`,
              performedBy: actorName,
              createdAt: now,
            });
            if (newQty === 0) {
              newNotifs.unshift({
                id: notifId++,
                kind: 'out_of_stock',
                title: `Out of stock: ${item.productName}`,
                message: `Stock depleted at branch after invoice ${invoiceNumber}.`,
                createdAt: now,
                read: false,
                targetScreen: 'product_detail',
                targetId: item.productId,
              });
            } else if (newQty <= nextInv[idx].minimumStock) {
              newNotifs.unshift({
                id: notifId++,
                kind: 'low_stock',
                title: `Low stock: ${item.productName}`,
                message: `Only ${newQty} remaining after invoice ${invoiceNumber}.`,
                createdAt: now,
                read: false,
                targetScreen: 'product_detail',
                targetId: item.productId,
              });
            }
          }
        }

        const nextCustomers = customer
          ? prev.customers.map((c) =>
              c.id === customer.id
                ? {
                    ...c,
                    totalPurchases: c.totalPurchases + totalAmount,
                    totalOutstanding: c.totalOutstanding + outstandingAmount,
                  }
                : c
            )
          : prev.customers;

        newNotifs.unshift({
          id: notifId++,
          kind: 'new_sale',
          title: `Invoice ${invoiceNumber} completed`,
          message: `${createdSale.customerName} · ₹${totalAmount.toLocaleString('en-IN')}`,
          createdAt: now,
          read: false,
          targetScreen: 'sale_detail',
          targetId: saleId,
        });

        return {
          ...prev,
          sales: [createdSale, ...prev.sales],
          inventory: nextInv,
          stockMovements: newMovements,
          customers: nextCustomers,
          notifications: newNotifs.slice(0, 40),
        };
      });

      setCart([]);
      notify('Sale completed & invoice generated');
      return createdSale;
    },
    [cart, db.products, db.sales, db.company.invoicePrefix, db.customers, effectiveBranchId, actorName, notify]
  );

  const restockFromSale = (prev: MockDatabase, sale: Sale, nextStatus: 'returned' | 'cancelled'): MockDatabase => {
    const now = new Date().toISOString();
    const nextInv = [...prev.inventory];
    let movId = generateId(prev.stockMovements);
    const nextMovs = [...prev.stockMovements];
    for (const item of sale.items) {
      const idx = nextInv.findIndex((i) => i.branchId === sale.branchId && i.productId === item.productId);
      if (idx >= 0) {
        const oldQty = nextInv[idx].availableQuantity;
        const newQty = oldQty + item.quantity;
        nextInv[idx] = { ...nextInv[idx], availableQuantity: newQty, updatedAt: now };
        nextMovs.unshift({
          id: movId++,
          branchId: sale.branchId,
          productId: item.productId,
          type: 'sale_return',
          quantityChange: item.quantity,
          previousQuantity: oldQty,
          newQuantity: newQty,
          reference: sale.invoiceNumber,
          note: nextStatus === 'returned' ? 'Sale returned — stock restored' : 'Sale cancelled — stock restored',
          performedBy: actorName,
          createdAt: now,
        });
      }
    }
    const nextCustomers = sale.customerId
      ? prev.customers.map((c) =>
          c.id === sale.customerId
            ? {
                ...c,
                totalPurchases: Math.max(0, c.totalPurchases - sale.totalAmount),
                totalOutstanding: Math.max(0, c.totalOutstanding - sale.outstandingAmount),
              }
            : c
        )
      : prev.customers;
    return {
      ...prev,
      sales: prev.sales.map((s) =>
        s.id === sale.id ? { ...s, status: nextStatus, outstandingAmount: 0 } : s
      ),
      inventory: nextInv,
      stockMovements: nextMovs,
      customers: nextCustomers,
    };
  };

  const returnSale = useCallback((saleId: number) => {
    setDb((prev) => {
      const sale = prev.sales.find((s) => s.id === saleId);
      if (!sale || sale.status === 'returned' || sale.status === 'cancelled') return prev;
      return restockFromSale(prev, sale, 'returned');
    });
    notify('Sale marked returned and inventory restored', 'info');
  }, [actorName, notify]);

  const cancelSale = useCallback((saleId: number) => {
    setDb((prev) => {
      const sale = prev.sales.find((s) => s.id === saleId);
      if (!sale || sale.status === 'returned' || sale.status === 'cancelled') return prev;
      return restockFromSale(prev, sale, 'cancelled');
    });
    notify('Invoice cancelled and inventory restored', 'info');
  }, [actorName, notify]);

  // Purchases
  const applyPurchaseToInventory = (prev: MockDatabase, purchase: Purchase): MockDatabase => {
    const now = new Date().toISOString();
    const nextInv = [...prev.inventory];
    let movId = generateId(prev.stockMovements);
    const nextMovs = [...prev.stockMovements];
    for (const item of purchase.items) {
      const idx = nextInv.findIndex((i) => i.branchId === purchase.branchId && i.productId === item.productId);
      if (idx >= 0) {
        const oldQty = nextInv[idx].availableQuantity;
        const newQty = oldQty + item.quantity;
        nextInv[idx] = { ...nextInv[idx], availableQuantity: newQty, updatedAt: now };
        nextMovs.unshift({
          id: movId++,
          branchId: purchase.branchId,
          productId: item.productId,
          type: 'purchase_received',
          quantityChange: item.quantity,
          previousQuantity: oldQty,
          newQuantity: newQty,
          reference: purchase.purchaseNumber,
          note: `Received from ${purchase.supplierName}`,
          performedBy: actorName,
          createdAt: now,
        });
      }
    }
    return { ...prev, inventory: nextInv, stockMovements: nextMovs };
  };

  const createPurchase: AppContextValue['createPurchase'] = useCallback(
    (input) => {
      const now = new Date().toISOString();
      const supplier = db.suppliers.find((s) => s.id === input.supplierId);
      const items = input.items.map((it) => {
        const prod = db.products.find((p) => p.id === it.productId);
        const base = it.quantity * it.purchasePrice;
        const taxAmt = Math.round((base * it.taxPercentage) / 100);
        return {
          productId: it.productId,
          productName: prod?.name ?? 'Product',
          quantity: it.quantity,
          purchasePrice: it.purchasePrice,
          discountAmount: 0,
          taxPercentage: it.taxPercentage,
          taxAmount: taxAmt,
          lineTotal: base + taxAmt,
        };
      });
      const subtotal = items.reduce((s, i) => s + i.quantity * i.purchasePrice, 0);
      const tax = items.reduce((s, i) => s + i.taxAmount, 0);
      const totalAmount = Math.max(0, subtotal - input.discount + tax);
      const paidAmount = Math.min(totalAmount, Math.max(0, input.paidAmount));
      const outstandingAmount = Math.max(0, totalAmount - paidAmount);
      const id = generateId(db.purchases);
      const created: Purchase = {
        id,
        purchaseNumber: `PO-2026-${String(21 + id).padStart(3, '0')}`,
        branchId: input.branchId,
        supplierId: input.supplierId,
        supplierName: supplier?.name ?? 'Supplier',
        items,
        subtotal,
        discount: input.discount,
        tax,
        totalAmount,
        paidAmount,
        outstandingAmount,
        paymentMethod: input.paymentMethod,
        status: input.markReceivedNow ? 'received' : 'pending',
        createdAt: now,
        receivedAt: input.markReceivedNow ? now : undefined,
        note: input.note,
      };

      setDb((prev) => {
        let nextDb: MockDatabase = {
          ...prev,
          purchases: [created, ...prev.purchases],
          suppliers: prev.suppliers.map((s) =>
            s.id === input.supplierId
              ? {
                  ...s,
                  totalPurchases: s.totalPurchases + totalAmount,
                  outstandingAmount: s.outstandingAmount + outstandingAmount,
                }
              : s
          ),
        };
        if (input.markReceivedNow) {
          nextDb = applyPurchaseToInventory(nextDb, created);
        }
        return nextDb;
      });
      notify(input.markReceivedNow ? 'Purchase received & stock updated' : 'Purchase order created');
      return created;
    },
    [db.suppliers, db.products, db.purchases, actorName, notify]
  );

  const markPurchaseReceived = useCallback(
    (purchaseId: number) => {
      setDb((prev) => {
        const purchase = prev.purchases.find((p) => p.id === purchaseId);
        if (!purchase || purchase.status === 'received' || purchase.status === 'cancelled') return prev;
        const updated = { ...purchase, status: 'received' as const, receivedAt: new Date().toISOString() };
        const nextDb = applyPurchaseToInventory(prev, updated);
        return {
          ...nextDb,
          purchases: nextDb.purchases.map((p) => (p.id === purchaseId ? updated : p)),
          notifications: [
            {
              id: generateId(prev.notifications),
              kind: 'purchase_update',
              title: `${purchase.purchaseNumber} marked received`,
              message: `Inventory updated from ${purchase.supplierName}.`,
              createdAt: new Date().toISOString(),
              read: false,
              targetScreen: 'purchase_detail',
              targetId: purchaseId,
            },
            ...prev.notifications,
          ],
        };
      });
      notify('Purchase marked received & inventory updated');
    },
    [actorName, notify]
  );

  // Customers & Suppliers
  const saveCustomer: AppContextValue['saveCustomer'] = useCallback(
    (input) => {
      let saved!: Customer;
      setDb((prev) => {
        if (input.id) {
          const next = prev.customers.map((c) => {
            if (c.id === input.id) {
              saved = { ...c, ...input, id: c.id };
              return saved;
            }
            return c;
          });
          return { ...prev, customers: next };
        }
        saved = {
          ...input,
          id: generateId(prev.customers),
          companyId: prev.company.id,
          totalPurchases: 0,
          totalOutstanding: 0,
          createdAt: new Date().toISOString(),
        };
        return { ...prev, customers: [saved, ...prev.customers] };
      });
      notify(input.id ? 'Customer updated' : 'Customer added');
      return saved;
    },
    [notify]
  );

  const recordCustomerPayment: AppContextValue['recordCustomerPayment'] = useCallback(
    (customerId, amount, paymentMethod, reference, note) => {
      if (amount <= 0) return;
      setDb((prev) => ({
        ...prev,
        customers: prev.customers.map((c) =>
          c.id === customerId ? { ...c, totalOutstanding: Math.max(0, c.totalOutstanding - amount) } : c
        ),
        customerPayments: [
          {
            id: generateId(prev.customerPayments),
            customerId,
            amount,
            paymentMethod,
            reference: reference || `RCPT-${Date.now().toString().slice(-5)}`,
            note,
            paidAt: new Date().toISOString(),
          },
          ...prev.customerPayments,
        ],
      }));
      notify('Customer payment recorded');
    },
    [notify]
  );

  const saveSupplier: AppContextValue['saveSupplier'] = useCallback(
    (input) => {
      let saved!: Supplier;
      setDb((prev) => {
        if (input.id) {
          const next = prev.suppliers.map((s) => {
            if (s.id === input.id) {
              saved = { ...s, ...input, id: s.id };
              return saved;
            }
            return s;
          });
          return { ...prev, suppliers: next };
        }
        saved = {
          ...input,
          id: generateId(prev.suppliers),
          companyId: prev.company.id,
          totalPurchases: 0,
          outstandingAmount: 0,
          createdAt: new Date().toISOString(),
        };
        return { ...prev, suppliers: [saved, ...prev.suppliers] };
      });
      notify(input.id ? 'Supplier updated' : 'Supplier added');
      return saved;
    },
    [notify]
  );

  const recordSupplierPayment: AppContextValue['recordSupplierPayment'] = useCallback(
    (supplierId, amount, paymentMethod, reference) => {
      if (amount <= 0) return;
      setDb((prev) => ({
        ...prev,
        suppliers: prev.suppliers.map((s) =>
          s.id === supplierId ? { ...s, outstandingAmount: Math.max(0, s.outstandingAmount - amount) } : s
        ),
        supplierPayments: [
          {
            id: generateId(prev.supplierPayments),
            supplierId,
            amount,
            paymentMethod,
            reference: reference || `PAY-${Date.now().toString().slice(-5)}`,
            paidAt: new Date().toISOString(),
          },
          ...prev.supplierPayments,
        ],
      }));
      notify('Supplier payment recorded');
    },
    [notify]
  );

  const saveBranch: AppContextValue['saveBranch'] = useCallback(
    (input) => {
      let saved!: Branch;
      const now = new Date().toISOString();
      setDb((prev) => {
        if (input.id) {
          const next = prev.branches.map((b) => {
            if (b.id === input.id) {
              saved = { ...b, ...input, id: b.id };
              return saved;
            }
            return b;
          });
          return { ...prev, branches: next };
        }
        const id = generateId(prev.branches);
        saved = { ...input, id, companyId: prev.company.id, createdAt: now };
        let invId = generateId(prev.inventory);
        const newInvRows = prev.products.map((p) => ({
          id: invId++,
          branchId: id,
          productId: p.id,
          availableQuantity: 0,
          reservedQuantity: 0,
          minimumStock: p.minimumStock,
          updatedAt: now,
        }));
        return {
          ...prev,
          branches: [...prev.branches, saved],
          inventory: [...prev.inventory, ...newInvRows],
        };
      });
      notify(input.id ? 'Branch updated' : 'New branch created');
      return saved;
    },
    [notify]
  );

  // Stock Transfers — STRICT business rule:
  // Creation does NOT alter destination stock.
  // Dispatch decrements SOURCE stock.
  // Receive increments DESTINATION stock.
  const createTransfer: AppContextValue['createTransfer'] = useCallback(
    ({ sourceBranchId, destinationBranchId, items, notes, asDraft }) => {
      if (sourceBranchId === destinationBranchId) {
        notify('Source and destination branch must differ', 'danger');
        return null;
      }
      if (items.length === 0) return null;
      const now = new Date().toISOString();
      const id = generateId(db.transfers);
      const initialStatus: TransferStatus = asDraft ? 'draft' : 'pending';
      const created: StockTransfer = {
        id,
        reference: `TRF-2026-${String(14 + id).padStart(3, '0')}`,
        sourceBranchId,
        destinationBranchId,
        items: items.map((it) => {
          const p = db.products.find((pr) => pr.id === it.productId);
          return {
            productId: it.productId,
            productName: p?.name ?? 'Product',
            sku: p?.sku ?? '',
            quantity: it.quantity,
          };
        }),
        status: initialStatus,
        notes,
        createdBy: actorName,
        createdAt: now,
        history: [
          {
            status: initialStatus,
            actor: actorName,
            note: asDraft ? 'Saved as draft (stock unchanged)' : 'Transfer requested (stock unchanged until dispatch/receive)',
            timestamp: now,
          },
        ],
      };

      setDb((prev) => ({
        ...prev,
        transfers: [created, ...prev.transfers],
        notifications: [
          {
            id: generateId(prev.notifications),
            kind: 'transfer_update',
            title: `${created.reference} created`,
            message: `Status: ${initialStatus}. Destination stock will only update on receipt.`,
            createdAt: now,
            read: false,
            targetScreen: 'transfer_detail',
            targetId: id,
          },
          ...prev.notifications,
        ],
      }));
      notify('Transfer created — destination stock unchanged until received');
      return created;
    },
    [db.transfers, db.products, actorName, notify]
  );

  const transitionTransfer = useCallback(
    (transferId: number, nextStatus: TransferStatus, note = '') => {
      const now = new Date().toISOString();
      setDb((prev) => {
        const transfer = prev.transfers.find((t) => t.id === transferId);
        if (!transfer) return prev;
        const nextInv = [...prev.inventory];
        let movId = generateId(prev.stockMovements);
        const nextMovs = [...prev.stockMovements];

        if (nextStatus === 'in_transit' && transfer.status === 'approved') {
          // Deduct from source branch upon dispatch
          for (const item of transfer.items) {
            const idx = nextInv.findIndex(
              (i) => i.branchId === transfer.sourceBranchId && i.productId === item.productId
            );
            if (idx >= 0) {
              const oldQty = nextInv[idx].availableQuantity;
              const newQty = Math.max(0, oldQty - item.quantity);
              nextInv[idx] = { ...nextInv[idx], availableQuantity: newQty, updatedAt: now };
              nextMovs.unshift({
                id: movId++,
                branchId: transfer.sourceBranchId,
                productId: item.productId,
                type: 'transfer_out',
                quantityChange: -item.quantity,
                previousQuantity: oldQty,
                newQuantity: newQty,
                reference: transfer.reference,
                note: `Dispatched to destination branch`,
                performedBy: actorName,
                createdAt: now,
              });
            }
          }
        }

        if (nextStatus === 'received' && transfer.status === 'in_transit') {
          // ONLY increase destination stock when transfer is received
          for (const item of transfer.items) {
            const idx = nextInv.findIndex(
              (i) => i.branchId === transfer.destinationBranchId && i.productId === item.productId
            );
            if (idx >= 0) {
              const oldQty = nextInv[idx].availableQuantity;
              const newQty = oldQty + item.quantity;
              nextInv[idx] = { ...nextInv[idx], availableQuantity: newQty, updatedAt: now };
              nextMovs.unshift({
                id: movId++,
                branchId: transfer.destinationBranchId,
                productId: item.productId,
                type: 'transfer_in',
                quantityChange: item.quantity,
                previousQuantity: oldQty,
                newQuantity: newQty,
                reference: transfer.reference,
                note: `Received from source branch`,
                performedBy: actorName,
                createdAt: now,
              });
            }
          }
        }

        const updated: StockTransfer = {
          ...transfer,
          status: nextStatus,
          approvedBy: nextStatus === 'approved' ? actorName : transfer.approvedBy,
          history: [
            ...transfer.history,
            {
              status: nextStatus,
              actor: actorName,
              note:
                note ||
                (nextStatus === 'approved'
                  ? 'Transfer approved for dispatch'
                  : nextStatus === 'in_transit'
                  ? 'Stock deducted from source & dispatched'
                  : nextStatus === 'received'
                  ? 'Stock received & added to destination branch'
                  : `Status changed to ${nextStatus}`),
              timestamp: now,
            },
          ],
        };

        return {
          ...prev,
          transfers: prev.transfers.map((t) => (t.id === transferId ? updated : t)),
          inventory: nextInv,
          stockMovements: nextMovs,
        };
      });
      notify(
        nextStatus === 'received'
          ? 'Transfer received — destination stock increased'
          : nextStatus === 'in_transit'
          ? 'Transfer dispatched — source stock deducted'
          : `Transfer updated to ${nextStatus.replace(/_/g, ' ')}`
      );
    },
    [actorName, notify]
  );

  const addExpense: AppContextValue['addExpense'] = useCallback(
    (input) => {
      let created!: Expense;
      setDb((prev) => {
        created = {
          ...input,
          id: generateId(prev.expenses),
          createdBy: actorName,
        };
        return { ...prev, expenses: [created, ...prev.expenses] };
      });
      notify('Expense recorded');
      return created;
    },
    [actorName, notify]
  );

  const saveEmployee: AppContextValue['saveEmployee'] = useCallback(
    (input) => {
      let saved!: Employee;
      setDb((prev) => {
        if (input.id) {
          const next = prev.employees.map((e) => {
            if (e.id === input.id) {
              saved = { ...e, ...input, id: e.id };
              return saved;
            }
            return e;
          });
          return { ...prev, employees: next };
        }
        saved = {
          ...input,
          id: generateId(prev.employees),
          companyId: prev.company.id,
          lastActiveAt: new Date().toISOString(),
          recentActivity: 'Added to team roster',
        };
        return { ...prev, employees: [saved, ...prev.employees] };
      });
      notify(input.id ? 'Employee updated' : 'Employee added');
      return saved;
    },
    [notify]
  );

  const addCategory = useCallback((name: string, businessType: BusinessType | 'all') => {
    setDb((prev) => ({
      ...prev,
      categories: [...prev.categories, { id: generateId(prev.categories), name, businessType }],
    }));
    notify('Category added');
  }, [notify]);

  const addTax = useCallback((name: string, percentage: number) => {
    setDb((prev) => ({
      ...prev,
      taxes: [...prev.taxes, { id: generateId(prev.taxes), name, percentage, isDefault: false }],
    }));
    notify('Tax slab added');
  }, [notify]);

  const addUnit = useCallback((unitName: string) => {
    setDb((prev) => ({
      ...prev,
      units: prev.units.includes(unitName) ? prev.units : [...prev.units, unitName],
    }));
    notify('Unit added');
  }, [notify]);

  const markNotificationRead = useCallback((id: number) => {
    setDb((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => (n.id === id ? { ...n, read: true } : n)),
    }));
  }, []);

  const markAllNotificationsRead = useCallback(() => {
    setDb((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => ({ ...n, read: true })),
    }));
    notify('All notifications marked read', 'info');
  }, [notify]);

  const unreadNotificationsCount = useMemo(
    () => db.notifications.filter((n) => !n.read).length,
    [db.notifications]
  );

  const resetDemoData = useCallback(() => {
    const fresh = createSeedDatabase();
    setDb(fresh);
    setCart([]);
    setSelectedBranchId('all');
    setDateRange('month');
    setRoute({ name: 'home' });
    setHistory([]);
    notify('Demo data restored to initial state', 'info');
  }, [notify]);

  const completeAuthDemo = useCallback(() => {
    setAuthStep('authenticated');
    setRoute({ name: 'home' });
    setHistory([]);
    notify('Signed in to demo workspace');
  }, [notify]);

  const value: AppContextValue = {
    db,
    route,
    history,
    navigate,
    goBack,
    activeTab: TAB_FOR_ROUTE[route.name] ?? 'home',
    authStep,
    setAuthStep,
    completeAuthDemo,
    currentRole,
    setCurrentRole,
    selectedBranchId,
    setSelectedBranchId,
    effectiveBranchId,
    dateRange,
    setDateRange,
    previewMode,
    setPreviewMode,
    getProductStock,
    getBranchStock,
    getProductMinStock,
    toast,
    notify,
    dismissToast,
    updateCompany,
    saveProduct,
    toggleProductStatus,
    deleteProduct,
    adjustStock,
    cart,
    addToCart,
    updateCartQty,
    updateCartDiscount,
    removeFromCart,
    clearCart,
    completeSale,
    returnSale,
    cancelSale,
    createPurchase,
    markPurchaseReceived,
    saveCustomer,
    recordCustomerPayment,
    saveSupplier,
    recordSupplierPayment,
    saveBranch,
    createTransfer,
    transitionTransfer,
    addExpense,
    saveEmployee,
    addCategory,
    addTax,
    addUnit,
    markNotificationRead,
    markAllNotificationsRead,
    unreadNotificationsCount,
    resetDemoData,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

export function useAppStore(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useAppStore must be used inside AppProvider');
  return ctx;
}
