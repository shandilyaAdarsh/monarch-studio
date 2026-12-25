"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { X, Heart, ArrowUpRight, Box } from "lucide-react";
import { useMonarchStore } from "@/lib/store";
import { cn, formatPrice } from "@/lib/utils";

export default function QuickViewModal() {
  const quickViewProductId = useMonarchStore((s) => s.quickViewProductId);
  const setQuickViewProductId = useMonarchStore((s) => s.setQuickViewProductId);
  const catalogProducts = useMonarchStore((s) => s.catalogProducts);
  const addToCart = useMonarchStore((s) => s.addToCart);
  const wishlist = useMonarchStore((s) => s.wishlist);
  const toggleWishlist = useMonarchStore((s) => s.toggleWishlist);

  const product = catalogProducts.find((p) => p.id === quickViewProductId);
  const [selectedColor, setSelectedColor] = useState<string>("");
  const [selectedVariantId, setSelectedVariantId] = useState<string>("");

  useEffect(() => {
    if (!product) return;
    const firstAvail =
      product.variants.find((v) => v.stock_quantity > 0) || product.variants[0];
    if (firstAvail) {
      setSelectedColor(firstAvail.color_name);
      setSelectedVariantId(firstAvail.id);
    }
  }, [product]);

  const colors = product
    ? Array.from(
        new Map(product.variants.map((v) => [v.color_name, v.color_hex])).entries()
      )
    : [];

  const colorVariants = product
    ? product.variants.filter((v) => v.color_name === selectedColor)
    : [];

  const activeVariant = product?.variants.find((v) => v.id === selectedVariantId);
  const isWished = product ? wishlist.includes(product.id) : false;

  return (
    <AnimatePresence>
      {product && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={() => setQuickViewProductId(null)}
          className="fixed inset-0 z-[90] flex items-center justify-center bg-obsidian/80 p-4 backdrop-blur-md"
        >
          <motion.div
            role="dialog"
            aria-label={`Quick view: ${product.name}`}
            initial={{ y: 28, opacity: 0, scale: 0.97 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: 20, opacity: 0, scale: 0.97 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="relative grid w-full max-w-4xl grid-cols-1 overflow-hidden border border-hairline bg-void md:grid-cols-2"
          >
            <button
              type="button"
              onClick={() => setQuickViewProductId(null)}
              aria-label="Close quick view"
              className="absolute top-4 right-4 z-10 flex h-9 w-9 items-center justify-center border border-hairline bg-obsidian/80 text-bone transition-colors hover:border-acid hover:text-acid"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="relative aspect-[4/5] bg-charcoal md:aspect-auto">
              <img
                src={product.images[0]?.url}
                alt={product.name}
                className="h-full w-full object-cover"
              />
              {product.has_3d_viewer && (
                <span className="absolute bottom-3 left-3 inline-flex items-center gap-1.5 border border-acid/60 bg-obsidian/85 px-2.5 py-1 font-tech-meta text-[10px] text-acid">
                  <Box className="h-3 w-3" /> 3D View Available
                </span>
              )}
            </div>

            <div className="flex flex-col justify-between p-6 lg:p-8">
              <div>
                <div className="flex items-center gap-3 font-tech-meta text-[10px] text-mist">
                  <span>{product.category}</span>
                  <span>/</span>
                  <span className="text-acid">Concept Edition</span>
                </div>
                <h3 className="mt-2 font-display text-2xl uppercase text-bone lg:text-3xl">
                  {product.name}
                </h3>
                <p className="mt-1 font-mono text-lg text-bone">
                  {formatPrice(product.price_cents)}
                </p>
                <p className="mt-4 text-sm leading-relaxed text-silver/80">
                  {product.description}
                </p>

                {/* Color Selection */}
                <div className="mt-6">
                  <p className="mb-2 font-tech-meta text-[10px] text-mist">
                    Color — <span className="text-bone">{selectedColor}</span>
                  </p>
                  <div className="flex gap-2">
                    {colors.map(([name, hex]) => (
                      <button
                        key={name}
                        type="button"
                        onClick={() => {
                          setSelectedColor(name);
                          const first = product.variants.find(
                            (v) => v.color_name === name && v.stock_quantity > 0
                          ) || product.variants.find((v) => v.color_name === name);
                          if (first) setSelectedVariantId(first.id);
                        }}
                        className={cn(
                          "flex h-8 w-8 items-center justify-center border",
                          selectedColor === name ? "border-acid" : "border-hairline"
                        )}
                        aria-label={name}
                      >
                        <span className="h-5 w-5" style={{ backgroundColor: hex }} />
                      </button>
                    ))}
                  </div>
                </div>

                {/* Size Selection */}
                <div className="mt-5">
                  <p className="mb-2 font-tech-meta text-[10px] text-mist">Size</p>
                  <div className="flex flex-wrap gap-1.5">
                    {colorVariants.map((v) => {
                      const out = v.stock_quantity === 0;
                      return (
                        <button
                          key={v.id}
                          type="button"
                          disabled={out}
                          onClick={() => setSelectedVariantId(v.id)}
                          className={cn(
                            "min-w-[44px] border px-3 py-2 font-mono text-xs transition-colors",
                            selectedVariantId === v.id
                              ? "border-acid bg-acid text-obsidian"
                              : out
                              ? "cursor-not-allowed border-hairline/40 text-mist/40 line-through"
                              : "border-hairline text-bone hover:border-bone"
                          )}
                        >
                          {v.size}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              <div className="mt-8 space-y-3">
                <div className="flex gap-2">
                  <button
                    type="button"
                    disabled={!activeVariant || activeVariant.stock_quantity === 0}
                    onClick={() => {
                      addToCart(product, selectedVariantId, 1);
                      setQuickViewProductId(null);
                    }}
                    className="flex-1 bg-acid px-5 py-3.5 font-tech-meta font-semibold text-obsidian transition-colors hover:bg-bone disabled:cursor-not-allowed disabled:bg-graphite disabled:text-mist"
                  >
                    {activeVariant?.stock_quantity === 0 ? "Sold Out" : "Add to Bag"}
                  </button>
                  <button
                    type="button"
                    onClick={() => toggleWishlist(product.id, product.name)}
                    aria-label="Toggle wishlist"
                    className={cn(
                      "flex h-12 w-12 items-center justify-center border transition-colors",
                      isWished
                        ? "border-acid bg-acid text-obsidian"
                        : "border-hairline text-bone hover:border-bone"
                    )}
                  >
                    <Heart className={cn("h-4 w-4", isWished && "fill-current")} />
                  </button>
                </div>

                <Link
                  href={`/product/${product.slug}`}
                  onClick={() => setQuickViewProductId(null)}
                  className="flex items-center justify-center gap-1.5 border border-hairline py-2.5 font-tech-meta text-bone/85 transition-colors hover:border-bone hover:text-bone"
                >
                  View Full Details <ArrowUpRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
