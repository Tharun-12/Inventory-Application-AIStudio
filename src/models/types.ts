// Core Domain Models — Strict TypeScript interfaces ready for Node.js + Express + MySQL integration.

export type BusinessType =
  | 'jewellery'
  | 'clothing'
  | 'electronics'
  | 'general_retail'
  | 'wholesale'
  | 'distribution';

export type UserRole =
  | 'super_admin'
  | 'business_owner'
  | 'admin'
  | 'branch_manager'
  | 'cashier'
  | 'inventory_operator';

export type PaymentMethod = 'cash' | 'upi' | 'card' | 'bank_transfer' | 'other';

export type StockStatus = 'in_stock' | 'low_stock' | 'out_of_stock' | 'inactive';

export type TransferStatus =
  | 'draft'
  | 'pending'
  | 'approved'
  | 'in_transit'
  | 'received'
  | 'rejected'
  | 'cancelled';

export type DateRangeKey = 'today' | 'week' | 'month' | 'all';

export interface Company {
  id: number;
  name: string;
  legalName: string;
  businessType: BusinessType;
  gstNumber: string;
  phone: string;
  email: string;
  address: string;
  city: string;
  state: string;
  invoicePrefix: string;
  defaultTaxPercentage: number;
  currency: 'INR';
  logoInitials: string;
}

export interface Branch {
  id: number;
  companyId: number;
  name: string;
  code: string;
  address: string;
  city: string;
  phone: string;
  managerName: string;
  status: 'active' | 'inactive';
  createdAt: string;
}

export interface Employee {
  id: number;
  companyId: number;
  name: string;
  email: string;
  phone: string;
  role: UserRole;
  branchId: number;
  status: 'active' | 'inactive';
  joinedDate: string;
  lastActiveAt: string;
  recentActivity: string;
}

export interface Category {
  id: number;
  name: string;
  businessType: BusinessType | 'all';
  productCount?: number;
}

// Industry-specific typed attribute structures (separate from base Product)
export interface JewelleryAttributes {
  grossWeight: number;     // grams
  netWeight: number;       // grams
  stoneWeight: number;     // grams
  purity: string;          // e.g. '22K (916)', '925 Sterling'
  makingCharges: number;   // INR
  wastagePercentage: number;
  metalType: 'Gold' | 'Silver' | 'Platinum' | 'Diamond';
  hsnCode: string;
}

export interface ClothingAttributes {
  size: string;            // e.g. 'M, L, XL'
  colour: string;
  fabric: string;
  style: string;
  variants: Array<{ size: string; colour: string; skuSuffix: string; qty: number }>;
}

export interface ElectronicsAttributes {
  brand: string;
  modelNumber: string;
  serialNumber?: string;
  imei?: string;
  warrantyPeriod: string;  // e.g. '12 Months'
}

export interface WholesaleAttributes {
  bulkPrice: number;
  minimumOrderQuantity: number;
  unitOfMeasurement: string;
  priceTiers: Array<{ minQty: number; unitPrice: number }>;
}

export interface Product {
  id: number;
  companyId: number;
  name: string;
  sku: string;
  barcode?: string;
  categoryId: number;
  brand: string;
  description: string;
  imageUrl?: string;
  vectorKind?: 'tv' | 'ring' | 'saree' | 'watch' | 'rice' | 'mixer';
  purchasePrice: number;
  sellingPrice: number;
  taxPercentage: number;
  unit: string;
  status: 'active' | 'inactive';
  businessType: BusinessType;
  minimumStock: number;
  jewelleryAttributes?: JewelleryAttributes;
  clothingAttributes?: ClothingAttributes;
  electronicsAttributes?: ElectronicsAttributes;
  wholesaleAttributes?: WholesaleAttributes;
  createdAt: string;
  updatedAt: string;
}

export interface BranchInventory {
  id: number;
  branchId: number;
  productId: number;
  availableQuantity: number;
  reservedQuantity: number;
  minimumStock: number;
  updatedAt: string;
}

export type StockMovementType =
  | 'sale'
  | 'sale_return'
  | 'purchase_received'
  | 'transfer_out'
  | 'transfer_in'
  | 'adjustment_add'
  | 'adjustment_remove'
  | 'opening_stock';

export interface StockMovement {
  id: number;
  branchId: number;
  productId: number;
  type: StockMovementType;
  quantityChange: number; // positive or negative
  previousQuantity: number;
  newQuantity: number;
  reference: string;
  note: string;
  performedBy: string;
  createdAt: string;
}

export type AdjustmentReason = 'damaged_goods' | 'missing_stock' | 'manual_correction' | 'opening_stock';

export interface StockAdjustment {
  id: number;
  branchId: number;
  productId: number;
  reason: AdjustmentReason;
  previousQuantity: number;
  newQuantity: number;
  delta: number;
  note: string;
  performedBy: string;
  createdAt: string;
}

export interface Customer {
  id: number;
  companyId: number;
  name: string;
  phone: string;
  email: string;
  address: string;
  city: string;
  gstNumber?: string;
  totalPurchases: number;
  totalOutstanding: number;
  createdAt: string;
}

export interface CustomerPayment {
  id: number;
  customerId: number;
  amount: number;
  paymentMethod: PaymentMethod;
  reference: string;
  note: string;
  paidAt: string;
}

export interface Supplier {
  id: number;
  companyId: number;
  name: string;
  contactPerson: string;
  phone: string;
  email: string;
  address: string;
  gstNumber?: string;
  totalPurchases: number;
  outstandingAmount: number;
  createdAt: string;
}

export interface SupplierPayment {
  id: number;
  supplierId: number;
  amount: number;
  paymentMethod: PaymentMethod;
  reference: string;
  paidAt: string;
}

export interface CartItem {
  productId: number;
  quantity: number;
  unitPrice: number;
  discountPercent: number;
  taxPercentage: number;
}

export interface SaleItem {
  productId: number;
  productName: string;
  sku: string;
  quantity: number;
  unitPrice: number;
  discountAmount: number;
  taxAmount: number;
  lineTotal: number;
}

export type SaleStatus = 'completed' | 'partial' | 'unpaid' | 'returned' | 'cancelled';

export interface Sale {
  id: number;
  invoiceNumber: string;
  branchId: number;
  customerId?: number;
  customerName: string;
  items: SaleItem[];
  subtotal: number;
  discount: number;
  tax: number;
  totalAmount: number;
  paidAmount: number;
  outstandingAmount: number;
  paymentMethod: PaymentMethod;
  status: SaleStatus;
  cashierName: string;
  createdAt: string;
  note?: string;
}

export interface PurchaseItem {
  productId: number;
  productName: string;
  quantity: number;
  purchasePrice: number;
  discountAmount: number;
  taxPercentage: number;
  taxAmount: number;
  lineTotal: number;
}

export type PurchaseStatus = 'ordered' | 'pending' | 'received' | 'cancelled';

export interface Purchase {
  id: number;
  purchaseNumber: string;
  branchId: number;
  supplierId: number;
  supplierName: string;
  items: PurchaseItem[];
  subtotal: number;
  discount: number;
  tax: number;
  totalAmount: number;
  paidAmount: number;
  outstandingAmount: number;
  paymentMethod: PaymentMethod;
  status: PurchaseStatus;
  createdAt: string;
  receivedAt?: string;
  note?: string;
}

export interface TransferItem {
  productId: number;
  productName: string;
  sku: string;
  quantity: number;
}

export interface TransferHistoryEntry {
  status: TransferStatus;
  actor: string;
  note: string;
  timestamp: string;
}

export interface StockTransfer {
  id: number;
  reference: string;
  sourceBranchId: number;
  destinationBranchId: number;
  items: TransferItem[];
  status: TransferStatus;
  notes: string;
  createdBy: string;
  approvedBy?: string;
  createdAt: string;
  history: TransferHistoryEntry[];
}

export type ExpenseCategory =
  | 'Rent'
  | 'Electricity & Utilities'
  | 'Salaries'
  | 'Transport & Logistics'
  | 'Packaging'
  | 'Marketing'
  | 'Maintenance'
  | 'Miscellaneous';

export interface Expense {
  id: number;
  branchId: number;
  category: ExpenseCategory;
  title: string;
  amount: number;
  paymentMethod: PaymentMethod;
  expenseDate: string;
  receiptNote?: string;
  notes: string;
  createdBy: string;
}

export type NotificationKind =
  | 'low_stock'
  | 'out_of_stock'
  | 'new_sale'
  | 'purchase_update'
  | 'transfer_update'
  | 'payment_reminder';

export interface AppNotification {
  id: number;
  kind: NotificationKind;
  title: string;
  message: string;
  createdAt: string;
  read: boolean;
  targetScreen?: RouteName;
  targetId?: number;
}

export interface TaxConfig {
  id: number;
  name: string;
  percentage: number;
  isDefault: boolean;
}

// Primary Bottom Tab Routes
export type MainTab = 'home' | 'inventory' | 'pos' | 'customers' | 'more';

// Full Screen Route Registry (maps directly to Expo Router paths)
export type RouteName =
  | 'home'
  | 'inventory'
  | 'product_detail'
  | 'product_form'
  | 'pos'
  | 'pos_cart'
  | 'pos_checkout'
  | 'pos_success'
  | 'sales'
  | 'sale_detail'
  | 'purchases'
  | 'purchase_form'
  | 'purchase_detail'
  | 'customers'
  | 'customer_detail'
  | 'suppliers'
  | 'supplier_detail'
  | 'branches'
  | 'branch_detail'
  | 'transfers'
  | 'transfer_form'
  | 'transfer_detail'
  | 'adjustments'
  | 'expenses'
  | 'reports'
  | 'employees'
  | 'notifications'
  | 'settings'
  | 'more';

export interface RouteState {
  name: RouteName;
  params?: Record<string, any>;
}

export type AuthStep =
  | 'authenticated'
  | 'splash'
  | 'welcome'
  | 'login'
  | 'signup'
  | 'forgot_password'
  | 'otp'
  | 'business_register'
  | 'business_type'
  | 'branch_create'
  | 'profile_setup';

export const BUSINESS_TYPE_META: Record<
  BusinessType,
  { label: string; shortLabel: string; description: string; sampleAttributes: string }
> = {
  jewellery: {
    label: 'Jewellery & Gems',
    shortLabel: 'Jewellery',
    description: 'Weight, purity, wastage, making charges and HSN tracking',
    sampleAttributes: 'Gross/Net weight, Purity, Making charges, Metal type',
  },
  clothing: {
    label: 'Clothing & Textiles',
    shortLabel: 'Clothing',
    description: 'Sizes, colours, fabric details and seasonal variants',
    sampleAttributes: 'Size, Colour, Fabric, Style, Variant matrix',
  },
  electronics: {
    label: 'Electronics & Appliances',
    shortLabel: 'Electronics',
    description: 'Model numbers, serial/IMEI tracking and warranty terms',
    sampleAttributes: 'Brand, Model #, Serial/IMEI, Warranty period',
  },
  general_retail: {
    label: 'General Retail Store',
    shortLabel: 'General Retail',
    description: 'Fast barcode billing, multi-category shelves and reorder alerts',
    sampleAttributes: 'Barcode, MRP, Tax rate, Min stock threshold',
  },
  wholesale: {
    label: 'Wholesale Trading',
    shortLabel: 'Wholesale',
    description: 'Bulk pricing tiers, MOQ rules and credit ledger billing',
    sampleAttributes: 'Bulk price, MOQ, Unit pack, Price tiers',
  },
  distribution: {
    label: 'Multi-Branch Distribution',
    shortLabel: 'Distribution',
    description: 'Warehouse dispatch, branch transfers and territory sales',
    sampleAttributes: 'Bulk cartons, Transit transfers, Credit cycles',
  },
};

export const ROLE_META: Record<UserRole, { label: string; summary: string; permissions: string[] }> = {
  super_admin: {
    label: 'Super Admin',
    summary: 'Full access across all companies, branches, roles and settings',
    permissions: ['All modules', 'Manage roles', 'Approve transfers', 'Delete records'],
  },
  business_owner: {
    label: 'Business Owner',
    summary: 'Full business control, financials, branches and team setup',
    permissions: ['All modules', 'P&L reports', 'Branch management', 'Approve transfers'],
  },
  admin: {
    label: 'Admin',
    summary: 'Operations, inventory, purchases, sales and staff management',
    permissions: ['Inventory & POS', 'Purchases', 'Reports', 'Approve transfers'],
  },
  branch_manager: {
    label: 'Branch Manager',
    summary: 'Manages assigned branch billing, stock, expenses and transfers',
    permissions: ['Branch POS', 'Branch stock', 'Request transfers', 'Branch expenses'],
  },
  cashier: {
    label: 'Cashier',
    summary: 'Focused on fast POS checkout, customer lookup and invoices',
    permissions: ['POS Billing', 'View products', 'Add customers', 'Sales history'],
  },
  inventory_operator: {
    label: 'Inventory Operator',
    summary: 'Manages stock counts, purchases, adjustments and dispatches',
    permissions: ['Inventory', 'Adjustments', 'Purchases', 'Dispatch/Receive transfers'],
  },
};
