import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateOrderTotals,
  calculateShippingCost,
  computeAdminKPIs,
  escapeCsvCell,
  isSafeImageUrl,
  isValidAlgerianPhone,
  normalizePhone,
  ordersToCsv,
  sanitizeSlug,
} from './pricing';
import type { Order } from './types';

test('calculateOrderTotals computes subtotal, home/desk shipping, and total', () => {
  const rate = { home_price: 400, desk_price: 250 };
  const items = [
    { unitPrice: 3200, quantity: 2 },
    { unitPrice: 1800, quantity: 1 },
  ];
  assert.deepEqual(calculateOrderTotals(items, rate, 'home'), {
    subtotal: 8200,
    shippingCost: 400,
    totalAmount: 8600,
  });
  assert.deepEqual(calculateOrderTotals(items, rate, 'desk'), {
    subtotal: 8200,
    shippingCost: 250,
    totalAmount: 8450,
  });
});

test('calculateOrderTotals charges zero shipping when cart is empty', () => {
  const rate = { home_price: 700, desk_price: 450 };
  assert.deepEqual(calculateOrderTotals([], rate, 'home'), {
    subtotal: 0,
    shippingCost: 0,
    totalAmount: 0,
  });
});

test('calculateShippingCost handles missing rate safely', () => {
  assert.equal(calculateShippingCost(undefined, 'home'), 0);
});

test('Algerian phone validation and normalization handle 05/06/07 and +213 formats', () => {
  assert.equal(isValidAlgerianPhone('0551 23 45 67'), true);
  assert.equal(isValidAlgerianPhone('0661234567'), true);
  assert.equal(isValidAlgerianPhone('+213 770 11 22 33'), true);
  assert.equal(isValidAlgerianPhone('00213550123456'), true);
  assert.equal(isValidAlgerianPhone('021 12 34 56'), false);
  assert.equal(isValidAlgerianPhone('12345'), false);
  assert.equal(normalizePhone('+213 770 11 22 33'), '0770112233');
  assert.equal(normalizePhone('00213550123456'), '0550123456');
});

test('escapeCsvCell neutralizes spreadsheet formula injection', () => {
  assert.equal(escapeCsvCell('=CMD("calc")'), '"\'=CMD(""calc"")"');
  assert.equal(escapeCsvCell('+213551234567'), '"\'+213551234567"');
  assert.equal(escapeCsvCell('Normal Name'), '"Normal Name"');
});

test('ordersToCsv exports formatted rows with safe cells', () => {
  const sample: Order[] = [
    {
      id: 1,
      reference: 'DOR-20261224-1001',
      customer_name: 'Amina Benali',
      phone: '0551234567',
      wilaya_code: '16',
      wilaya: 'Alger',
      commune: 'Hydra',
      address: 'Rue des Oliviers',
      delivery_type: 'home',
      notes: '=SUM(A1)',
      subtotal: 4200,
      shipping_cost: 400,
      total_amount: 4600,
      status: 'Pending',
      created_at: '2026-12-24T10:00:00.000Z',
      items: [
        {
          id: 1,
          order_id: 1,
          product_id: 1,
          product_name: 'Collier Solaire',
          variant: 'Or Champagne / 45cm',
          quantity: 1,
          unit_price: 4200,
        },
      ],
    },
  ];
  const csv = ordersToCsv(sample);
  assert.match(csv, /"DOR-20261224-1001"/);
  assert.match(csv, /"'=SUM\(A1\)"/);
  assert.match(csv, /"Home Delivery"/);
});

test('isSafeImageUrl blocks javascript: and data: protocols', () => {
  assert.equal(isSafeImageUrl('/src/assets/images/test.jpg'), true);
  assert.equal(isSafeImageUrl('https://cdn.example.com/photo.jpg'), true);
  assert.equal(isSafeImageUrl('//evil.example/img.jpg'), false);
  assert.equal(isSafeImageUrl('javascript:alert(1)'), false);
  assert.equal(isSafeImageUrl('data:image/svg+xml,<svg/>'), false);
});

test('sanitizeSlug removes accents and special characters', () => {
  assert.equal(sanitizeSlug('Coffret Velours — DORÉA!'), 'coffret-velours-dorea');
});

test('computeAdminKPIs excludes cancelled orders from revenue and flags low stock', () => {
  const kpis = computeAdminKPIs(
    [
      { total_amount: 5000, status: 'Pending' } as Order,
      { total_amount: 8000, status: 'Confirmed' } as Order,
      { total_amount: 9000, status: 'Cancelled' } as Order,
    ],
    [
      { stock: 2, is_active: true },
      { stock: 0, is_active: false },
      { stock: 12, is_active: true },
    ],
  );
  assert.deepEqual(kpis, {
    totalRevenue: 13000,
    newOrders: 1,
    confirmedOrders: 1,
    lowStockAlerts: 1,
    totalOrders: 3,
  });
});
