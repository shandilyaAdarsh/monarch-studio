"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type {
  Address,
  CartItem,
  ContactSubmission,
  Order,
  OrderStatus,
  Product,
  UserProfile,
} from "./types";
import { SEED_PRODUCTS } from "./seed-data";
import { generateOrderReference } from "./utils";

interface ToastMessage {
  id: string;
  title: string;
  description?: string;
  tone?: "default" | "accent" | "error";
}

interface MonarchStore {
  // UI State
  isCartOpen: boolean;
  isMenuOpen: boolean;
  isSearchOpen: boolean;
  quickViewProductId: string | null;
  cursorLabel: string | null;
  toasts: ToastMessage[];

  // Cart & Shopping
  cart: CartItem[];
  wishlist: string[]; // product IDs
  recentlyViewed: string[]; // product IDs

  // Local Concept Demo Mode Data (used when Supabase credentials are not configured)
  user: UserProfile | null;
  addresses: Address[];
  orders: Order[];
  catalogProducts: Product[];
  contactSubmissions: ContactSubmission[];

  // UI Actions
  setCartOpen: (open: boolean) => void;
  setMenuOpen: (open: boolean) => void;
  setSearchOpen: (open: boolean) => void;
  setQuickViewProductId: (id: string | null) => void;
  setCursorLabel: (label: string | null) => void;
  pushToast: (title: string, description?: string, tone?: ToastMessage["tone"]) => void;
  dismissToast: (id: string) => void;

  // Cart Actions
  addToCart: (product: Product, variantId?: string, quantity?: number) => void;
  removeFromCart: (variantId: string) => void;
  updateQuantity: (variantId: string, quantity: number) => void;
  clearCart: () => void;

  // Wishlist & History
  toggleWishlist: (productId: string, productName?: string) => void;
  recordView: (productId: string) => void;

  // Demo Auth & Account
  setUser: (user: UserProfile | null) => void;
  updateProfile: (patch: Partial<Pick<UserProfile, "full_name" | "phone">>) => void;
  addAddress: (addr: Omit<Address, "id">) => void;
  removeAddress: (id: string) => void;

  // Orders (Demo Checkout)
  createDemoOrder: (payload: {
    email: string;
    shipping_method: string;
    shipping_address: Order["shipping_address"];
    shipping_cents: number;
    tax_cents: number;
  }) => Order;
  updateOrderStatus: (orderId: string, status: OrderStatus) => void;

  // Admin Product Management (persisted locally in demo mode)
  addProduct: (product: Product) => void;
  updateVariantStock: (productId: string, variantId: string, stock: number) => void;
  toggleProductActive: (productId: string) => void;

  // Contact
  addContactSubmission: (entry: Omit<ContactSubmission, "id" | "status" | "created_at">) => void;
}

const DEMO_SEED_ORDERS: Order[] = [
  {
    id: "ord-demo-1",
    order_reference: "MNR-2026-AX94K2",
    user_id: "demo-customer",
    email: "archive@monarchstudio.example",
    status: "shipped",
    payment_status: "demo_unpaid",
    shipping_method: "Express Atelier Courier",
    shipping_address: {
      full_name: "Kieran Vance",
      line1: "48 Mercer Street, Loft 4B",
      city: "New York",
      state: "NY",
      postal_code: "10013",
      country: "United States",
    },
    items: [
      {
        id: "oi-1",
        product_id: "prod-vortex-shell",
        variant_id: "prod-vortex-shell-obsidian-l",
        product_name: "VORTEX-01 Shell Jacket",
        variant_label: "Obsidian / L",
        unit_price_cents: 68000,
        quantity: 1,
        image_url: "/images/prod-shell.jpg",
      },
      {
        id: "oi-2",
        product_id: "prod-vector-cap",
        variant_id: "prod-vector-cap-obsidian-os",
        product_name: "VECTOR 6-Panel Cap",
        variant_label: "Obsidian / OS",
        unit_price_cents: 9500,
        quantity: 1,
        image_url: "/images/prod-cap.jpg",
      },
    ],
    subtotal_cents: 77500,
    shipping_cents: 0,
    tax_cents: 6200,
    total_cents: 83700,
    currency: "USD",
    created_at: "2026-11-18T14:22:00Z",
  },
];

export const useMonarchStore = create<MonarchStore>()(
  persist(
    (set, get) => ({
      isCartOpen: false,
      isMenuOpen: false,
      isSearchOpen: false,
      quickViewProductId: null,
      cursorLabel: null,
      toasts: [],

      cart: [],
      wishlist: ["prod-vortex-shell", "prod-carapace-sling"],
      recentlyViewed: [],

      user: null,
      addresses: [
        {
          id: "addr-1",
          label: "Studio Loft",
          full_name: "Kieran Vance",
          line1: "48 Mercer Street, Loft 4B",
          city: "New York",
          state: "NY",
          postal_code: "10013",
          country: "United States",
          is_default: true,
        },
      ],
      orders: DEMO_SEED_ORDERS,
      catalogProducts: SEED_PRODUCTS,
      contactSubmissions: [],

      setCartOpen: (open) => set({ isCartOpen: open }),
      setMenuOpen: (open) => set({ isMenuOpen: open }),
      setSearchOpen: (open) => set({ isSearchOpen: open }),
      setQuickViewProductId: (id) => set({ quickViewProductId: id }),
      setCursorLabel: (label) => set({ cursorLabel: label }),

      pushToast: (title, description, tone = "default") => {
        const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
        set((s) => ({ toasts: [...s.toasts.slice(-2), { id, title, description, tone }] }));
        setTimeout(() => {
          set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) }));
        }, 3600);
      },
      dismissToast: (id) => set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })),

      addToCart: (product, variantId, quantity = 1) => {
        const variant =
          product.variants.find((v) => v.id === variantId) ||
          product.variants.find((v) => v.stock_quantity > 0) ||
          product.variants[0];
        if (!variant) return;

        if (variant.stock_quantity === 0) {
          get().pushToast("Out of stock", `${product.name} (${variant.size}) is unavailable.`, "error");
          return;
        }

        const primaryImage =
          product.images.find((i) => i.is_primary)?.url || product.images[0]?.url || "";

        set((s) => {
          const existing = s.cart.find((item) => item.variant_id === variant.id);
          if (existing) {
            const nextQty = Math.min(existing.quantity + quantity, variant.stock_quantity);
            return {
              cart: s.cart.map((item) =>
                item.variant_id === variant.id ? { ...item, quantity: nextQty } : item
              ),
              isCartOpen: true,
            };
          }
          const newItem: CartItem = {
            id: variant.id,
            product_id: product.id,
            product_slug: product.slug,
            product_name: product.name,
            product_category: product.category,
            variant_id: variant.id,
            size: variant.size,
            color_name: variant.color_name,
            color_hex: variant.color_hex,
            unit_price_cents: variant.price_override_cents ?? product.price_cents,
            quantity: Math.min(quantity, variant.stock_quantity),
            max_stock: variant.stock_quantity,
            image_url: primaryImage,
            is_concept_item: product.is_concept_item,
          };
          return { cart: [...s.cart, newItem], isCartOpen: true };
        });

        get().pushToast(
          "Added to bag",
          `${product.name} — ${variant.color_name} / ${variant.size}`,
          "accent"
        );
      },

      removeFromCart: (variantId) =>
        set((s) => ({ cart: s.cart.filter((i) => i.variant_id !== variantId) })),

      updateQuantity: (variantId, quantity) => {
        if (quantity <= 0) {
          get().removeFromCart(variantId);
          return;
        }
        set((s) => ({
          cart: s.cart.map((i) =>
            i.variant_id === variantId
              ? { ...i, quantity: Math.min(quantity, Math.max(1, i.max_stock)) }
              : i
          ),
        }));
      },

      clearCart: () => set({ cart: [] }),

      toggleWishlist: (productId, productName) => {
        const exists = get().wishlist.includes(productId);
        set((s) => ({
          wishlist: exists
            ? s.wishlist.filter((id) => id !== productId)
            : [productId, ...s.wishlist],
        }));
        get().pushToast(
          exists ? "Removed from wishlist" : "Saved to wishlist",
          productName,
          exists ? "default" : "accent"
        );
      },

      recordView: (productId) =>
        set((s) => ({
          recentlyViewed: [
            productId,
            ...s.recentlyViewed.filter((id) => id !== productId),
          ].slice(0, 8),
        })),

      setUser: (user) => set({ user }),
      updateProfile: (patch) =>
        set((s) => ({ user: s.user ? { ...s.user, ...patch } : null })),

      addAddress: (addr) =>
        set((s) => ({
          addresses: [
            ...(addr.is_default ? s.addresses.map((a) => ({ ...a, is_default: false })) : s.addresses),
            { ...addr, id: `addr-${Date.now()}` },
          ],
        })),

      removeAddress: (id) =>
        set((s) => ({ addresses: s.addresses.filter((a) => a.id !== id) })),

      createDemoOrder: ({ email, shipping_method, shipping_address, shipping_cents, tax_cents }) => {
        const items = get().cart;
        const subtotal = items.reduce((sum, i) => sum + i.unit_price_cents * i.quantity, 0);
        const order: Order = {
          id: `ord-${Date.now()}`,
          order_reference: generateOrderReference(),
          user_id: get().user?.id ?? null,
          email,
          status: "pending",
          payment_status: "demo_unpaid",
          shipping_method,
          shipping_address,
          items: items.map((i, idx) => ({
            id: `oi-${Date.now()}-${idx}`,
            product_id: i.product_id,
            variant_id: i.variant_id,
            product_name: i.product_name,
            variant_label: `${i.color_name} / ${i.size}`,
            unit_price_cents: i.unit_price_cents,
            quantity: i.quantity,
            image_url: i.image_url,
          })),
          subtotal_cents: subtotal,
          shipping_cents,
          tax_cents,
          total_cents: subtotal + shipping_cents + tax_cents,
          currency: "USD",
          created_at: new Date().toISOString(),
        };
        set((s) => ({ orders: [order, ...s.orders], cart: [] }));
        return order;
      },

      updateOrderStatus: (orderId, status) =>
        set((s) => ({
          orders: s.orders.map((o) => (o.id === orderId ? { ...o, status } : o)),
        })),

      addProduct: (product) =>
        set((s) => ({ catalogProducts: [product, ...s.catalogProducts] })),

      updateVariantStock: (productId, variantId, stock) =>
        set((s) => ({
          catalogProducts: s.catalogProducts.map((p) =>
            p.id !== productId
              ? p
              : {
                  ...p,
                  variants: p.variants.map((v) =>
                    v.id === variantId ? { ...v, stock_quantity: Math.max(0, stock) } : v
                  ),
                }
          ),
        })),

      toggleProductActive: (productId) =>
        set((s) => ({
          catalogProducts: s.catalogProducts.map((p) =>
            p.id === productId ? { ...p, active: !p.active } : p
          ),
        })),

      addContactSubmission: (entry) =>
        set((s) => ({
          contactSubmissions: [
            {
              ...entry,
              id: `cnt-${Date.now()}`,
              status: "new",
              created_at: new Date().toISOString(),
            },
            ...s.contactSubmissions,
          ],
        })),
    }),
    {
      name: "monarch-studio-store-v1",
      partialize: (s) => ({
        cart: s.cart,
        wishlist: s.wishlist,
        recentlyViewed: s.recentlyViewed,
        user: s.user,
        addresses: s.addresses,
        orders: s.orders,
        catalogProducts: s.catalogProducts,
        contactSubmissions: s.contactSubmissions,
      }),
    }
  )
);
