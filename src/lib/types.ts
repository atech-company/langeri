export interface PaginationMeta {
  current_page: number;
  last_page: number;
  per_page: number;
  total: number;
}

export interface Category {
  id: number;
  name: string;
  slug: string;
  parent_id: number | null;
  description?: string | null;
  image?: string | null;
  sort_order?: number;
  is_active?: boolean;
  products_count?: number;
  children?: Category[];
  seo_title?: string | null;
  seo_description?: string | null;
}

export interface Brand {
  id: number;
  name: string;
  slug: string;
  description?: string | null;
  logo?: string | null;
  is_active?: boolean;
  products_count?: number;
}

export interface Collection {
  id: number;
  name: string;
  slug: string;
  description?: string | null;
  image?: string | null;
  is_featured?: boolean;
  is_active?: boolean;
  sort_order?: number;
  products_count?: number;
  seo_title?: string | null;
  seo_description?: string | null;
}

export interface AttributeValue {
  id: number;
  attribute_id?: number;
  value: string;
  slug?: string;
  hex?: string | null;
  sort_order?: number;
  attribute?: { id: number; name: string; slug: string; type?: string };
}

export interface Attribute {
  id: number;
  name: string;
  slug: string;
  type: string;
  values: AttributeValue[];
}

export interface ProductImage {
  id: number;
  path: string;
  url: string;
  alt?: string | null;
  sort_order?: number;
  is_primary?: boolean;
}

export interface ProductVariant {
  id: number;
  product_id: number;
  sku: string;
  price: string | number | null;
  sale_price: string | number | null;
  stock: number;
  image?: string | null;
  image_url?: string | null;
  is_active: boolean;
  label?: string;
  attributeValues?: AttributeValue[];
  attribute_values?: AttributeValue[];
}

export interface Review {
  id: number;
  product_id: number;
  user_id?: number | null;
  name: string;
  rating: number;
  comment?: string | null;
  is_approved: boolean;
  created_at?: string;
  product?: Pick<Product, "id" | "name" | "slug">;
}

export interface Product {
  id: number;
  name: string;
  slug: string;
  sku: string;
  category_id?: number | null;
  brand_id?: number | null;
  short_description?: string | null;
  description?: string | null;
  price: string | number;
  sale_price?: string | number | null;
  price_formatted: string;
  effective_price: number;
  thumbnail?: string | null;
  thumbnail_url: string | null;
  discount_percentage: number | null;
  material?: string | null;
  style?: string | null;
  care_instructions?: string | null;
  size_guide?: string | null;
  specifications?: Record<string, string> | null;
  is_featured?: boolean;
  is_active?: boolean;
  is_trending?: boolean;
  is_new_arrival?: boolean;
  is_best_seller?: boolean;
  seo_title?: string | null;
  seo_description?: string | null;
  published_at?: string | null;
  created_at?: string;
  category?: Pick<Category, "id" | "name" | "slug"> | null;
  brand?: Pick<Brand, "id" | "name" | "slug"> | null;
  images: ProductImage[];
  variants?: ProductVariant[];
  collections?: Collection[];
  reviews?: Review[];
  reviews_count?: number;
  variants_count?: number;
}

export interface Banner {
  id: number;
  eyebrow?: string | null;
  title?: string | null;
  subtitle?: string | null;
  cta_label?: string | null;
  /** Arabic copy, preferred whenever the storefront language is Arabic. */
  eyebrow_ar?: string | null;
  title_ar?: string | null;
  subtitle_ar?: string | null;
  cta_label_ar?: string | null;
  cta_url?: string | null;
  image?: string | null;
  image_url?: string | null;
  mobile_image?: string | null;
  mobile_image_url?: string | null;
  position: "hero" | "promo_primary" | "promo_secondary" | "editorial";
  theme: "light" | "dark";
  sort_order: number;
  is_active: boolean;
}

export interface MenuItem {
  id: number;
  menu_id: number;
  label: string;
  url: string;
  parent_id?: number | null;
  sort_order: number;
}

export interface Navigation {
  header: MenuItem[];
  footer: MenuItem[];
}

export interface Page {
  id: number;
  slug: string;
  title: string;
  content?: string | null;
  seo_title?: string | null;
  seo_description?: string | null;
  is_published?: boolean;
}

export interface Settings {
  store_name?: string;
  /** Arabic is the primary language; the `_ar` keys win when browsing in Arabic. */
  store_name_ar?: string;
  tagline?: string;
  tagline_ar?: string;
  logo?: string;
  favicon?: string;
  email?: string;
  phone?: string;
  whatsapp?: string;
  address?: string;
  address_ar?: string;
  instagram?: string;
  instagram_handle?: string;
  facebook?: string;
  tiktok?: string;
  pinterest?: string;
  currency?: string;
  currency_symbol?: string;
  lbp_rate?: string;
  shipping_fee?: string;
  free_shipping_threshold?: string;
  tax_rate?: string;
  cod_enabled?: string;
  manual_payment_enabled?: string;
  manual_payment_label?: string;
  online_payment_enabled?: string;
  payment_instructions?: string;
  announcement?: string;
  announcement_ar?: string;
  footer_text?: string;
  footer_text_ar?: string;
  about_short?: string;
  about_short_ar?: string;
  newsletter_enabled?: string;
  seo_title?: string;
  seo_description?: string;
  maintenance_mode?: string;
  maintenance_message?: string;
  [key: string]: string | undefined;
}

export interface CartItem {
  id: number;
  variant_id: number;
  product_id: number;
  name: string;
  slug: string;
  variant: string;
  sku: string;
  image: string | null;
  unit_price: number;
  quantity: number;
  line_total: number;
  stock: number;
}

export interface Cart {
  token: string | null;
  items: CartItem[];
  coupon: { code: string; type: string; value: number } | null;
  subtotal: number;
  discount: number;
  shipping_fee: number;
  tax: number;
  total: number;
  currency: string;
  free_shipping_threshold: number;
  count: number;
}

export interface CheckoutSummary {
  cart: Cart | null;
  payment_methods: { key: "cod" | "manual" | "online"; label: string; enabled: boolean }[];
  shipping: { fee: number; free_threshold: number };
}

export interface OrderItem {
  id: number;
  product_id?: number | null;
  product_variant_id?: number | null;
  product_name: string;
  variant_label?: string | null;
  sku?: string | null;
  image?: string | null;
  unit_price: string | number;
  quantity: number;
  total: string | number;
}

export interface OrderAddress {
  id: number;
  type: string;
  full_name: string;
  phone: string;
  line1: string;
  line2?: string | null;
  city: string;
  area?: string | null;
  country?: string | null;
  instructions?: string | null;
}

export interface Payment {
  id: number;
  method: string;
  amount: string | number;
  currency: string;
  status: string;
  paid_at?: string | null;
}

export interface Order {
  id: number;
  order_number: string;
  user_id?: number | null;
  status: OrderStatus;
  payment_status: PaymentStatus;
  payment_method: string;
  subtotal: string | number;
  discount: string | number;
  shipping_fee: string | number;
  tax: string | number;
  total: string | number;
  currency: string;
  customer_name: string;
  email: string;
  phone: string;
  notes?: string | null;
  internal_notes?: string | null;
  placed_at?: string | null;
  created_at: string;
  items?: OrderItem[];
  items_count?: number;
  addresses?: OrderAddress[];
  payments?: Payment[];
  user?: { id: number; name: string; email: string } | null;
}

export type OrderStatus =
  | "pending"
  | "confirmed"
  | "processing"
  | "shipped"
  | "delivered"
  | "cancelled"
  | "returned";

export type PaymentStatus = "unpaid" | "paid" | "refunded" | "failed";

export interface CustomerAddress {
  id: number;
  label?: string | null;
  full_name: string;
  phone: string;
  line1: string;
  line2?: string | null;
  city: string;
  area?: string | null;
  postal_code?: string | null;
  country?: string | null;
  instructions?: string | null;
  is_default?: boolean;
}

export interface StoreUser {
  id: number;
  name: string;
  email: string;
  phone?: string | null;
  role?: string | null;
  permissions?: string[];
  is_admin?: boolean;
  created_at?: string;
}

export interface AdminUser {
  id: number;
  name: string;
  email: string;
  phone?: string | null;
  role: string;
  role_name: string;
  permissions: string[];
  created_at?: string;
}

export interface AdminAccount {
  id: number;
  name: string;
  email: string;
  phone?: string | null;
  is_active?: boolean;
  role_id?: number;
  role?: { id: number; name: string; slug: string };
  created_at?: string;
}

export interface Role {
  id: number;
  name: string;
  slug: string;
  permissions?: string[];
}

export interface Coupon {
  id: number;
  code: string;
  description?: string | null;
  type: "percentage" | "fixed";
  value: string | number;
  min_order_amount?: string | number | null;
  starts_at?: string | null;
  expires_at?: string | null;
  usage_limit?: number | null;
  used_count?: number;
  usages_count?: number;
  is_active: boolean;
}

export interface InventoryMovement {
  id: number;
  product_variant_id: number;
  type: string;
  quantity: number;
  reference?: string | null;
  note?: string | null;
  created_at: string;
  variant?: ProductVariant & { product?: Pick<Product, "id" | "name"> };
  user?: { id: number; name: string } | null;
}

export interface DashboardData {
  stats: {
    revenue: number;
    orders: number;
    pending_orders: number;
    completed_orders: number;
    customers: number;
    products: number;
    low_stock: number;
    out_of_stock: number;
  };
  sales_series: { month: string; key: string; revenue: number }[];
  recent_orders: Order[];
  best_selling: { product_id: number; product_name: string; sold: number; revenue: string | number }[];
  low_stock_products: (ProductVariant & { product: Pick<Product, "id" | "name" | "thumbnail"> })[];
  status_breakdown: { status: OrderStatus; count: number }[];
}

export interface HomeData {
  new_arrivals: Product[];
  best_sellers: Product[];
  trending: Product[];
  featured: Product[];
  on_sale: Product[];
}

export interface CatalogFilters {
  sizes: string[];
  colors: { value: string; hex?: string | null }[];
  brands: Pick<Brand, "id" | "name" | "slug">[];
  categories: Pick<Category, "id" | "name" | "slug" | "parent_id">[];
  collections: Pick<Collection, "id" | "name" | "slug">[];
  price_range: { min: number; max: number };
}
