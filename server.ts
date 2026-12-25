import 'dotenv/config';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import express, { type NextFunction, type Request, type Response } from 'express';
import { createServer as createViteServer } from 'vite';
import {
  calculateOrderTotals,
  computeAdminKPIs,
  isSafeImageUrl,
  isValidAlgerianPhone,
  normalizePhone,
  ordersToCsv,
  sanitizeSlug,
} from './shared/pricing';
import { ORDER_STATUSES, type DeliveryType, type OrderStatus, type Product } from './shared/types';
import {
  hashPassword,
  requireAdminAuth,
  signAdminToken,
  verifyEnvAdmin,
  verifyPassword,
  type AuthenticatedRequest,
} from './server/auth';
import { loadStore, saveStore } from './server/store';
import { createRateLimiter, noStoreCache, securityHeaders } from './server/security';

const app = express();
const PORT = Number(process.env.PORT || 3000);
const UPLOADS_DIR = path.resolve(process.cwd(), 'server', 'uploads');
const DIST_DIR = path.resolve(process.cwd(), 'dist');

app.disable('x-powered-by');
app.use(securityHeaders);
app.use(express.json({ limit: '5mb' }));
app.use((err: unknown, _req: Request, res: Response, next: NextFunction) => {
  if (err instanceof SyntaxError && 'body' in err) {
    res.status(400).json({ error: 'Invalid JSON payload.' });
    return;
  }
  next(err);
});
app.use('/api/admin', noStoreCache);

const authRateLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  max: 10,
  message: 'Too many authentication attempts. Please wait 15 minutes and try again.',
});

const orderRateLimiter = createRateLimiter({
  windowMs: 5 * 60 * 1000,
  max: 10,
  message: 'Too many orders submitted. Please wait a few minutes before trying again.',
});

fs.mkdirSync(UPLOADS_DIR, { recursive: true });
app.use('/uploads', express.static(UPLOADS_DIR, { maxAge: '7d', dotfiles: 'deny' }));

// Health check
app.get('/api/health', (_req: Request, res: Response) => {
  res.json({ status: 'ok' });
});

// ---------------- PUBLIC STOREFRONT ROUTES ----------------

app.get('/api/categories', (_req: Request, res: Response) => {
  const store = loadStore();
  res.json({ data: store.categories });
});

app.get('/api/products', (req: Request, res: Response) => {
  const store = loadStore();
  const categorySlug = typeof req.query.category === 'string' ? req.query.category.trim() : '';
  const search = typeof req.query.q === 'string' ? req.query.q.trim().toLowerCase() : '';
  const minPrice = req.query.minPrice !== undefined ? Number(req.query.minPrice) : undefined;
  const maxPrice = req.query.maxPrice !== undefined ? Number(req.query.maxPrice) : undefined;
  const featured = req.query.featured === 'true';

  let list = store.products.filter((p) => p.is_active);

  if (categorySlug && categorySlug !== 'all') {
    const category = store.categories.find((c) => c.slug === categorySlug);
    if (!category) {
      res.json({ data: [] });
      return;
    }
    list = list.filter((p) => p.category_id === category.id);
  }
  if (featured) {
    list = list.filter((p) => p.is_featured);
  }
  if (search) {
    list = list.filter(
      (p) =>
        p.name.toLowerCase().includes(search) ||
        (p.name_ar && p.name_ar.includes(search)) ||
        p.description.toLowerCase().includes(search),
    );
  }
  if (minPrice !== undefined && Number.isFinite(minPrice)) {
    list = list.filter((p) => p.price >= minPrice);
  }
  if (maxPrice !== undefined && Number.isFinite(maxPrice)) {
    list = list.filter((p) => p.price <= maxPrice);
  }

  res.json({ data: list });
});

app.get('/api/products/:slug', (req: Request, res: Response) => {
  const store = loadStore();
  const slug = String(req.params.slug || '').trim();
  const product = store.products.find((p) => p.slug === slug && p.is_active);
  if (!product) {
    res.status(404).json({ error: 'Product not found.' });
    return;
  }
  const related = store.products
    .filter((p) => p.is_active && p.category_id === product.category_id && p.id !== product.id)
    .slice(0, 3);
  res.json({ data: product, related });
});

app.get('/api/shipping-rates', (_req: Request, res: Response) => {
  const store = loadStore();
  res.json({ data: store.shippingRates });
});

app.post('/api/orders', orderRateLimiter, (req: Request, res: Response) => {
  const body = req.body as Record<string, unknown>;
  const customerName = typeof body.customer_name === 'string' ? body.customer_name.trim() : '';
  const rawPhone = typeof body.phone === 'string' ? body.phone.trim() : '';
  const wilayaCode = typeof body.wilaya_code === 'string' ? body.wilaya_code.trim().padStart(2, '0') : '';
  const commune = typeof body.commune === 'string' ? body.commune.trim() : '';
  const address = typeof body.address === 'string' ? body.address.trim() : '';
  const notes = typeof body.notes === 'string' ? body.notes.trim().slice(0, 400) : '';
  const deliveryType: DeliveryType | null =
    body.delivery_type === 'home' || body.delivery_type === 'desk' ? body.delivery_type : null;
  const rawItems = Array.isArray(body.items) ? body.items : [];

  if (customerName.length < 2 || customerName.length > 100) {
    res.status(422).json({ error: 'Please provide a valid full name.' });
    return;
  }
  if (!isValidAlgerianPhone(rawPhone)) {
    res.status(422).json({ error: 'Please provide a valid Algerian phone number (05/06/07).' });
    return;
  }
  if (!deliveryType) {
    res.status(422).json({ error: 'Please choose Home delivery or Stop-Desk pickup.' });
    return;
  }
  if (commune.length < 2 || commune.length > 80) {
    res.status(422).json({ error: 'Please enter your commune.' });
    return;
  }
  if (deliveryType === 'home' && (address.length < 4 || address.length > 200)) {
    res.status(422).json({ error: 'Please provide your delivery address.' });
    return;
  }
  if (rawItems.length === 0 || rawItems.length > 25) {
    res.status(422).json({ error: 'Your cart must contain at least one item.' });
    return;
  }

  const store = loadStore();
  const rate = store.shippingRates.find((r) => r.wilaya_code === wilayaCode);
  if (!rate) {
    res.status(422).json({ error: 'Please select a valid wilaya (01-58).' });
    return;
  }

  const validatedItems: Array<{
    product: Product;
    variant: string;
    quantity: number;
  }> = [];

  // Aggregate requested quantities per product to prevent overselling across variants
  const qtyByProduct = new Map<number, number>();
  for (const raw of rawItems) {
    if (!raw || typeof raw !== 'object') {
      res.status(422).json({ error: 'Invalid order item.' });
      return;
    }
    const item = raw as Record<string, unknown>;
    const productId = Number(item.product_id);
    const quantity = Number(item.quantity);
    const variant = typeof item.variant === 'string' ? item.variant.trim().slice(0, 120) : '';

    if (!Number.isInteger(productId) || !Number.isInteger(quantity) || quantity < 1 || quantity > 20) {
      res.status(422).json({ error: 'Invalid product or quantity in cart.' });
      return;
    }
    const product = store.products.find((p) => p.id === productId && p.is_active);
    if (!product) {
      res.status(422).json({ error: 'One of the selected items is no longer available.' });
      return;
    }
    const prevQty = qtyByProduct.get(productId) ?? 0;
    if (prevQty + quantity > product.stock) {
      res.status(409).json({ error: `Insufficient stock for ${product.name}.` });
      return;
    }
    qtyByProduct.set(productId, prevQty + quantity);
    validatedItems.push({ product, variant, quantity });
  }

  const totals = calculateOrderTotals(
    validatedItems.map((i) => ({ unitPrice: i.product.price, quantity: i.quantity })),
    rate,
    deliveryType,
  );

  // Decrement stock atomically
  for (const [productId, qty] of qtyByProduct.entries()) {
    const product = store.products.find((p) => p.id === productId);
    if (product) product.stock = Math.max(0, product.stock - qty);
  }

  const now = new Date();
  const datePart = now.toISOString().slice(0, 10).replace(/-/g, '');
  const randomSuffix = crypto.randomInt(1000, 9999);
  const orderId = store.counters.orderId++;
  const reference = `DOR-${datePart}-${randomSuffix}`;

  const orderItems = validatedItems.map((entry) => ({
    id: store.counters.orderItemId++,
    order_id: orderId,
    product_id: entry.product.id,
    product_name: entry.product.name,
    variant: entry.variant,
    quantity: entry.quantity,
    unit_price: entry.product.price,
  }));

  const newOrder = {
    id: orderId,
    reference,
    customer_name: customerName,
    phone: normalizePhone(rawPhone),
    wilaya_code: rate.wilaya_code,
    wilaya: rate.wilaya_name,
    commune,
    address: address || 'Stop-Desk Pickup',
    delivery_type: deliveryType,
    notes,
    subtotal: totals.subtotal,
    shipping_cost: totals.shippingCost,
    total_amount: totals.totalAmount,
    status: 'Pending' as OrderStatus,
    created_at: now.toISOString(),
    items: orderItems,
  };

  store.orders.unshift(newOrder);
  saveStore(store);

  res.status(201).json({ data: newOrder });
});

// ---------------- ADMIN AUTH ROUTES ----------------

app.get('/api/admin/auth/status', (_req: Request, res: Response) => {
  const store = loadStore();
  const envConfigured = Boolean(process.env.ADMIN_PASSWORD?.trim());
  const needsSetup = !envConfigured && !store.admin;
  res.json({ needsSetup, envConfigured });
});

app.post('/api/admin/auth/setup', authRateLimiter, (req: Request, res: Response) => {
  const store = loadStore();
  if (process.env.ADMIN_PASSWORD?.trim()) {
    res.status(403).json({ error: 'Admin credentials are managed by environment secrets.' });
    return;
  }
  if (store.admin) {
    res.status(409).json({ error: 'Admin account has already been configured.' });
    return;
  }
  const body = req.body as Record<string, unknown>;
  const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
  const password = typeof body.password === 'string' ? body.password : '';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    res.status(422).json({ error: 'Please provide a valid email address.' });
    return;
  }
  if (password.length < 8 || password.length > 128) {
    res.status(422).json({ error: 'Password must be at least 8 characters long.' });
    return;
  }
  const { salt, hash } = hashPassword(password);
  store.admin = {
    email,
    passwordSalt: salt,
    passwordHash: hash,
    createdAt: new Date().toISOString(),
  };
  saveStore(store);
  const token = signAdminToken(email);
  res.status(201).json({ token, admin: { email } });
});

app.post('/api/admin/auth/login', authRateLimiter, (req: Request, res: Response) => {
  const body = req.body as Record<string, unknown>;
  const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
  const password = typeof body.password === 'string' ? body.password : '';
  if (!email || !password) {
    res.status(422).json({ error: 'Email and password are required.' });
    return;
  }

  const store = loadStore();
  if (process.env.ADMIN_PASSWORD?.trim()) {
    if (!verifyEnvAdmin(email, password)) {
      res.status(401).json({ error: 'Invalid email or password.' });
      return;
    }
    res.json({ token: signAdminToken(email), admin: { email } });
    return;
  }

  if (!store.admin) {
    res.status(400).json({ error: 'Admin account is not set up yet.' });
    return;
  }
  if (
    email !== store.admin.email ||
    !verifyPassword(password, store.admin.passwordSalt, store.admin.passwordHash)
  ) {
    res.status(401).json({ error: 'Invalid email or password.' });
    return;
  }

  res.json({ token: signAdminToken(store.admin.email), admin: { email: store.admin.email } });
});

app.get('/api/admin/me', requireAdminAuth, (req: AuthenticatedRequest, res: Response) => {
  res.json({ admin: { email: req.adminEmail } });
});

// ---------------- PROTECTED ADMIN ROUTES ----------------

app.get('/api/admin/dashboard', requireAdminAuth, (_req: AuthenticatedRequest, res: Response) => {
  const store = loadStore();
  const kpis = computeAdminKPIs(store.orders, store.products);
  res.json({ data: kpis });
});

app.get('/api/admin/products', requireAdminAuth, (_req: AuthenticatedRequest, res: Response) => {
  const store = loadStore();
  res.json({ data: store.products });
});

app.post('/api/admin/upload', requireAdminAuth, (req: AuthenticatedRequest, res: Response) => {
  const body = req.body as Record<string, unknown>;
  const dataUrl = typeof body.dataUrl === 'string' ? body.dataUrl : '';
  const match = /^data:(image\/(png|jpeg|webp));base64,([A-Za-z0-9+/=]+)$/.exec(dataUrl);
  if (!match) {
    res.status(422).json({ error: 'Only PNG, JPEG, or WebP images are supported.' });
    return;
  }
  const mime = match[1];
  const base64 = match[3];
  const buffer = Buffer.from(base64, 'base64');
  if (buffer.length === 0 || buffer.length > 3 * 1024 * 1024) {
    res.status(422).json({ error: 'Image size must be under 3 MB.' });
    return;
  }

  // Basic magic bytes validation
  const isPng = buffer[0] === 0x89 && buffer[1] === 0x50 && buffer[2] === 0x4e && buffer[3] === 0x47;
  const isJpeg = buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
  const isWebp =
    buffer.subarray(0, 4).toString('ascii') === 'RIFF' &&
    buffer.subarray(8, 12).toString('ascii') === 'WEBP';
  if ((mime === 'image/png' && !isPng) || (mime === 'image/jpeg' && !isJpeg) || (mime === 'image/webp' && !isWebp)) {
    res.status(422).json({ error: 'File contents do not match declared image type.' });
    return;
  }

  const ext = mime === 'image/png' ? 'png' : mime === 'image/webp' ? 'webp' : 'jpg';
  const filename = `${crypto.randomUUID()}.${ext}`;
  const targetPath = path.resolve(UPLOADS_DIR, filename);
  if (!targetPath.startsWith(UPLOADS_DIR + path.sep)) {
    res.status(400).json({ error: 'Invalid upload destination.' });
    return;
  }

  fs.writeFileSync(targetPath, buffer);
  res.status(201).json({ path: `/uploads/${filename}` });
});

function parseStringArray(val: unknown): string[] {
  if (!Array.isArray(val)) return [];
  return val
    .map((v) => (typeof v === 'string' ? v.trim().slice(0, 48) : ''))
    .filter(Boolean)
    .slice(0, 12);
}

app.post('/api/admin/products', requireAdminAuth, (req: AuthenticatedRequest, res: Response) => {
  const store = loadStore();
  const body = req.body as Record<string, unknown>;
  const name = typeof body.name === 'string' ? body.name.trim() : '';
  const nameAr = typeof body.name_ar === 'string' ? body.name_ar.trim().slice(0, 140) : '';
  const description = typeof body.description === 'string' ? body.description.trim().slice(0, 1500) : '';
  const descriptionAr = typeof body.description_ar === 'string' ? body.description_ar.trim().slice(0, 1500) : '';
  const categoryId = Number(body.category_id);
  const price = Number(body.price);
  const stock = Number(body.stock);
  const isActive = body.is_active !== false;
  const isFeatured = body.is_featured === true;

  if (name.length < 2 || name.length > 140) {
    res.status(422).json({ error: 'Product name must be between 2 and 140 characters.' });
    return;
  }
  if (!store.categories.some((c) => c.id === categoryId)) {
    res.status(422).json({ error: 'Please select a valid category.' });
    return;
  }
  if (!Number.isFinite(price) || price < 0 || price > 5000000) {
    res.status(422).json({ error: 'Price must be a valid amount in DZD.' });
    return;
  }
  if (!Number.isInteger(stock) || stock < 0 || stock > 100000) {
    res.status(422).json({ error: 'Stock must be a non-negative integer.' });
    return;
  }

  const rawImages = Array.isArray(body.images) ? body.images : [];
  const productId = store.counters.productId++;
  const safeImages = rawImages
    .map((img, idx) => {
      const imagePath = typeof img === 'string' ? img.trim() : (img as Record<string, unknown>)?.image_path;
      if (typeof imagePath !== 'string' || !isSafeImageUrl(imagePath)) return null;
      return {
        id: store.counters.imageId++,
        product_id: productId,
        image_path: imagePath,
        is_primary: idx === 0,
      };
    })
    .filter((i): i is NonNullable<typeof i> => i !== null);

  if (safeImages.length === 0) {
    const cat = store.categories.find((c) => c.id === categoryId);
    safeImages.push({
      id: store.counters.imageId++,
      product_id: productId,
      image_path: cat?.image ?? '/src/assets/images/cat_necklaces_1798134978701.jpg',
      is_primary: true,
    });
  }

  let baseSlug = sanitizeSlug(name) || `piece-${productId}`;
  if (store.products.some((p) => p.slug === baseSlug)) {
    baseSlug = `${baseSlug}-${productId}`;
  }

  const rawVariants = (body.variants_json && typeof body.variants_json === 'object'
    ? body.variants_json
    : {}) as Record<string, unknown>;

  const newProduct: Product = {
    id: productId,
    category_id: categoryId,
    name,
    name_ar: nameAr || undefined,
    slug: baseSlug,
    description,
    description_ar: descriptionAr || undefined,
    price: Math.round(price),
    stock,
    variants_json: {
      colors: parseStringArray(rawVariants.colors),
      sizes: parseStringArray(rawVariants.sizes),
      materials: parseStringArray(rawVariants.materials),
    },
    is_active: isActive,
    is_featured: isFeatured,
    images: safeImages,
  };

  store.products.unshift(newProduct);
  saveStore(store);
  res.status(201).json({ data: newProduct });
});

app.put('/api/admin/products/:id', requireAdminAuth, (req: AuthenticatedRequest, res: Response) => {
  const store = loadStore();
  const id = Number(req.params.id);
  const product = store.products.find((p) => p.id === id);
  if (!product) {
    res.status(404).json({ error: 'Product not found.' });
    return;
  }

  const body = req.body as Record<string, unknown>;
  if (typeof body.name === 'string' && body.name.trim().length >= 2) {
    product.name = body.name.trim().slice(0, 140);
  }
  if (typeof body.name_ar === 'string') {
    product.name_ar = body.name_ar.trim().slice(0, 140) || undefined;
  }
  if (typeof body.description === 'string') {
    product.description = body.description.trim().slice(0, 1500);
  }
  if (typeof body.description_ar === 'string') {
    product.description_ar = body.description_ar.trim().slice(0, 1500) || undefined;
  }
  if (body.category_id !== undefined) {
    const categoryId = Number(body.category_id);
    if (!store.categories.some((c) => c.id === categoryId)) {
      res.status(422).json({ error: 'Invalid category.' });
      return;
    }
    product.category_id = categoryId;
  }
  if (body.price !== undefined) {
    const price = Number(body.price);
    if (!Number.isFinite(price) || price < 0 || price > 5000000) {
      res.status(422).json({ error: 'Invalid price.' });
      return;
    }
    product.price = Math.round(price);
  }
  if (body.stock !== undefined) {
    const stock = Number(body.stock);
    if (!Number.isInteger(stock) || stock < 0 || stock > 100000) {
      res.status(422).json({ error: 'Invalid stock count.' });
      return;
    }
    product.stock = stock;
  }
  if (typeof body.is_active === 'boolean') {
    product.is_active = body.is_active;
  }
  if (typeof body.is_featured === 'boolean') {
    product.is_featured = body.is_featured;
  }
  if (body.variants_json && typeof body.variants_json === 'object') {
    const rv = body.variants_json as Record<string, unknown>;
    product.variants_json = {
      colors: parseStringArray(rv.colors),
      sizes: parseStringArray(rv.sizes),
      materials: parseStringArray(rv.materials),
    };
  }
  if (Array.isArray(body.images) && body.images.length > 0) {
    const safeImages = body.images
      .map((img, idx) => {
        const imagePath = typeof img === 'string' ? img.trim() : (img as Record<string, unknown>)?.image_path;
        if (typeof imagePath !== 'string' || !isSafeImageUrl(imagePath)) return null;
        return {
          id: store.counters.imageId++,
          product_id: product.id,
          image_path: imagePath,
          is_primary: idx === 0,
        };
      })
      .filter((i): i is NonNullable<typeof i> => i !== null);
    if (safeImages.length > 0) product.images = safeImages;
  }

  saveStore(store);
  res.json({ data: product });
});

app.delete('/api/admin/products/:id', requireAdminAuth, (req: AuthenticatedRequest, res: Response) => {
  const store = loadStore();
  const id = Number(req.params.id);
  const idx = store.products.findIndex((p) => p.id === id);
  if (idx === -1) {
    res.status(404).json({ error: 'Product not found.' });
    return;
  }
  store.products.splice(idx, 1);
  saveStore(store);
  res.json({ ok: true });
});

app.get('/api/admin/orders', requireAdminAuth, (req: AuthenticatedRequest, res: Response) => {
  const store = loadStore();
  const statusFilter = typeof req.query.status === 'string' ? req.query.status.trim() : '';
  const list =
    statusFilter && statusFilter !== 'All'
      ? store.orders.filter((o) => o.status === statusFilter)
      : store.orders;
  res.json({ data: list });
});

app.get('/api/admin/orders/export', requireAdminAuth, (req: AuthenticatedRequest, res: Response) => {
  const store = loadStore();
  const statusFilter = typeof req.query.status === 'string' ? req.query.status.trim() : '';
  const list =
    statusFilter && statusFilter !== 'All'
      ? store.orders.filter((o) => o.status === statusFilter)
      : store.orders;
  const csv = ordersToCsv(list);
  res.setHeader('Content-Type', 'text/csv; charset=utf-8');
  res.setHeader('Content-Disposition', 'attachment; filename="dorea-orders.csv"');
  res.send(`\uFEFF${csv}`);
});

app.patch('/api/admin/orders/:id/status', requireAdminAuth, (req: AuthenticatedRequest, res: Response) => {
  const store = loadStore();
  const id = Number(req.params.id);
  const order = store.orders.find((o) => o.id === id);
  if (!order) {
    res.status(404).json({ error: 'Order not found.' });
    return;
  }
  const status = (req.body as Record<string, unknown>)?.status;
  if (typeof status !== 'string' || !ORDER_STATUSES.includes(status as OrderStatus)) {
    res.status(422).json({ error: 'Invalid order status.' });
    return;
  }
  order.status = status as OrderStatus;
  saveStore(store);
  res.json({ data: order });
});

app.put('/api/admin/shipping-rates/:id', requireAdminAuth, (req: AuthenticatedRequest, res: Response) => {
  const store = loadStore();
  const id = Number(req.params.id);
  const rate = store.shippingRates.find((r) => r.id === id);
  if (!rate) {
    res.status(404).json({ error: 'Wilaya shipping rate not found.' });
    return;
  }
  const body = req.body as Record<string, unknown>;
  const homePrice = Number(body.home_price);
  const deskPrice = Number(body.desk_price);
  if (
    !Number.isFinite(homePrice) ||
    !Number.isFinite(deskPrice) ||
    homePrice < 0 ||
    deskPrice < 0 ||
    homePrice > 20000 ||
    deskPrice > 20000
  ) {
    res.status(422).json({ error: 'Delivery fees must be valid amounts between 0 and 20,000 DZD.' });
    return;
  }
  rate.home_price = Math.round(homePrice);
  rate.desk_price = Math.round(deskPrice);
  saveStore(store);
  res.json({ data: rate });
});

// ---------------- VITE / STATIC SERVING ----------------

async function startServer() {
  const isProd = process.env.NODE_ENV === 'production';
  if (!isProd) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(DIST_DIR));
    app.get(/^(?!\/api|\/uploads).*/, (_req: Request, res: Response) => {
      res.sendFile(path.join(DIST_DIR, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`DORÉA server running on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
