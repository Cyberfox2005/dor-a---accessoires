import type {
  AdminKPIs,
  Category,
  DeliveryType,
  Order,
  OrderStatus,
  Product,
  ShippingRate,
} from '../../shared/types';

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const res = await fetch(path, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
  });
  const text = await res.text();
  let json: Record<string, unknown> = {};
  if (text) {
    try {
      json = JSON.parse(text) as Record<string, unknown>;
    } catch {
      throw new Error('Unexpected server response.');
    }
  }
  if (!res.ok) {
    const msg = typeof json.error === 'string' ? json.error : `Request failed (${res.status})`;
    throw new Error(msg);
  }
  return json as T;
}

function authHeaders(token: string): Record<string, string> {
  return { Authorization: `Bearer ${token}` };
}

export const api = {
  // Public Storefront
  getCategories: () => request<{ data: Category[] }>('/api/categories'),
  getProducts: (params?: { category?: string; q?: string; maxPrice?: number; featured?: boolean }) => {
    const qs = new URLSearchParams();
    if (params?.category) qs.set('category', params.category);
    if (params?.q) qs.set('q', params.q);
    if (params?.maxPrice !== undefined) qs.set('maxPrice', String(params.maxPrice));
    if (params?.featured) qs.set('featured', 'true');
    const suffix = qs.toString() ? `?${qs.toString()}` : '';
    return request<{ data: Product[] }>(`/api/products${suffix}`);
  },
  getProductBySlug: (slug: string) =>
    request<{ data: Product; related: Product[] }>(`/api/products/${encodeURIComponent(slug)}`),
  getShippingRates: () => request<{ data: ShippingRate[] }>('/api/shipping-rates'),
  createOrder: (payload: {
    customer_name: string;
    phone: string;
    wilaya_code: string;
    commune: string;
    address: string;
    delivery_type: DeliveryType;
    notes: string;
    items: Array<{ product_id: number; variant: string; quantity: number }>;
  }) =>
    request<{ data: Order }>('/api/orders', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  // Admin Auth
  getAdminAuthStatus: () =>
    request<{ needsSetup: boolean; envConfigured: boolean }>('/api/admin/auth/status'),
  setupAdmin: (email: string, password: string) =>
    request<{ token: string; admin: { email: string } }>('/api/admin/auth/setup', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }),
  loginAdmin: (email: string, password: string) =>
    request<{ token: string; admin: { email: string } }>('/api/admin/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }),

  // Protected Admin Endpoints
  getDashboard: (token: string) =>
    request<{ data: AdminKPIs }>('/api/admin/dashboard', {
      headers: authHeaders(token),
    }),
  getAdminProducts: (token: string) =>
    request<{ data: Product[] }>('/api/admin/products', {
      headers: authHeaders(token),
    }),
  createProduct: (token: string, payload: Record<string, unknown>) =>
    request<{ data: Product }>('/api/admin/products', {
      method: 'POST',
      headers: authHeaders(token),
      body: JSON.stringify(payload),
    }),
  updateProduct: (token: string, id: number, payload: Record<string, unknown>) =>
    request<{ data: Product }>(`/api/admin/products/${id}`, {
      method: 'PUT',
      headers: authHeaders(token),
      body: JSON.stringify(payload),
    }),
  deleteProduct: (token: string, id: number) =>
    request<{ ok: boolean }>(`/api/admin/products/${id}`, {
      method: 'DELETE',
      headers: authHeaders(token),
    }),
  uploadProductImage: (token: string, dataUrl: string) =>
    request<{ path: string }>('/api/admin/upload', {
      method: 'POST',
      headers: authHeaders(token),
      body: JSON.stringify({ dataUrl }),
    }),
  getAdminOrders: (token: string, status?: string) => {
    const suffix = status && status !== 'All' ? `?status=${encodeURIComponent(status)}` : '';
    return request<{ data: Order[] }>(`/api/admin/orders${suffix}`, {
      headers: authHeaders(token),
    });
  },
  updateOrderStatus: (token: string, id: number, status: OrderStatus) =>
    request<{ data: Order }>(`/api/admin/orders/${id}/status`, {
      method: 'PATCH',
      headers: authHeaders(token),
      body: JSON.stringify({ status }),
    }),
  updateShippingRate: (token: string, id: number, homePrice: number, deskPrice: number) =>
    request<{ data: ShippingRate }>(`/api/admin/shipping-rates/${id}`, {
      method: 'PUT',
      headers: authHeaders(token),
      body: JSON.stringify({ home_price: homePrice, desk_price: deskPrice }),
    }),
  exportOrdersCsv: async (token: string, status?: string): Promise<Blob> => {
    const suffix = status && status !== 'All' ? `?status=${encodeURIComponent(status)}` : '';
    const res = await fetch(`/api/admin/orders/export${suffix}`, {
      headers: authHeaders(token),
    });
    if (!res.ok) throw new Error('Failed to export orders CSV.');
    return res.blob();
  },
};
