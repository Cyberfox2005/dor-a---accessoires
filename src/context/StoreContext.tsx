import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import type { CartItem, Category, Locale, Order, Product, ShippingRate } from '../../shared/types';
import { api } from '../lib/api';
import { TRANSLATIONS, type Translations } from '../lib/i18n';

const CART_STORAGE_KEY = 'dorea_cart_v1';
const THEME_STORAGE_KEY = 'dorea_theme_v1';
const LOCALE_STORAGE_KEY = 'dorea_locale_v1';
const LAST_ORDER_STORAGE_KEY = 'dorea_last_order_v1';

interface StoreContextValue {
  locale: Locale;
  setLocale: (l: Locale) => void;
  dir: 'ltr' | 'rtl';
  t: Translations;
  theme: 'light' | 'dark';
  toggleTheme: () => void;
  categories: Category[];
  products: Product[];
  shippingRates: ShippingRate[];
  loadingStore: boolean;
  storeError: string | null;
  refreshStore: () => Promise<void>;
  cart: CartItem[];
  cartCount: number;
  cartSubtotal: number;
  isCartOpen: boolean;
  setCartOpen: (open: boolean) => void;
  addToCart: (product: Product, variant: string, quantity?: number, openDrawer?: boolean) => void;
  updateCartQty: (key: string, quantity: number) => void;
  removeFromCart: (key: string) => void;
  clearCart: () => void;
  lastOrder: Order | null;
  setLastOrder: (order: Order | null) => void;
  adminToken: string | null;
  adminEmail: string | null;
  setAdminSession: (token: string | null, email: string | null) => void;
}

const StoreContext = createContext<StoreContextValue | null>(null);

function loadInitialCart(): CartItem[] {
  try {
    const raw = localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function loadInitialOrder(): Order | null {
  try {
    const raw = localStorage.getItem(LAST_ORDER_STORAGE_KEY);
    return raw ? (JSON.parse(raw) as Order) : null;
  } catch {
    return null;
  }
}

export function StoreProvider({ children }: { children: ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>(() => {
    try {
      const saved = localStorage.getItem(LOCALE_STORAGE_KEY);
      if (saved === 'fr' || saved === 'ar' || saved === 'en') return saved;
    } catch {
      // ignore storage errors
    }
    return 'fr';
  });

  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    try {
      const saved = localStorage.getItem(THEME_STORAGE_KEY);
      if (saved === 'light' || saved === 'dark') return saved;
    } catch {
      // ignore storage errors
    }
    return 'light';
  });

  const [categories, setCategories] = useState<Category[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [shippingRates, setShippingRates] = useState<ShippingRate[]>([]);
  const [loadingStore, setLoadingStore] = useState(true);
  const [storeError, setStoreError] = useState<string | null>(null);

  const [cart, setCart] = useState<CartItem[]>(loadInitialCart);
  const [isCartOpen, setCartOpen] = useState(false);
  const [lastOrder, setLastOrderState] = useState<Order | null>(loadInitialOrder);

  const setLastOrder = useCallback((order: Order | null) => {
    setLastOrderState(order);
    try {
      if (order) {
        localStorage.setItem(LAST_ORDER_STORAGE_KEY, JSON.stringify(order));
      } else {
        localStorage.removeItem(LAST_ORDER_STORAGE_KEY);
      }
    } catch {
      // ignore storage errors
    }
  }, []);

  // Security: admin session bearer token lives ONLY in JS memory (never localStorage)
  const [adminToken, setAdminToken] = useState<string | null>(null);
  const [adminEmail, setAdminEmail] = useState<string | null>(null);

  const dir = locale === 'ar' ? 'rtl' : 'ltr';
  const t = TRANSLATIONS[locale];

  useEffect(() => {
    document.documentElement.lang = locale;
    document.documentElement.dir = dir;
    try {
      localStorage.setItem(LOCALE_STORAGE_KEY, locale);
    } catch {
      // ignore
    }
  }, [locale, dir]);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    try {
      localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // ignore
    }
  }, [theme]);

  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // ignore
    }
  }, [cart]);

  const refreshStore = useCallback(async () => {
    setLoadingStore(true);
    setStoreError(null);
    try {
      const [catRes, prodRes, shipRes] = await Promise.all([
        api.getCategories(),
        api.getProducts(),
        api.getShippingRates(),
      ]);
      setCategories(catRes.data);
      setProducts(prodRes.data);
      setShippingRates(shipRes.data);
      setCart((previous) => {
        const next: CartItem[] = [];
        for (const item of previous) {
          const product = prodRes.data.find((candidate) => candidate.id === item.productId);
          if (!product || !product.is_active || product.stock <= 0) continue;
          const primaryImg = product.images.find((image) => image.is_primary) ?? product.images[0];
          next.push({
            ...item,
            name: product.name,
            slug: product.slug,
            image: primaryImg?.image_path ?? '',
            focalPoint: primaryImg?.focal_point,
            unitPrice: product.price,
            quantity: Math.min(item.quantity, product.stock),
            maxStock: product.stock,
          });
        }
        return next;
      });
    } catch (err) {
      setStoreError(err instanceof Error ? err.message : 'Unable to load storefront catalog.');
    } finally {
      setLoadingStore(false);
    }
  }, []);

  useEffect(() => {
    void refreshStore();
  }, [refreshStore]);

  const setLocale = useCallback((l: Locale) => setLocaleState(l), []);
  const toggleTheme = useCallback(() => setTheme((prev) => (prev === 'light' ? 'dark' : 'light')), []);

  const addToCart = useCallback(
    (product: Product, variant: string, quantity = 1, openDrawer = true) => {
      if (product.stock <= 0) return;
      const key = `${product.id}::${variant}`;
      const primaryImg = product.images.find((i) => i.is_primary) ?? product.images[0];
      setCart((prev) => {
        const existing = prev.find((item) => item.key === key);
        if (existing) {
          const nextQty = Math.min(product.stock, existing.quantity + quantity);
          return prev.map((item) =>
            item.key === key
              ? { ...item, quantity: nextQty, maxStock: product.stock, unitPrice: product.price }
              : item,
          );
        }
        return [
          ...prev,
          {
            key,
            productId: product.id,
            name: product.name,
            slug: product.slug,
            image: primaryImg?.image_path ?? '',
            focalPoint: primaryImg?.focal_point,
            variant,
            unitPrice: product.price,
            quantity: Math.min(product.stock, Math.max(1, quantity)),
            maxStock: product.stock,
          },
        ];
      });
      if (openDrawer) setCartOpen(true);
    },
    [],
  );

  const updateCartQty = useCallback((key: string, quantity: number) => {
    setCart((prev) => {
      if (quantity <= 0) return prev.filter((i) => i.key !== key);
      return prev.map((i) =>
        i.key === key ? { ...i, quantity: Math.min(i.maxStock || 20, quantity) } : i,
      );
    });
  }, []);

  const removeFromCart = useCallback((key: string) => {
    setCart((prev) => prev.filter((i) => i.key !== key));
  }, []);

  const clearCart = useCallback(() => setCart([]), []);

  const setAdminSession = useCallback((token: string | null, email: string | null) => {
    setAdminToken(token);
    setAdminEmail(email);
  }, []);

  const cartCount = useMemo(() => cart.reduce((sum, i) => sum + i.quantity, 0), [cart]);
  const cartSubtotal = useMemo(
    () => cart.reduce((sum, i) => sum + i.unitPrice * i.quantity, 0),
    [cart],
  );

  const value = useMemo<StoreContextValue>(
    () => ({
      locale,
      setLocale,
      dir,
      t,
      theme,
      toggleTheme,
      categories,
      products,
      shippingRates,
      loadingStore,
      storeError,
      refreshStore,
      cart,
      cartCount,
      cartSubtotal,
      isCartOpen,
      setCartOpen,
      addToCart,
      updateCartQty,
      removeFromCart,
      clearCart,
      lastOrder,
      setLastOrder,
      adminToken,
      adminEmail,
      setAdminSession,
    }),
    [
      locale,
      setLocale,
      dir,
      t,
      theme,
      toggleTheme,
      categories,
      products,
      shippingRates,
      loadingStore,
      storeError,
      refreshStore,
      cart,
      cartCount,
      cartSubtotal,
      isCartOpen,
      addToCart,
      updateCartQty,
      removeFromCart,
      clearCart,
      lastOrder,
      adminToken,
      adminEmail,
      setAdminSession,
      setLastOrder,
    ],
  );

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
}
