import type { DeliveryType, Order, ShippingRate, Locale } from './types';

export const LOW_STOCK_THRESHOLD = 5;

export function formatDZD(amount: number, locale: Locale = 'fr'): string {
  const safe = Number.isFinite(amount) ? Math.round(amount) : 0;
  const formatted = new Intl.NumberFormat('fr-DZ', {
    maximumFractionDigits: 0,
  }).format(safe);
  return locale === 'ar' ? `${formatted} دج` : `${formatted} DZD`;
}

export function calculateSubtotal(
  items: ReadonlyArray<{ unitPrice: number; quantity: number }>,
): number {
  return items.reduce((sum, item) => {
    const price = Number.isFinite(item.unitPrice) && item.unitPrice > 0 ? item.unitPrice : 0;
    const qty = Number.isInteger(item.quantity) && item.quantity > 0 ? item.quantity : 0;
    return sum + price * qty;
  }, 0);
}

export function calculateShippingCost(
  rate: Pick<ShippingRate, 'home_price' | 'desk_price'> | undefined,
  deliveryType: DeliveryType,
): number {
  if (!rate) return 0;
  const fee = deliveryType === 'home' ? rate.home_price : rate.desk_price;
  return Number.isFinite(fee) && fee >= 0 ? Math.round(fee) : 0;
}

export function calculateOrderTotals(
  items: ReadonlyArray<{ unitPrice: number; quantity: number }>,
  rate: Pick<ShippingRate, 'home_price' | 'desk_price'> | undefined,
  deliveryType: DeliveryType,
): { subtotal: number; shippingCost: number; totalAmount: number } {
  const subtotal = calculateSubtotal(items);
  const shippingCost = subtotal > 0 ? calculateShippingCost(rate, deliveryType) : 0;
  return {
    subtotal,
    shippingCost,
    totalAmount: subtotal + shippingCost,
  };
}

export function isValidAlgerianPhone(raw: string): boolean {
  const normalized = raw.replace(/[\s\-().]/g, '');
  return /^(0[567]\d{8}|\+213[567]\d{8}|00213[567]\d{8})$/.test(normalized);
}

export function normalizePhone(raw: string): string {
  const digits = raw.replace(/[\s\-().]/g, '');
  if (digits.startsWith('+213')) return `0${digits.slice(4)}`;
  if (digits.startsWith('00213')) return `0${digits.slice(5)}`;
  return digits;
}

export function sanitizeSlug(input: string): string {
  return input
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export function isSafeImageUrl(url: string): boolean {
  if (!url || typeof url !== 'string') return false;
  const trimmed = url.trim();
  if (trimmed.startsWith('/') && !trimmed.startsWith('//')) return true;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function escapeCsvCell(value: string | number | null | undefined): string {
  const str = String(value ?? '');
  const formulaNeutralized = /^[=+\-@\t\r]/.test(str) ? `'${str}` : str;
  return `"${formulaNeutralized.replace(/"/g, '""')}"`;
}

export function ordersToCsv(orders: ReadonlyArray<Order>): string {
  const headers = [
    'Reference',
    'Date',
    'Status',
    'Customer Name',
    'Phone',
    'Wilaya Code',
    'Wilaya',
    'Commune',
    'Delivery Type',
    'Address',
    'Items',
    'Subtotal (DZD)',
    'Shipping (DZD)',
    'Total (DZD)',
    'Notes',
  ];
  const rows = orders.map((order) => {
    const itemsSummary = order.items
      .map((i) => `${i.quantity}x ${i.product_name}${i.variant ? ` (${i.variant})` : ''}`)
      .join(' | ');
    return [
      order.reference,
      order.created_at,
      order.status,
      order.customer_name,
      order.phone,
      order.wilaya_code,
      order.wilaya,
      order.commune,
      order.delivery_type === 'home' ? 'Home Delivery' : 'Stop-Desk',
      order.address,
      itemsSummary,
      order.subtotal,
      order.shipping_cost,
      order.total_amount,
      order.notes,
    ]
      .map(escapeCsvCell)
      .join(',');
  });
  return [headers.map(escapeCsvCell).join(','), ...rows].join('\r\n');
}

export function computeAdminKPIs(
  orders: ReadonlyArray<Order>,
  products: ReadonlyArray<{ stock: number; is_active: boolean }>,
) {
  const totalRevenue = orders
    .filter((o) => o.status !== 'Cancelled')
    .reduce((sum, o) => sum + o.total_amount, 0);
  const newOrders = orders.filter((o) => o.status === 'Pending').length;
  const confirmedOrders = orders.filter(
    (o) => o.status === 'Confirmed' || o.status === 'Shipped',
  ).length;
  const lowStockAlerts = products.filter(
    (p) => p.is_active && p.stock <= LOW_STOCK_THRESHOLD,
  ).length;
  return {
    totalRevenue,
    newOrders,
    confirmedOrders,
    lowStockAlerts,
    totalOrders: orders.length,
  };
}
