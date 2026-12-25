export type UserRole = "customer" | "admin";

export interface UserProfile {
  id: string;
  email: string;
  full_name: string;
  phone?: string;
  role: UserRole;
  created_at: string;
}

export interface ProductImage {
  id: string;
  url: string;
  alt: string;
  is_primary: boolean;
  sort_order: number;
}

export interface ProductVariant {
  id: string;
  product_id: string;
  sku: string;
  size: string;
  color_name: string;
  color_hex: string;
  price_override_cents?: number | null;
  stock_quantity: number;
  low_stock_threshold: number;
  active: boolean;
}

export type ModelPreset = "monarch-wing" | "carapace-shell" | "visor-sculpture" | "monolith-boot";

export interface Product {
  id: string;
  slug: string;
  sku: string;
  name: string;
  subtitle: string;
  description: string;
  category: "Outerwear" | "Knitwear" | "Tops" | "Bottoms" | "Accessories" | "Footwear";
  collection_slugs: string[];
  price_cents: number;
  compare_at_cents?: number | null;
  currency: string;
  is_new_arrival: boolean;
  is_featured: boolean;
  is_concept_item: boolean;
  has_3d_viewer: boolean;
  model_preset?: ModelPreset;
  material: string;
  fit_notes: string;
  care_notes: string;
  origin: string;
  tags: string[];
  images: ProductImage[];
  variants: ProductVariant[];
  active: boolean;
  created_at: string;
}

export interface Collection {
  id: string;
  slug: string;
  name: string;
  subtitle: string;
  description: string;
  hero_image: string;
  season: string;
  featured: boolean;
  sort_order: number;
}

export interface CartItem {
  id: string; // variant_id
  product_id: string;
  product_slug: string;
  product_name: string;
  product_category: string;
  variant_id: string;
  size: string;
  color_name: string;
  color_hex: string;
  unit_price_cents: number;
  quantity: number;
  max_stock: number;
  image_url: string;
  is_concept_item: boolean;
}

export interface Address {
  id: string;
  label: string;
  full_name: string;
  line1: string;
  line2?: string;
  city: string;
  state?: string;
  postal_code: string;
  country: string;
  phone?: string;
  is_default: boolean;
}

export type OrderStatus = "pending" | "confirmed" | "processing" | "shipped" | "delivered" | "cancelled";
export type PaymentStatus = "demo_unpaid" | "pending" | "paid" | "failed" | "refunded";

export interface OrderItem {
  id: string;
  product_id: string;
  variant_id: string;
  product_name: string;
  variant_label: string;
  unit_price_cents: number;
  quantity: number;
  image_url: string;
}

export interface Order {
  id: string;
  order_reference: string;
  user_id?: string | null;
  email: string;
  status: OrderStatus;
  payment_status: PaymentStatus;
  shipping_method: string;
  shipping_address: {
    full_name: string;
    line1: string;
    line2?: string;
    city: string;
    state?: string;
    postal_code: string;
    country: string;
    phone?: string;
  };
  items: OrderItem[];
  subtotal_cents: number;
  shipping_cents: number;
  tax_cents: number;
  total_cents: number;
  currency: string;
  created_at: string;
}

export interface Campaign {
  id: string;
  slug: string;
  title: string;
  season: string;
  tagline: string;
  summary: string;
  hero_image: string;
  gallery: string[];
  photographer: string;
  location: string;
  body_sections: { heading: string; copy: string; image?: string }[];
  published_at: string;
}

export interface JournalArticle {
  id: string;
  slug: string;
  title: string;
  category: string;
  excerpt: string;
  cover_image: string;
  author: string;
  read_time_minutes: number;
  content: { type: "paragraph" | "heading" | "quote"; text: string }[];
  published_at: string;
}

export interface ContactSubmission {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  status: "new" | "reviewed";
  created_at: string;
}

export interface ProductFilterOptions {
  category?: string;
  collectionSlug?: string;
  size?: string;
  color?: string;
  minPrice?: number;
  maxPrice?: number;
  search?: string;
  newArrivalsOnly?: boolean;
  sort?: "featured" | "newest" | "price-asc" | "price-desc";
}
