"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Heart, Eye, Plus, Box } from "lucide-react";
import type { Product } from "@/lib/types";
import { useMonarchStore } from "@/lib/store";
import { cn, formatPrice } from "@/lib/utils";

interface ProductCardProps {
  product: Product;
  aspectClass?: string;
  showQuickAdd?: boolean;
  priority?: boolean;
}

export default function ProductCard({
  product,
  aspectClass = "aspect-[4/5]",
  showQuickAdd = true,
  priority = false,
}: ProductCardProps) {
  const [hovered, setHovered] = useState(false);
  const addToCart = useMonarchStore((s) => s.addToCart);
  const setQuickViewProductId = useMonarchStore((s) => s.setQuickViewProductId);
  const wishlist = useMonarchStore((s) => s.wishlist);
  const toggleWishlist = useMonarchStore((s) => s.toggleWishlist);
  const setCursorLabel = useMonarchStore((s) => s.setCursorLabel);

  const isWished = wishlist.includes(product.id);
  const primaryImg = product.images[0]?.url;
  const altImg = product.images[1]?.url || primaryImg;
  const uniqueSizes = Array.from(new Set(product.variants.map((v) => v.size)));
  const uniqueColors = Array.from(
    new Map(product.variants.map((v) => [v.color_name, v.color_hex])).entries()
  );
  const totalStock = product.variants.reduce((sum, v) => sum + v.stock_quantity, 0);

  return (
    <article
      className="group relative flex flex-col"
      onMouseEnter={() => {
        setHovered(true);
        setCursorLabel("VIEW");
      }}
      onMouseLeave={() => {
        setHovered(false);
        setCursorLabel(null);
      }}
    >
      {/* Image Frame */}
      <div className={cn("relative overflow-hidden border border-hairline bg-void transition-colors duration-500 group-hover:border-bone/30", aspectClass)}>
        <Link href={`/product/${product.slug}`} className="block h-full w-full">
          <img
            src={primaryImg}
            alt={product.name}
            loading={priority ? "eager" : "eager"}
            className={cn(
              "monarch-photo h-full w-full object-cover",
              hovered && altImg !== primaryImg ? "scale-105 opacity-0" : "scale-100 group-hover:scale-105"
            )}
          />
          {altImg !== primaryImg && (
            <img
              src={altImg}
              alt={`${product.name} alternate view`}
              loading="lazy"
              className={cn(
                "monarch-photo absolute inset-0 h-full w-full object-cover transition-opacity duration-700",
                hovered ? "scale-105 opacity-100" : "scale-100 opacity-0"
              )}
            />
          )}
          {/* Subtle luxury bottom vignette for crisp edge integration */}
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-obsidian/55 via-transparent to-obsidian/20" />
        </Link>

        {/* Minimalist Gallery Badges */}
        <div className="pointer-events-none absolute top-3 left-3 flex flex-wrap gap-1.5">
          {product.is_new_arrival && (
            <span className="inline-flex items-center gap-1.5 border border-bone/25 bg-obsidian/80 px-2.5 py-1 font-mono text-[9px] uppercase tracking-[0.14em] text-bone backdrop-blur-md">
              <span className="h-1 w-1 rounded-full bg-acid" /> New
            </span>
          )}
          {product.has_3d_viewer && (
            <span className="inline-flex items-center gap-1 border border-acid/45 bg-obsidian/80 px-2 py-1 font-mono text-[9px] uppercase tracking-[0.14em] text-acid backdrop-blur-md">
              <Box className="h-2.5 w-2.5" /> 3D
            </span>
          )}
        </div>

        {/* Wishlist Toggle */}
        <button
          type="button"
          onClick={() => toggleWishlist(product.id, product.name)}
          aria-label={isWished ? "Remove from wishlist" : "Add to wishlist"}
          className={cn(
            "absolute top-3 right-3 flex h-8 w-8 items-center justify-center border backdrop-blur-md transition-colors",
            isWished
              ? "border-acid/80 bg-obsidian/85 text-acid"
              : "border-bone/25 bg-obsidian/70 text-bone/80 hover:border-acid hover:text-acid"
          )}
        >
          <Heart className={cn("h-3.5 w-3.5", isWished && "fill-current")} />
        </button>

        {/* Hover Actions */}
        {showQuickAdd && (
          <div className="absolute inset-x-0 bottom-0 flex translate-y-full gap-px bg-hairline transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-y-0">
            <button
              type="button"
              onClick={() => setQuickViewProductId(product.id)}
              className="flex flex-1 items-center justify-center gap-1.5 bg-obsidian/95 py-3 font-tech-meta text-[10px] text-bone backdrop-blur-md transition-colors hover:bg-charcoal hover:text-acid"
            >
              <Eye className="h-3 w-3" /> Quick View
            </button>
            <button
              type="button"
              onClick={() => addToCart(product)}
              disabled={totalStock === 0}
              className="flex flex-1 items-center justify-center gap-1.5 bg-acid py-3 font-tech-meta text-[10px] font-semibold text-obsidian transition-colors hover:bg-bone disabled:bg-graphite disabled:text-mist"
            >
              <Plus className="h-3 w-3" /> {totalStock === 0 ? "Sold Out" : "Add Bag"}
            </button>
          </div>
        )}
      </div>

      {/* Meta Row */}
      <div className="mt-3.5 flex items-start justify-between gap-3 border-t border-hairline/70 pt-3">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <p className="font-tech-meta text-[9px] text-mist">{product.category}</p>
            <div className="flex items-center gap-1">
              {uniqueColors.slice(0, 3).map(([name, hex]) => (
                <span
                  key={name}
                  title={name}
                  className="h-2 w-2 rounded-full border border-bone/30"
                  style={{ backgroundColor: hex }}
                />
              ))}
            </div>
          </div>
          <Link
            href={`/product/${product.slug}`}
            className="mt-1 block truncate font-sans text-sm font-medium uppercase tracking-[0.03em] text-bone transition-colors hover:text-acid"
          >
            {product.name}
          </Link>
        </div>
        <span className="shrink-0 font-mono text-xs text-bone/95 sm:text-sm">
          {formatPrice(product.price_cents)}
        </span>
      </div>

      {/* Size Availability Strip */}
      <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
        {uniqueSizes.slice(0, 5).map((sz) => {
          const inStock = product.variants.some((v) => v.size === sz && v.stock_quantity > 0);
          return (
            <span
              key={sz}
              className={cn(
                "font-mono text-[9px] tracking-[0.06em]",
                inStock ? "text-silver/65" : "text-mist/30 line-through"
              )}
            >
              {sz}
            </span>
          );
        })}
      </div>
    </article>
  );
}
