import { useCallback, useEffect, useState } from 'react';
import { LogOut } from 'lucide-react';
import { formatDZD } from '../../shared/pricing';
import type { AdminKPIs, Order, Product } from '../../shared/types';
import { api } from '../lib/api';
import { useStore } from '../context/StoreContext';
import { AdminAuthCard } from '../components/admin/AdminAuthCard';
import { AdminOrdersTab } from '../components/admin/AdminOrdersTab';
import { AdminProductsTab } from '../components/admin/AdminProductsTab';
import { AdminShippingTab } from '../components/admin/AdminShippingTab';

type AdminTab = 'orders' | 'products' | 'shipping';

export function AdminPage() {
  const {
    locale,
    t,
    categories,
    shippingRates,
    refreshStore,
    adminToken,
    adminEmail,
    setAdminSession,
  } = useStore();

  const [checkingAuth, setCheckingAuth] = useState(!adminToken);
  const [needsSetup, setNeedsSetup] = useState(false);

  const [activeTab, setActiveTab] = useState<AdminTab>('orders');
  const [statusFilter, setStatusFilter] = useState('All');

  const [kpis, setKpis] = useState<AdminKPIs | null>(null);
  const [orders, setOrders] = useState<Order[]>([]);
  const [adminProducts, setAdminProducts] = useState<Product[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (adminToken) {
      setCheckingAuth(false);
      return;
    }
    let active = true;
    api
      .getAdminAuthStatus()
      .then((res) => {
        if (!active) return;
        setNeedsSetup(res.needsSetup);
      })
      .catch(() => {
        if (active) setNeedsSetup(false);
      })
      .finally(() => {
        if (active) setCheckingAuth(false);
      });
    return () => {
      active = false;
    };
  }, [adminToken]);

  const loadAdminData = useCallback(
    async (token: string, filter: string) => {
      setError(null);
      try {
        const [kpiRes, ordRes, prodRes] = await Promise.all([
          api.getDashboard(token),
          api.getAdminOrders(token, filter),
          api.getAdminProducts(token),
        ]);
        setKpis(kpiRes.data);
        setOrders(ordRes.data);
        setAdminProducts(prodRes.data);
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Unable to load admin data.';
        setError(msg);
        if (msg.toLowerCase().includes('expired') || msg.toLowerCase().includes('authentication')) {
          setAdminSession(null, null);
        }
      }
    },
    [setAdminSession],
  );

  useEffect(() => {
    if (adminToken) {
      void loadAdminData(adminToken, statusFilter);
    }
  }, [adminToken, statusFilter, loadAdminData]);

  if (checkingAuth) {
    return (
      <main className="mx-auto max-w-[1280px] px-4 py-24 text-center text-sm text-[#6E6053]">
        Loading…
      </main>
    );
  }

  if (!adminToken) {
    return (
      <AdminAuthCard
        needsSetup={needsSetup}
        onAuthenticated={(token, email) => {
          setAdminSession(token, email);
          setNeedsSetup(false);
        }}
      />
    );
  }

  return (
    <main className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-10 py-10 lg:py-14">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-[#E5D8C3] dark:border-[#2F282A]">
        <div>
          <h1
            className="text-3xl font-semibold text-[#121011] dark:text-[#FAF7F2]"
            style={{
              fontFamily:
                locale === 'ar' ? '"Cairo", sans-serif' : '"Playfair Display", Georgia, serif',
            }}
          >
            {t.adminTitle}
          </h1>
          <p className="mt-1 text-xs text-[#6E6053] dark:text-[#B5A592]">{adminEmail}</p>
        </div>

        <button
          type="button"
          onClick={() => setAdminSession(null, null)}
          className="inline-flex items-center gap-2 border border-[#E5D8C3] dark:border-[#2F282A] px-4 py-2 text-xs font-medium hover:border-[#5B1A26] hover:text-[#5B1A26] dark:hover:text-[#E898A6] transition-colors w-fit cursor-pointer"
        >
          <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{t.adminLogout}</span>
        </button>
      </div>

      {error && (
        <div
          role="alert"
          className="mt-6 border border-[#5B1A26] bg-[#5B1A26]/5 px-4 py-3 text-xs text-[#5B1A26] dark:text-[#F4B6C2]"
        >
          {error}
        </div>
      )}

      {/* KPI Strip */}
      <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
        <div className="bg-white dark:bg-[#1C1819] border border-[#E5D8C3] dark:border-[#2F282A] p-4 sm:p-5">
          <p className="text-xs text-[#6E6053] dark:text-[#B5A592]">{t.kpiRevenue}</p>
          <p className="mt-2 text-lg sm:text-2xl font-semibold tabular-nums text-[#121011] dark:text-[#C8A252]">
            {kpis ? formatDZD(kpis.totalRevenue, locale) : '—'}
          </p>
        </div>
        <div className="bg-white dark:bg-[#1C1819] border border-[#E5D8C3] dark:border-[#2F282A] p-4 sm:p-5">
          <p className="text-xs text-[#6E6053] dark:text-[#B5A592]">{t.kpiNewOrders}</p>
          <p className="mt-2 text-lg sm:text-2xl font-semibold tabular-nums text-[#121011] dark:text-[#FAF7F2]">
            {kpis ? kpis.newOrders : '—'}
          </p>
        </div>
        <div className="bg-white dark:bg-[#1C1819] border border-[#E5D8C3] dark:border-[#2F282A] p-4 sm:p-5">
          <p className="text-xs text-[#6E6053] dark:text-[#B5A592]">{t.kpiConfirmed}</p>
          <p className="mt-2 text-lg sm:text-2xl font-semibold tabular-nums text-[#121011] dark:text-[#FAF7F2]">
            {kpis ? kpis.confirmedOrders : '—'}
          </p>
        </div>
        <div className="bg-white dark:bg-[#1C1819] border border-[#E5D8C3] dark:border-[#2F282A] p-4 sm:p-5">
          <p className="text-xs text-[#6E6053] dark:text-[#B5A592]">{t.kpiLowStock}</p>
          <p
            className={`mt-2 text-lg sm:text-2xl font-semibold tabular-nums ${
              kpis && kpis.lowStockAlerts > 0
                ? 'text-[#5B1A26] dark:text-[#E898A6]'
                : 'text-[#121011] dark:text-[#FAF7F2]'
            }`}
          >
            {kpis ? kpis.lowStockAlerts : '—'}
          </p>
        </div>
      </div>

      {/* Tabs */}
      <div className="mt-10 flex items-center gap-6 border-b border-[#E5D8C3] dark:border-[#2F282A] overflow-x-auto">
        {(['orders', 'products', 'shipping'] as AdminTab[]).map((tab) => {
          const label =
            tab === 'orders'
              ? t.adminTabOrders
              : tab === 'products'
                ? t.adminTabProducts
                : t.adminTabShipping;
          const active = activeTab === tab;
          return (
            <button
              key={tab}
              type="button"
              onClick={() => setActiveTab(tab)}
              className={`pb-3 text-sm font-semibold border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                active
                  ? 'border-[#C8A252] text-[#121011] dark:text-[#FAF7F2]'
                  : 'border-transparent text-[#6E6053] dark:text-[#B5A592] hover:text-[#121011] dark:hover:text-[#FAF7F2]'
              }`}
            >
              {label}
            </button>
          );
        })}
      </div>

      <div className="mt-8">
        {activeTab === 'orders' && (
          <AdminOrdersTab
            token={adminToken}
            orders={orders}
            statusFilter={statusFilter}
            onFilterChange={setStatusFilter}
            onOrdersUpdated={async () => {
              await loadAdminData(adminToken, statusFilter);
            }}
          />
        )}
        {activeTab === 'products' && (
          <AdminProductsTab
            token={adminToken}
            products={adminProducts}
            categories={categories}
            onProductsUpdated={async () => {
              await Promise.all([loadAdminData(adminToken, statusFilter), refreshStore()]);
            }}
          />
        )}
        {activeTab === 'shipping' && (
          <AdminShippingTab
            token={adminToken}
            rates={shippingRates}
            onRatesUpdated={refreshStore}
          />
        )}
      </div>
    </main>
  );
}
