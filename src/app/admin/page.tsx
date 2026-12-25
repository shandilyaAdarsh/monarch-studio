"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  LayoutDashboard,
  Package,
  Boxes,
  ShoppingCart,
  Users,
  Sparkles,
  Plus,
  Lock,
} from "lucide-react";
import { useMonarchStore } from "@/lib/store";
import { adminProductSchema } from "@/lib/validators";
import { SEED_CAMPAIGNS, SEED_COLLECTIONS } from "@/lib/seed-data";
import { MEDIA } from "@/lib/media";
import type { OrderStatus, Product } from "@/lib/types";
import { cn, formatPrice, slugify } from "@/lib/utils";

type AdminTab = "overview" | "products" | "inventory" | "orders" | "customers" | "campaigns";
type NewProductValues = z.infer<typeof adminProductSchema>;

const ORDER_STATUSES: OrderStatus[] = ["pending", "confirmed", "processing", "shipped", "delivered", "cancelled"];

export default function AdminDashboardPage() {
  const user = useMonarchStore((s) => s.user);
  const setUser = useMonarchStore((s) => s.setUser);
  const catalogProducts = useMonarchStore((s) => s.catalogProducts);
  const addProduct = useMonarchStore((s) => s.addProduct);
  const toggleProductActive = useMonarchStore((s) => s.toggleProductActive);
  const updateVariantStock = useMonarchStore((s) => s.updateVariantStock);
  const orders = useMonarchStore((s) => s.orders);
  const updateOrderStatus = useMonarchStore((s) => s.updateOrderStatus);
  const contactSubmissions = useMonarchStore((s) => s.contactSubmissions);
  const pushToast = useMonarchStore((s) => s.pushToast);

  const [tab, setTab] = useState<AdminTab>("overview");
  const [showCreateForm, setShowCreateForm] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<NewProductValues>({
    resolver: zodResolver(adminProductSchema),
    defaultValues: { category: "Outerwear", stock_quantity: 8, is_new_arrival: true, is_featured: false },
  });

  const stats = useMemo(() => {
    const gross = orders.reduce((s, o) => s + o.total_cents, 0);
    const totalUnits = catalogProducts.reduce(
      (s, p) => s + p.variants.reduce((vs, v) => vs + v.stock_quantity, 0),
      0
    );
    const lowStock = catalogProducts.reduce(
      (s, p) =>
        s + p.variants.filter((v) => v.stock_quantity > 0 && v.stock_quantity <= v.low_stock_threshold).length,
      0
    );
    return { gross, totalUnits, lowStock, activeProducts: catalogProducts.filter((p) => p.active).length };
  }, [orders, catalogProducts]);

  const customers = useMemo(() => {
    const map = new Map<string, { email: string; name: string; orders: number; spent: number }>();
    orders.forEach((o) => {
      const prev = map.get(o.email);
      map.set(o.email, {
        email: o.email,
        name: o.shipping_address.full_name,
        orders: (prev?.orders || 0) + 1,
        spent: (prev?.spent || 0) + o.total_cents,
      });
    });
    return Array.from(map.values());
  }, [orders]);

  // Require admin role
  if (!user || user.role !== "admin") {
    return (
      <div className="flex min-h-screen items-center justify-center bg-obsidian px-4 pt-24 pb-20">
        <div className="w-full max-w-lg border border-hairline bg-void p-10 text-center">
          <Lock className="mx-auto mb-4 h-8 w-8 text-acid" />
          <p className="font-tech-meta text-acid">ADMIN ACCESS REQUIRED</p>
          <h1 className="mt-2 font-display text-3xl uppercase text-bone">
            Studio Management Console
          </h1>
          <p className="mt-3 text-sm text-mist">
            Protected administration area for managing products, variants, inventory, orders, and campaigns. Sign in with an <code className="text-acid">admin@</code> email in Demo Mode.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={() => {
                setUser({
                  id: "demo-admin",
                  email: "admin@monarchstudio.example",
                  full_name: "Studio Director",
                  role: "admin",
                  created_at: new Date().toISOString(),
                });
                pushToast("Admin demo active", "Signed in as Studio Director.", "accent");
              }}
              className="bg-acid px-6 py-3.5 font-tech-meta font-semibold text-obsidian hover:bg-bone"
            >
              Enter Demo Admin
            </button>
            <Link
              href="/login"
              className="border border-hairline px-6 py-3.5 font-tech-meta text-bone hover:border-bone"
            >
              Go to Login
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const onCreateProduct = (values: NewProductValues) => {
    const id = `prod-${Date.now()}`;
    const product: Product = {
      id,
      slug: `${slugify(values.name)}-${Date.now().toString().slice(-3)}`,
      sku: values.sku.toUpperCase(),
      name: values.name,
      subtitle: values.subtitle,
      description: values.description,
      category: values.category,
      collection_slugs: ["metamorphosis-04"],
      price_cents: Math.round(values.price_usd * 100),
      currency: "USD",
      is_new_arrival: values.is_new_arrival,
      is_featured: values.is_featured,
      is_concept_item: true,
      has_3d_viewer: false,
      material: values.material,
      fit_notes: "Architectural relaxed studio block.",
      care_notes: "Specialist dry clean or cold gentle wash.",
      origin: "Concept Prototype — Added via Admin Console",
      tags: [values.category.toLowerCase(), "concept"],
      images: [
        { id: `${id}-img`, url: MEDIA.prodShell, alt: values.name, is_primary: true, sort_order: 1 },
      ],
      variants: ["S", "M", "L"].map((sz) => ({
        id: `${id}-obsidian-${sz.toLowerCase()}`,
        product_id: id,
        sku: `${values.sku.toUpperCase()}-OBS-${sz}`,
        size: sz,
        color_name: "Obsidian",
        color_hex: "#141416",
        stock_quantity: values.stock_quantity,
        low_stock_threshold: 3,
        active: true,
      })),
      active: true,
      created_at: new Date().toISOString(),
    };
    addProduct(product);
    reset();
    setShowCreateForm(false);
    pushToast("Product created", `${product.name} added to live catalogue.`, "accent");
  };

  const TABS: { id: AdminTab; label: string; icon: React.ElementType }[] = [
    { id: "overview", label: "Overview", icon: LayoutDashboard },
    { id: "products", label: "Products", icon: Package },
    { id: "inventory", label: "Inventory", icon: Boxes },
    { id: "orders", label: "Orders", icon: ShoppingCart },
    { id: "customers", label: "Customers", icon: Users },
    { id: "campaigns", label: "Campaigns", icon: Sparkles },
  ];

  return (
    <div className="min-h-screen bg-obsidian pt-24 pb-24 lg:pt-28">
      <div className="mx-auto max-w-[1680px] px-4 sm:px-6 lg:px-10">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4 border-b border-hairline pb-6">
          <div>
            <p className="font-tech-meta text-acid">ADMIN CONSOLE / DATABASE PREVIEW</p>
            <h1 className="mt-2 font-display text-4xl uppercase text-bone">
              MONARCH Operations
            </h1>
          </div>
          <span className="border border-acid/40 bg-void px-3 py-1.5 font-tech-meta text-[10px] text-acid">
            {user.email} · {catalogProducts.length} SKUs
          </span>
        </div>

        {/* Navigation Tabs */}
        <div className="mb-8 flex flex-wrap gap-1.5 pb-1">
          {TABS.map((t) => {
            const Icon = t.icon;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                className={cn(
                  "flex shrink-0 items-center gap-2 border px-4 py-2.5 font-tech-meta text-[10px] transition-colors",
                  tab === t.id
                    ? "border-acid bg-acid text-obsidian"
                    : "border-hairline bg-void text-bone/85 hover:border-bone"
                )}
              >
                <Icon className="h-3.5 w-3.5" /> {t.label}
              </button>
            );
          })}
        </div>

        {/* Overview Tab */}
        {tab === "overview" && (
          <div className="space-y-8">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {[
                { label: "Order Volume (Demo)", value: formatPrice(stats.gross), accent: true },
                { label: "Active Garments", value: `${stats.activeProducts} / ${catalogProducts.length}` },
                { label: "Total Units in Stock", value: stats.totalUnits.toLocaleString() },
                { label: "Low-Stock Variants", value: String(stats.lowStock), accent: stats.lowStock > 0 },
              ].map((card) => (
                <div key={card.label} className="border border-hairline bg-void p-6">
                  <p className="font-tech-meta text-[10px] text-mist">{card.label}</p>
                  <p className={cn("mt-3 font-display text-4xl", card.accent ? "text-acid" : "text-bone")}>
                    {card.value}
                  </p>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
              <div className="border border-hairline bg-void p-6">
                <p className="mb-4 font-tech-meta text-acid">Sales By Category (Concept Data)</p>
                <div className="space-y-3">
                  {["Outerwear", "Accessories", "Footwear", "Tops", "Bottoms", "Knitwear"].map((cat, idx) => {
                    const count = catalogProducts.filter((p) => p.category === cat).length;
                    const pct = Math.min(100, (count / Math.max(1, catalogProducts.length)) * 220);
                    return (
                      <div key={cat} className="space-y-1">
                        <div className="flex justify-between font-mono text-[11px]">
                          <span className="text-bone">{cat}</span>
                          <span className="text-mist">{count} SKUs</span>
                        </div>
                        <div className="h-2 w-full bg-obsidian">
                          <div
                            className={idx === 0 ? "h-full bg-acid" : "h-full bg-silver/60"}
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="border border-hairline bg-void p-6">
                <p className="mb-4 font-tech-meta text-acid">Recent Inquiries ({contactSubmissions.length})</p>
                {contactSubmissions.length === 0 ? (
                  <p className="text-sm text-mist">
                    No contact form submissions yet. Submit one from{" "}
                    <Link href="/contact" className="text-acid underline">/contact</Link>.
                  </p>
                ) : (
                  <div className="divide-y divide-hairline">
                    {contactSubmissions.slice(0, 5).map((c) => (
                      <div key={c.id} className="py-3">
                        <p className="text-sm text-bone">{c.subject}</p>
                        <p className="font-mono text-[10px] text-mist">{c.name} · {c.email}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Products Tab */}
        {tab === "products" && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <p className="font-tech-meta text-mist">Manage Catalogue Records</p>
              <button
                type="button"
                onClick={() => setShowCreateForm((v) => !v)}
                className="inline-flex items-center gap-2 bg-acid px-5 py-2.5 font-tech-meta font-semibold text-obsidian hover:bg-bone"
              >
                <Plus className="h-3.5 w-3.5" /> Add Garment
              </button>
            </div>

            {showCreateForm && (
              <form
                onSubmit={handleSubmit(onCreateProduct)}
                className="grid grid-cols-1 gap-4 border border-acid/40 bg-void p-6 sm:grid-cols-2 lg:grid-cols-3"
              >
                <div>
                  <input {...register("name")} placeholder="Garment name" className="w-full border border-hairline bg-obsidian px-3 py-2.5 text-sm text-bone focus:border-acid focus:outline-none" />
                  {errors.name && <p className="mt-1 text-xs text-red-400">{errors.name.message}</p>}
                </div>
                <input {...register("subtitle")} placeholder="Subtitle" className="w-full border border-hairline bg-obsidian px-3 py-2.5 text-sm text-bone focus:border-acid focus:outline-none" />
                <input {...register("sku")} placeholder="SKU (e.g. MNR-OUT-099)" className="w-full border border-hairline bg-obsidian px-3 py-2.5 text-sm text-bone focus:border-acid focus:outline-none" />
                <select {...register("category")} className="w-full border border-hairline bg-obsidian px-3 py-2.5 text-sm text-bone focus:border-acid focus:outline-none">
                  {["Outerwear", "Tops", "Knitwear", "Bottoms", "Footwear", "Accessories"].map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
                <input {...register("price_usd")} type="number" placeholder="Price (USD)" className="w-full border border-hairline bg-obsidian px-3 py-2.5 text-sm text-bone focus:border-acid focus:outline-none" />
                <input {...register("stock_quantity")} type="number" placeholder="Initial stock/size" className="w-full border border-hairline bg-obsidian px-3 py-2.5 text-sm text-bone focus:border-acid focus:outline-none" />
                <input {...register("material")} placeholder="Material specification" className="w-full border border-hairline bg-obsidian px-3 py-2.5 text-sm text-bone focus:border-acid focus:outline-none lg:col-span-3" />
                <textarea {...register("description")} rows={2} placeholder="Editorial description" className="w-full border border-hairline bg-obsidian px-3 py-2.5 text-sm text-bone focus:border-acid focus:outline-none lg:col-span-3" />
                <button type="submit" className="bg-acid px-6 py-3 font-tech-meta font-semibold text-obsidian hover:bg-bone lg:col-span-3">
                  Publish to Concept Catalogue
                </button>
              </form>
            )}

            <div className="overflow-x-auto border border-hairline bg-void">
              <table className="w-full min-w-[720px] text-left text-sm">
                <thead className="border-b border-hairline font-tech-meta text-[10px] text-mist">
                  <tr>
                    <th className="p-4">Garment</th>
                    <th className="p-4">SKU</th>
                    <th className="p-4">Category</th>
                    <th className="p-4">Price</th>
                    <th className="p-4">Variants</th>
                    <th className="p-4">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-hairline">
                  {catalogProducts.map((p) => (
                    <tr key={p.id} className="hover:bg-obsidian/50">
                      <td className="p-4">
                        <div className="flex items-center gap-3">
                          <img src={p.images[0]?.url} alt={p.name} className="h-12 w-10 object-cover border border-hairline" />
                          <Link href={`/product/${p.slug}`} className="font-medium text-bone hover:text-acid">
                            {p.name}
                          </Link>
                        </div>
                      </td>
                      <td className="p-4 font-mono text-xs text-mist">{p.sku}</td>
                      <td className="p-4 text-xs text-silver">{p.category}</td>
                      <td className="p-4 font-mono text-xs text-bone">{formatPrice(p.price_cents)}</td>
                      <td className="p-4 font-mono text-xs text-mist">{p.variants.length}</td>
                      <td className="p-4">
                        <button
                          type="button"
                          onClick={() => toggleProductActive(p.id)}
                          className={cn(
                            "border px-2.5 py-1 font-tech-meta text-[9px]",
                            p.active
                              ? "border-acid/60 text-acid"
                              : "border-hairline text-mist"
                          )}
                        >
                          {p.active ? "Active" : "Hidden"}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Inventory Tab */}
        {tab === "inventory" && (
          <div className="overflow-x-auto border border-hairline bg-void">
            <table className="w-full min-w-[680px] text-left text-sm">
              <thead className="border-b border-hairline font-tech-meta text-[10px] text-mist">
                <tr>
                  <th className="p-4">Product</th>
                  <th className="p-4">Variant SKU</th>
                  <th className="p-4">Color / Size</th>
                  <th className="p-4">Stock Level</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-hairline">
                {catalogProducts.flatMap((p) =>
                  p.variants.slice(0, 4).map((v) => (
                    <tr key={v.id} className="hover:bg-obsidian/50">
                      <td className="p-4 text-bone">{p.name}</td>
                      <td className="p-4 font-mono text-xs text-mist">{v.sku}</td>
                      <td className="p-4 font-mono text-xs text-silver">
                        {v.color_name} / {v.size}
                      </td>
                      <td className="p-4">
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => updateVariantStock(p.id, v.id, v.stock_quantity - 1)}
                            className="h-7 w-7 border border-hairline text-bone hover:border-acid"
                          >
                            -
                          </button>
                          <span
                            className={cn(
                              "w-10 text-center font-mono text-xs",
                              v.stock_quantity === 0
                                ? "text-red-400"
                                : v.stock_quantity <= v.low_stock_threshold
                                ? "text-acid"
                                : "text-bone"
                            )}
                          >
                            {v.stock_quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => updateVariantStock(p.id, v.id, v.stock_quantity + 1)}
                            className="h-7 w-7 border border-hairline text-bone hover:border-acid"
                          >
                            +
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}

        {/* Orders Tab */}
        {tab === "orders" && (
          <div className="overflow-x-auto border border-hairline bg-void">
            <table className="w-full min-w-[740px] text-left text-sm">
              <thead className="border-b border-hairline font-tech-meta text-[10px] text-mist">
                <tr>
                  <th className="p-4">Reference</th>
                  <th className="p-4">Client</th>
                  <th className="p-4">Total</th>
                  <th className="p-4">Payment</th>
                  <th className="p-4">Fulfillment Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-hairline">
                {orders.map((ord) => (
                  <tr key={ord.id}>
                    <td className="p-4 font-mono text-xs text-bone">{ord.order_reference}</td>
                    <td className="p-4 text-xs text-silver">
                      {ord.shipping_address.full_name}
                      <p className="font-mono text-[10px] text-mist">{ord.email}</p>
                    </td>
                    <td className="p-4 font-mono text-xs text-bone">{formatPrice(ord.total_cents)}</td>
                    <td className="p-4 font-tech-meta text-[9px] text-acid">{ord.payment_status}</td>
                    <td className="p-4">
                      <select
                        value={ord.status}
                        onChange={(e) => {
                          updateOrderStatus(ord.id, e.target.value as OrderStatus);
                          pushToast("Order updated", `${ord.order_reference} → ${e.target.value}`);
                        }}
                        className="border border-hairline bg-obsidian px-3 py-1.5 font-tech-meta text-[10px] text-bone focus:border-acid focus:outline-none"
                      >
                        {ORDER_STATUSES.map((st) => (
                          <option key={st} value={st}>{st}</option>
                        ))}
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Customers Tab */}
        {tab === "customers" && (
          <div className="overflow-x-auto border border-hairline bg-void">
            <table className="w-full min-w-[540px] text-left text-sm">
              <thead className="border-b border-hairline font-tech-meta text-[10px] text-mist">
                <tr>
                  <th className="p-4">Name</th>
                  <th className="p-4">Email</th>
                  <th className="p-4">Orders</th>
                  <th className="p-4">Total Value</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-hairline">
                {customers.map((c) => (
                  <tr key={c.email}>
                    <td className="p-4 text-bone">{c.name}</td>
                    <td className="p-4 font-mono text-xs text-mist">{c.email}</td>
                    <td className="p-4 font-mono text-xs text-bone">{c.orders}</td>
                    <td className="p-4 font-mono text-xs text-acid">{formatPrice(c.spent)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Campaigns & Collections Tab */}
        {tab === "campaigns" && (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {SEED_CAMPAIGNS.map((cmp) => (
              <div key={cmp.id} className="overflow-hidden border border-hairline bg-void">
                <img src={cmp.hero_image} alt={cmp.title} className="h-48 w-full object-cover" />
                <div className="p-5">
                  <p className="font-tech-meta text-[10px] text-acid">{cmp.season}</p>
                  <h3 className="mt-1 font-display text-xl uppercase text-bone">{cmp.title}</h3>
                  <p className="mt-2 text-xs text-silver/75">{cmp.location}</p>
                  <Link href={`/campaigns/${cmp.slug}`} className="mt-4 inline-block font-tech-meta text-[10px] text-bone underline hover:text-acid">
                    Open Campaign →
                  </Link>
                </div>
              </div>
            ))}
            {SEED_COLLECTIONS.slice(0, 2).map((col) => (
              <div key={col.id} className="border border-hairline bg-void p-6">
                <p className="font-tech-meta text-[10px] text-mist">COLLECTION / {col.season}</p>
                <h3 className="mt-2 font-display text-xl uppercase text-bone">{col.name}</h3>
                <p className="mt-2 text-xs text-silver/80">{col.description}</p>
                <Link href={`/shop/collections/${col.slug}`} className="mt-4 inline-block font-tech-meta text-[10px] text-acid hover:underline">
                  View Collection →
                </Link>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
