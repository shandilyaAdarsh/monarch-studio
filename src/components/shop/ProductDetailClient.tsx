"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import { AnimatePresence, motion } from "motion/react";
import {
  Heart,
  Minus,
  Plus,
  ChevronDown,
  Box,
  Image as ImageIcon,
  ZoomIn,
  X,
  ArrowLeft,
  ShieldCheck,
  Truck,
} from "lucide-react";
import type { Product } from "@/lib/types";
import { useMonarchStore } from "@/lib/store";
import ProductCard from "./ProductCard";
import { cn, formatPrice } from "@/lib/utils";

const ProductViewer3D = dynamic(() => import("@/components/three/ProductViewer3D"), {
  ssr: false,
  loading: () => (
    <div className="flex h-[540px] items-center justify-center border border-hairline bg-void">
      <p className="font-tech-meta text-mist">Loading interactive 3D study...</p>
    </div>
  ),
});

interface ProductDetailClientProps {
  product: Product;
  related: Product[];
}

export default function ProductDetailClient({ product: initialProduct, related }: ProductDetailClientProps) {
  const catalogProducts = useMonarchStore((s) => s.catalogProducts);
  const product = catalogProducts.find((p) => p.id === initialProduct.id) || initialProduct;

  const addToCart = useMonarchStore((s) => s.addToCart);
  const wishlist = useMonarchStore((s) => s.wishlist);
  const toggleWishlist = useMonarchStore((s) => s.toggleWishlist);
  const recordView = useMonarchStore((s) => s.recordView);

  const [viewMode, setViewMode] = useState<"gallery" | "3d">("gallery");
  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [zoomOpen, setZoomOpen] = useState(false);
  const [qty, setQty] = useState(1);
  const [openAccordion, setOpenAccordion] = useState<string>("details");

  const firstAvail =
    product.variants.find((v) => v.stock_quantity > 0) || product.variants[0];
  const [selectedColor, setSelectedColor] = useState(firstAvail?.color_name || "");
  const [selectedVariantId, setSelectedVariantId] = useState(firstAvail?.id || "");

  useEffect(() => {
    recordView(product.id);
  }, [product.id, recordView]);

  const colors = Array.from(
    new Map(product.variants.map((v) => [v.color_name, v.color_hex])).entries()
  );
  const colorVariants = product.variants.filter((v) => v.color_name === selectedColor);
  const activeVariant = product.variants.find((v) => v.id === selectedVariantId);
  const isWished = wishlist.includes(product.id);
  const activeImage = product.images[activeImageIdx] || product.images[0];

  const stockLabel =
    !activeVariant || activeVariant.stock_quantity === 0
      ? "Out of Stock"
      : activeVariant.stock_quantity <= activeVariant.low_stock_threshold
      ? `Low Stock (${activeVariant.stock_quantity} left)`
      : `In Stock (${activeVariant.stock_quantity} available)`;

  const accordions = [
    { id: "details", title: "Material & Construction", body: `${product.material}\n\n${product.origin}` },
    { id: "fit", title: "Fit & Sizing Notes", body: product.fit_notes },
    { id: "care", title: "Care Instructions", body: product.care_notes },
    {
      id: "shipping",
      title: "Shipping & Returns",
      body: "Complimentary express shipping on orders over $400. Standard international dispatch takes 3–6 business days. Unworn items with studio tags may be returned within 14 days of delivery.",
    },
  ];

  return (
    <div className="min-h-screen bg-obsidian pt-24 pb-24 lg:pt-28">
      <div className="mx-auto max-w-[1680px] px-4 sm:px-6 lg:px-10">
        {/* Breadcrumb */}
        <div className="mb-8 flex items-center justify-between border-b border-hairline pb-4 font-tech-meta text-[10px] text-mist">
          <Link href="/shop" className="inline-flex items-center gap-2 hover:text-acid">
            <ArrowLeft className="h-3.5 w-3.5" /> Back to Shop
          </Link>
          <span>
            {product.category} / {product.sku}
          </span>
        </div>

        {/* Main Split */}
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-14">
          {/* Left: Gallery / 3D Viewer */}
          <div className="lg:col-span-7">
            {/* Mode Switcher */}
            {product.has_3d_viewer && (
              <div className="mb-4 flex gap-2">
                <button
                  type="button"
                  onClick={() => setViewMode("gallery")}
                  className={cn(
                    "inline-flex items-center gap-2 border px-4 py-2.5 font-tech-meta text-[10px] transition-colors",
                    viewMode === "gallery"
                      ? "border-acid bg-acid text-obsidian"
                      : "border-hairline text-bone hover:border-bone"
                  )}
                >
                  <ImageIcon className="h-3.5 w-3.5" /> Editorial Gallery
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode("3d")}
                  className={cn(
                    "inline-flex items-center gap-2 border px-4 py-2.5 font-tech-meta text-[10px] transition-colors",
                    viewMode === "3d"
                      ? "border-acid bg-acid text-obsidian"
                      : "border-hairline text-bone hover:border-bone"
                  )}
                >
                  <Box className="h-3.5 w-3.5" /> Interactive 3D Viewer
                </button>
              </div>
            )}

            {viewMode === "3d" && product.has_3d_viewer ? (
              <ProductViewer3D
                preset={product.model_preset || "carapace-shell"}
                title={`${product.sku} // ${product.name}`}
              />
            ) : (
              <div className="space-y-4">
                <div className="group relative aspect-[4/5] overflow-hidden border border-hairline bg-charcoal">
                  <AnimatePresence mode="wait">
                    <motion.img
                      key={activeImage?.url}
                      src={activeImage?.url}
                      alt={activeImage?.alt || product.name}
                      initial={{ opacity: 0.25, scale: 1.03 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0.25 }}
                      transition={{ duration: 0.35 }}
                      className="monarch-photo h-full w-full object-cover"
                    />
                  </AnimatePresence>
                  <button
                    type="button"
                    onClick={() => setZoomOpen(true)}
                    aria-label="Zoom image"
                    className="absolute right-4 bottom-4 flex items-center gap-2 border border-hairline bg-obsidian/80 px-3.5 py-2 font-tech-meta text-[10px] text-bone backdrop-blur-sm transition-colors hover:border-acid hover:text-acid"
                  >
                    <ZoomIn className="h-3.5 w-3.5" /> Zoom
                  </button>
                </div>

                {product.images.length > 1 && (
                  <div className="grid grid-cols-4 gap-3">
                    {product.images.map((img, idx) => (
                      <button
                        key={img.id}
                        type="button"
                        onClick={() => setActiveImageIdx(idx)}
                        className={cn(
                          "aspect-[4/5] overflow-hidden border bg-charcoal transition-all",
                          idx === activeImageIdx ? "border-acid" : "border-hairline opacity-65 hover:opacity-100"
                        )}
                      >
                        <img src={img.url} alt={img.alt} className="h-full w-full object-cover" />
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Right: Sticky Purchase Panel */}
          <div className="lg:col-span-5">
            <div className="lg:sticky lg:top-28">
                <div className="flex flex-wrap items-center gap-2 font-tech-meta text-[10px]">
                <span className="border border-hairline px-2.5 py-1 text-silver">
                  {product.category}
                </span>
                {product.is_new_arrival && (
                  <span className="inline-flex items-center gap-1.5 border border-bone/25 bg-void px-2.5 py-1 text-bone">
                    <span className="h-1 w-1 rounded-full bg-acid" /> New Release
                  </span>
                )}
                {product.is_concept_item && (
                  <span className="border border-acid/45 px-2.5 py-1 text-acid">
                    Concept Price
                  </span>
                )}
              </div>

              <h1 className="mt-4 font-display text-3xl uppercase leading-[0.95] text-bone sm:text-4xl lg:text-5xl">
                {product.name}
              </h1>
              <p className="mt-2 font-editorial-serif text-xl italic text-silver">
                {product.subtitle}
              </p>

              <p className="mt-5 font-mono text-2xl text-bone">
                {formatPrice(activeVariant?.price_override_cents ?? product.price_cents)}
              </p>

              <p className="mt-5 text-sm leading-relaxed text-silver/85">
                {product.description}
              </p>

              {/* Colorway Selector */}
              <div className="mt-8 border-t border-hairline pt-6">
                <p className="mb-3 font-tech-meta text-[10px] text-mist">
                  Colorway — <span className="text-bone">{selectedColor}</span>
                </p>
                <div className="flex flex-wrap gap-2.5">
                  {colors.map(([name, hex]) => (
                    <button
                      key={name}
                      type="button"
                      onClick={() => {
                        setSelectedColor(name);
                        const next =
                          product.variants.find((v) => v.color_name === name && v.stock_quantity > 0) ||
                          product.variants.find((v) => v.color_name === name);
                        if (next) {
                          setSelectedVariantId(next.id);
                          setQty(1);
                        }
                      }}
                      className={cn(
                        "flex items-center gap-2 border px-3 py-2 text-xs transition-colors",
                        selectedColor === name
                          ? "border-acid bg-charcoal text-bone"
                          : "border-hairline text-mist hover:border-bone/60 hover:text-bone"
                      )}
                    >
                      <span
                        className="h-3.5 w-3.5 border border-bone/25"
                        style={{ backgroundColor: hex }}
                      />
                      {name}
                    </button>
                  ))}
                </div>
              </div>

              {/* Size Selector */}
              <div className="mt-6">
                <div className="mb-3 flex items-center justify-between font-tech-meta text-[10px]">
                  <span className="text-mist">Select Size</span>
                  <span
                    className={cn(
                      activeVariant?.stock_quantity === 0
                        ? "text-red-400"
                        : activeVariant && activeVariant.stock_quantity <= activeVariant.low_stock_threshold
                        ? "text-acid"
                        : "text-silver"
                    )}
                  >
                    {stockLabel}
                  </span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {colorVariants.map((v) => {
                    const out = v.stock_quantity === 0;
                    return (
                      <button
                        key={v.id}
                        type="button"
                        disabled={out}
                        onClick={() => {
                          setSelectedVariantId(v.id);
                          setQty(1);
                        }}
                        className={cn(
                          "min-w-[52px] border px-4 py-2.5 font-mono text-xs transition-colors",
                          selectedVariantId === v.id
                            ? "border-acid bg-acid font-semibold text-obsidian"
                            : out
                            ? "cursor-not-allowed border-hairline/40 text-mist/35 line-through"
                            : "border-hairline text-bone hover:border-bone"
                        )}
                      >
                        {v.size}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Quantity + Add to Bag + Wishlist */}
              <div className="mt-8 flex gap-3">
                <div className="flex items-center border border-hairline bg-void">
                  <button
                    type="button"
                    aria-label="Decrease quantity"
                    onClick={() => setQty((q) => Math.max(1, q - 1))}
                    className="flex h-12 w-10 items-center justify-center text-bone hover:bg-charcoal"
                  >
                    <Minus className="h-3.5 w-3.5" />
                  </button>
                  <span className="w-10 text-center font-mono text-sm text-bone">{qty}</span>
                  <button
                    type="button"
                    aria-label="Increase quantity"
                    onClick={() =>
                      setQty((q) => Math.min(activeVariant?.stock_quantity || 1, q + 1))
                    }
                    className="flex h-12 w-10 items-center justify-center text-bone hover:bg-charcoal"
                  >
                    <Plus className="h-3.5 w-3.5" />
                  </button>
                </div>

                <button
                  type="button"
                  disabled={!activeVariant || activeVariant.stock_quantity === 0}
                  onClick={() => addToCart(product, selectedVariantId, qty)}
                  className="flex-1 bg-acid px-6 py-3.5 font-tech-meta font-semibold text-obsidian transition-colors hover:bg-bone disabled:cursor-not-allowed disabled:bg-graphite disabled:text-mist"
                >
                  {activeVariant?.stock_quantity === 0
                    ? "Sold Out"
                    : `Add to Bag — ${formatPrice((activeVariant?.price_override_cents ?? product.price_cents) * qty)}`}
                </button>

                <button
                  type="button"
                  onClick={() => toggleWishlist(product.id, product.name)}
                  aria-label="Toggle wishlist"
                  className={cn(
                    "flex h-12 w-12 shrink-0 items-center justify-center border transition-colors",
                    isWished
                      ? "border-acid bg-acid text-obsidian"
                      : "border-hairline text-bone hover:border-acid hover:text-acid"
                  )}
                >
                  <Heart className={cn("h-4 w-4", isWished && "fill-current")} />
                </button>
              </div>

              {/* Trust Strip */}
              <div className="mt-6 grid grid-cols-2 gap-3 border-y border-hairline py-4 font-tech-meta text-[9px] text-silver/80">
                <div className="flex items-center gap-2">
                  <Truck className="h-3.5 w-3.5 text-acid" />
                  <span>Free courier over $400</span>
                </div>
                <div className="flex items-center gap-2">
                  <ShieldCheck className="h-3.5 w-3.5 text-acid" />
                  <span>14-day studio returns</span>
                </div>
              </div>

              {/* Accordions */}
              <div className="divide-y divide-hairline border-b border-hairline">
                {accordions.map((acc) => {
                  const open = openAccordion === acc.id;
                  return (
                    <div key={acc.id}>
                      <button
                        type="button"
                        onClick={() => setOpenAccordion(open ? "" : acc.id)}
                        className="flex w-full items-center justify-between py-4 text-left font-tech-meta text-[11px] text-bone hover:text-acid"
                      >
                        <span>{acc.title}</span>
                        <ChevronDown
                          className={cn(
                            "h-4 w-4 transition-transform duration-300",
                            open && "rotate-180 text-acid"
                          )}
                        />
                      </button>
                      <AnimatePresence initial={false}>
                        {open && (
                          <motion.div
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: "auto", opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            transition={{ duration: 0.28 }}
                            className="overflow-hidden"
                          >
                            <p className="whitespace-pre-line pb-5 text-sm leading-relaxed text-silver/80">
                              {acc.body}
                            </p>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {/* Related Products */}
        {related.length > 0 && (
          <section className="mt-28 border-t border-hairline pt-16">
            <div className="mb-10 flex items-end justify-between">
              <div>
                <p className="font-tech-meta text-acid">PAIR WITH</p>
                <h2 className="mt-2 font-display text-3xl uppercase text-bone sm:text-4xl">
                  Related Silhouettes
                </h2>
              </div>
              <Link href="/shop" className="editorial-link font-tech-meta text-mist hover:text-bone">
                Shop All
              </Link>
            </div>
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {related.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          </section>
        )}
      </div>

      {/* Fullscreen Zoom Modal */}
      <AnimatePresence>
        {zoomOpen && activeImage && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setZoomOpen(false)}
            className="fixed inset-0 z-[100] flex items-center justify-center bg-obsidian/95 p-6 backdrop-blur-xl"
          >
            <button
              type="button"
              onClick={() => setZoomOpen(false)}
              aria-label="Close zoom"
              className="absolute top-6 right-6 flex h-10 w-10 items-center justify-center border border-hairline text-bone hover:border-acid hover:text-acid"
            >
              <X className="h-5 w-5" />
            </button>
            <img
              src={activeImage.url}
              alt={activeImage.alt}
              className="max-h-[90vh] max-w-[90vw] object-contain"
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
