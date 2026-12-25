import axios, { type AxiosError, type InternalAxiosRequestConfig } from 'axios';

/**
 * In-memory Sanctum Bearer token holder.
 * Keeps admin tokens out of localStorage / sessionStorage to reduce XSS exposure.
 */
let adminBearerToken: string | null = null;
let onUnauthorizedHandler: (() => void) | null = null;

export function setSanctumToken(token: string | null): void {
  adminBearerToken = token;
}

export function getSanctumToken(): string | null {
  return adminBearerToken;
}

/**
 * Register a React Router SPA navigation handler (e.g. `() => navigate('/admin/login')`)
 * invoked automatically whenever a protected admin call returns HTTP 401.
 */
export function registerUnauthorizedHandler(handler: () => void): void {
  onUnauthorizedHandler = handler;
}

export const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '/api/v1',
  timeout: 15000,
  headers: {
    Accept: 'application/json',
    'Content-Type': 'application/json',
  },
});

// Attach Sanctum Bearer token on requests targeting protected admin routes
apiClient.interceptors.request.use((config: InternalAxiosRequestConfig) => {
  const url = config.url ?? '';
  if (url.startsWith('/admin') && !url.startsWith('/admin/login') && adminBearerToken) {
    config.headers.Authorization = `Bearer ${adminBearerToken}`;
  }
  return config;
});

// Clear in-memory session and trigger SPA redirect to /admin/login on HTTP 401
apiClient.interceptors.response.use(
  (response) => response,
  (error: AxiosError) => {
    const status = error.response?.status;
    const url = error.config?.url ?? '';

    if (status === 401 && url.startsWith('/admin') && !url.startsWith('/admin/login')) {
      adminBearerToken = null;
      if (onUnauthorizedHandler) {
        onUnauthorizedHandler();
      } else if (typeof window !== 'undefined' && window.location.pathname !== '/admin/login') {
        window.history.pushState({}, '', '/admin/login');
        window.dispatchEvent(new PopStateEvent('popstate'));
      }
    }

    return Promise.reject(error);
  },
);

export const doreaApi = {
  // ---- Public Storefront (100% Guest COD) ----
  getCategories: () => apiClient.get('/categories'),
  getProducts: (params?: {
    category?: string;
    q?: string;
    min_price?: number;
    max_price?: number;
    featured?: boolean;
    sort?: 'newest' | 'price_asc' | 'price_desc';
    per_page?: number;
  }) => apiClient.get('/products', { params }),
  getProductBySlug: (slug: string) => apiClient.get(`/products/${encodeURIComponent(slug)}`),
  getShippingRates: () => apiClient.get('/shipping-rates'),
  createOrder: (payload: {
    customer_name: string;
    phone: string;
    wilaya_code: string;
    commune: string;
    delivery_type: 'home' | 'desk';
    address?: string;
    notes?: string;
    items: Array<{ product_id: number; variant?: string; quantity: number }>;
  }) => apiClient.post('/orders', payload),

  // ---- Admin Auth (Sanctum) ----
  login: async (email: string, password: string) => {
    const res = await apiClient.post('/admin/login', { email, password });
    setSanctumToken(res.data.token);
    return res.data;
  },
  me: () => apiClient.get('/admin/me'),
  logout: async () => {
    try {
      await apiClient.post('/admin/logout');
    } finally {
      setSanctumToken(null);
    }
  },

  // ---- Admin Management ----
  getDashboard: () => apiClient.get('/admin/dashboard'),
  getAdminProducts: (params?: { category_id?: number; q?: string; is_active?: boolean }) =>
    apiClient.get('/admin/products', { params }),
  createProduct: (formData: FormData) =>
    apiClient.post('/admin/products', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),
  updateProduct: (id: number, payload: Record<string, unknown>) =>
    apiClient.put(`/admin/products/${id}`, payload),
  toggleProductActive: (id: number) =>
    apiClient.patch(`/admin/products/${id}/toggle-active`),
  deleteProduct: (id: number) => apiClient.delete(`/admin/products/${id}`),
  uploadProductImages: (id: number, files: File[]) => {
    const fd = new FormData();
    files.forEach((f) => fd.append('images[]', f));
    return apiClient.post(`/admin/products/${id}/images`, fd, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },
  deleteProductImage: (imageId: number) => apiClient.delete(`/admin/product-images/${imageId}`),
  getOrders: (params?: { status?: string; q?: string; per_page?: number }) =>
    apiClient.get('/admin/orders', { params }),
  updateOrderStatus: (id: number, status: string) =>
    apiClient.patch(`/admin/orders/${id}/status`, { status }),
  exportOrdersCsv: (status?: string) =>
    apiClient.get('/admin/orders/export', {
      params: status ? { status } : undefined,
      responseType: 'blob',
    }),
  getAdminShippingRates: () => apiClient.get('/admin/shipping-rates'),
  updateShippingRate: (id: number, payload: { home_price: number; desk_price: number }) =>
    apiClient.put(`/admin/shipping-rates/${id}`, payload),
  bulkUpdateShippingRates: (
    rates: Array<{ id: number; home_price: number; desk_price: number }>,
  ) => apiClient.put('/admin/shipping-rates/bulk', { rates }),
};
