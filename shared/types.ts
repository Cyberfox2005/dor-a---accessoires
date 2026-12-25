export type Locale = 'fr' | 'ar' | 'en';
export type DeliveryType = 'home' | 'desk';
export type OrderStatus =
  | 'Pending'
  | 'Confirmed'
  | 'Shipped'
  | 'Delivered'
  | 'Cancelled';

export const ORDER_STATUSES: readonly OrderStatus[] = [
  'Pending',
  'Confirmed',
  'Shipped',
  'Delivered',
  'Cancelled',
];

export interface Category {
  id: number;
  name_ar: string;
  name_fr: string;
  name_en: string;
  slug: string;
  image: string;
}

export interface ProductImage {
  id: number;
  product_id: number;
  image_path: string;
  is_primary: boolean;
  focal_point?: string;
}

export interface ProductVariants {
  colors?: string[];
  sizes?: string[];
  materials?: string[];
}

export interface Product {
  id: number;
  category_id: number;
  name: string;
  name_ar?: string;
  slug: string;
  description: string;
  description_ar?: string;
  price: number;
  stock: number;
  variants_json: ProductVariants;
  is_active: boolean;
  is_featured?: boolean;
  images: ProductImage[];
}

export interface ShippingRate {
  id: number;
  wilaya_code: string;
  wilaya_name: string;
  wilaya_name_ar: string;
  home_price: number;
  desk_price: number;
}

export interface OrderItem {
  id: number;
  order_id: number;
  product_id: number;
  product_name: string;
  variant: string;
  quantity: number;
  unit_price: number;
}

export interface Order {
  id: number;
  reference: string;
  customer_name: string;
  phone: string;
  wilaya_code: string;
  wilaya: string;
  commune: string;
  address: string;
  delivery_type: DeliveryType;
  notes: string;
  subtotal: number;
  shipping_cost: number;
  total_amount: number;
  status: OrderStatus;
  created_at: string;
  items: OrderItem[];
}

export interface CartItem {
  key: string;
  productId: number;
  name: string;
  slug: string;
  image: string;
  focalPoint?: string;
  variant: string;
  unitPrice: number;
  quantity: number;
  maxStock: number;
}

export interface AdminKPIs {
  totalRevenue: number;
  newOrders: number;
  confirmedOrders: number;
  lowStockAlerts: number;
  totalOrders: number;
}
