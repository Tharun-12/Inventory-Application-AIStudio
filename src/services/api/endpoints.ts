/**
 * Backend REST API Endpoint Registry.
 * Prepared for drop-in Axios replacement when Node.js + Express + MySQL backend is connected.
 * Currently all screens consume the local mock repository in src/store/useAppStore.tsx.
 */

export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:4000';

export const API_ENDPOINTS = {
  auth: {
    login: 'POST /api/auth/login',
    register: 'POST /api/auth/register',
    me: 'GET /api/auth/me',
  },
  products: {
    list: 'GET /api/products',
    create: 'POST /api/products',
    detail: (id: number) => `GET /api/products/${id}`,
    update: (id: number) => `PUT /api/products/${id}`,
    delete: (id: number) => `DELETE /api/products/${id}`,
  },
  inventory: {
    list: 'GET /api/inventory',
    byProduct: (productId: number) => `GET /api/inventory/${productId}`,
    lowStock: 'GET /api/inventory/low-stock',
    adjust: 'POST /api/inventory/adjustments',
  },
  sales: {
    list: 'GET /api/sales',
    create: 'POST /api/sales',
    detail: (id: number) => `GET /api/sales/${id}`,
    returnSale: (id: number) => `POST /api/sales/${id}/returns`,
  },
  purchases: {
    list: 'GET /api/purchases',
    create: 'POST /api/purchases',
    detail: (id: number) => `GET /api/purchases/${id}`,
  },
  customers: {
    list: 'GET /api/customers',
    create: 'POST /api/customers',
    update: (id: number) => `PUT /api/customers/${id}`,
  },
  suppliers: {
    list: 'GET /api/suppliers',
    create: 'POST /api/suppliers',
  },
  branches: {
    list: 'GET /api/branches',
    create: 'POST /api/branches',
  },
  transfers: {
    list: 'GET /api/transfers',
    create: 'POST /api/transfers',
    approve: (id: number) => `PUT /api/transfers/${id}/approve`,
    dispatch: (id: number) => `PUT /api/transfers/${id}/dispatch`,
    receive: (id: number) => `PUT /api/transfers/${id}/receive`,
  },
  reports: {
    sales: 'GET /api/reports/sales',
    inventory: 'GET /api/reports/inventory',
    profitLoss: 'GET /api/reports/profit-loss',
  },
} as const;

export const REACT_NATIVE_SCREEN_MAP: Record<string, { expoRoute: string; apiCalls: string[] }> = {
  home: { expoRoute: 'app/(tabs)/index.tsx', apiCalls: [API_ENDPOINTS.reports.sales, API_ENDPOINTS.inventory.lowStock] },
  inventory: { expoRoute: 'app/(tabs)/inventory.tsx', apiCalls: [API_ENDPOINTS.products.list, API_ENDPOINTS.inventory.list] },
  product_detail: { expoRoute: 'app/products/[id].tsx', apiCalls: [API_ENDPOINTS.products.detail(1), API_ENDPOINTS.inventory.byProduct(1)] },
  product_form: { expoRoute: 'app/products/form.tsx', apiCalls: [API_ENDPOINTS.products.create, API_ENDPOINTS.products.update(1)] },
  pos: { expoRoute: 'app/(tabs)/pos.tsx', apiCalls: [API_ENDPOINTS.products.list, API_ENDPOINTS.inventory.list] },
  pos_cart: { expoRoute: 'app/pos/cart.tsx', apiCalls: [API_ENDPOINTS.customers.list] },
  pos_checkout: { expoRoute: 'app/pos/checkout.tsx', apiCalls: [API_ENDPOINTS.sales.create] },
  pos_success: { expoRoute: 'app/pos/invoice-success.tsx', apiCalls: [API_ENDPOINTS.sales.detail(1)] },
  sales: { expoRoute: 'app/sales/index.tsx', apiCalls: [API_ENDPOINTS.sales.list] },
  sale_detail: { expoRoute: 'app/sales/[id].tsx', apiCalls: [API_ENDPOINTS.sales.detail(1), API_ENDPOINTS.sales.returnSale(1)] },
  purchases: { expoRoute: 'app/purchases/index.tsx', apiCalls: [API_ENDPOINTS.purchases.list] },
  purchase_form: { expoRoute: 'app/purchases/new.tsx', apiCalls: [API_ENDPOINTS.purchases.create] },
  purchase_detail: { expoRoute: 'app/purchases/[id].tsx', apiCalls: [API_ENDPOINTS.purchases.detail(1)] },
  customers: { expoRoute: 'app/(tabs)/customers.tsx', apiCalls: [API_ENDPOINTS.customers.list] },
  customer_detail: { expoRoute: 'app/customers/[id].tsx', apiCalls: [API_ENDPOINTS.customers.update(1)] },
  suppliers: { expoRoute: 'app/suppliers/index.tsx', apiCalls: [API_ENDPOINTS.suppliers.list] },
  supplier_detail: { expoRoute: 'app/suppliers/[id].tsx', apiCalls: [API_ENDPOINTS.suppliers.list] },
  branches: { expoRoute: 'app/branches/index.tsx', apiCalls: [API_ENDPOINTS.branches.list] },
  branch_detail: { expoRoute: 'app/branches/[id].tsx', apiCalls: [API_ENDPOINTS.branches.list, API_ENDPOINTS.inventory.list] },
  transfers: { expoRoute: 'app/transfers/index.tsx', apiCalls: [API_ENDPOINTS.transfers.list] },
  transfer_form: { expoRoute: 'app/transfers/new.tsx', apiCalls: [API_ENDPOINTS.transfers.create] },
  transfer_detail: { expoRoute: 'app/transfers/[id].tsx', apiCalls: [API_ENDPOINTS.transfers.approve(1), API_ENDPOINTS.transfers.dispatch(1), API_ENDPOINTS.transfers.receive(1)] },
  adjustments: { expoRoute: 'app/inventory/adjustments.tsx', apiCalls: [API_ENDPOINTS.inventory.adjust] },
  expenses: { expoRoute: 'app/expenses/index.tsx', apiCalls: ['GET /api/expenses', 'POST /api/expenses'] },
  reports: { expoRoute: 'app/reports/index.tsx', apiCalls: [API_ENDPOINTS.reports.sales, API_ENDPOINTS.reports.inventory, API_ENDPOINTS.reports.profitLoss] },
  employees: { expoRoute: 'app/employees/index.tsx', apiCalls: ['GET /api/employees', 'POST /api/employees'] },
  notifications: { expoRoute: 'app/notifications.tsx', apiCalls: ['GET /api/notifications'] },
  settings: { expoRoute: 'app/settings/index.tsx', apiCalls: [API_ENDPOINTS.auth.me] },
  more: { expoRoute: 'app/(tabs)/more.tsx', apiCalls: [API_ENDPOINTS.auth.me] },
};
