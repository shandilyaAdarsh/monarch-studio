"use client";

import React, { useMemo, useState, useEffect } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { SlidersHorizontal, X, Search } from "lucide-react";
import { useMonarchStore } from "@/lib/store";
import { ALL_COLORS, ALL_SIZES, CATEGORIES, filterProducts } from "@/lib/repository";
import type { Collection } from "@/lib/types";
import ProductCard from "./ProductCard";
import { cn } from "@/lib/utils";

interface ShopCatalogClientProps {
  title: string;
  eyebrow: string;
  description: string;
  newArrivalsOnly?: boolean;
  collectionSlug?: string;
  collection?: Collection;
}

export default function ShopCatalogClient({
  title,
  eyebrow,
  description,
  newArrivalsOnly = false,
  collectionSlug,
  collection,
}: ShopCatalogClientProps) {
  const searchParams = useSearchParams();
  const initialQuery = searchParams.get("q") || "";

  const catalogProducts = useMonarchStore((s) => s.catalogProducts);
  const recentlyViewed = useMonarchStore((s) => s.recentlyViewed);

  const [category, setCategory] = useState<string>("All");
  const [size, setSize] = useState<string>("All");
  const [color, setColor] = useState<string>("All");
  const [maxPrice, setMaxPrice] = useState<number>(1000);
  const [sort, setSort] = useState<"featured" | "newest" | "price-asc" | "price-desc">("featured");
  const [search, setSearch] = useState<string>(initialQuery);
  const [filtersOpen, setFiltersOpen] = useState(false);

  useEffect(() => {
    const q = searchParams.get("q");
    if (q !== null) setSearch(q);
  }, [searchParams]);

  const filtered = useMemo(
    () =>
      filterProducts(catalogProducts, {
        category,
        size,
        color,
        maxPrice,
        search,
        sort,
        newArrivalsOnly,
        collectionSlug,
      }),
    [catalogProducts, category, size, color, maxPrice, search, sort, newArrivalsOnly, collectionSlug]
  );

  const recentProducts = useMemo(
    () =>
      recentlyViewed
        .map((id) => catalogProducts.find((p) => p.id === id))
        .filter((p): p is NonNullable<typeof p> => Boolean(p))
        .slice(0, 4),
    [recentlyViewed, catalogProducts]
  );

  const resetFilters = () => {
    setCategory("All");
    setSize("All");
    setColor("All");
    setMaxPrice(1000);
    setSearch("");
    setSort("featured");
  };

  const hasActiveFilters =
    category !== "All" || size !== "All" || color !== "All" || maxPrice < 1000 || search.trim().length > 0;

  return (
    <div className="min-h-screen bg-obsidian pt-24 pb-24 lg:pt-28">
      {/* Collection / Catalogue Header */}
      <section className="mx-auto max-w-[1680px] border-b border-hairline px-4 pb-12 sm:px-6 lg:px-10">
        {collection && (
          <div className="mb-8 aspect-[21/7] overflow-hidden border border-hairline bg-charcoal">
            <img
              src={collection.hero_image}
              alt={collection.name}
              className="h-full w-full object-cover opacity-80 grayscale-[20%]"
            />
          </div>
        )}
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div>
            <p className="font-tech-meta text-acid">{eyebrow}</p>
            <h1 className="mt-2 font-editorial-display text-4xl uppercase text-bone sm:text-6xl lg:text-7xl">
              {title}
            </h1>
            <p className="mt-4 max-w-xl text-sm leading-relaxed text-silver/80 sm:text-base">
              {description}
            </p>
          </div>
          <div className="flex flex-col items-start gap-2 font-tech-meta text-[10px] text-mist lg:items-end">
            <span className="border border-hairline px-3 py-1.5 text-bone">
              {filtered.length} {filtered.length === 1 ? "GARMENT" : "GARMENTS"}
            </span>
            <span>CONCEPT PRICING · PREVIEW CATALOGUE</span>
          </div>
        </div>
      </section>

      {/* Toolbar */}
      <section className="sticky top-16 z-30 border-b border-hairline bg-obsidian/92 backdrop-blur-xl lg:top-[72px]">
        <div className="mx-auto flex max-w-[1680px] flex-col gap-3 px-4 py-3.5 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:px-10">
          {/* Category Pills with right-edge scroll fade on mobile */}
          <div className="scroll-rail-fade flex items-center gap-1.5 overflow-x-auto pr-8 pb-0.5 lg:pr-0">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={cn(
                  "shrink-0 border px-3.5 py-2 font-tech-meta text-[10px] transition-colors",
                  category === cat
                    ? "border-acid bg-acid text-obsidian"
                    : "border-hairline text-bone/80 hover:border-bone hover:text-bone"
                )}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Search + Filters + Sort (clean stacked row on mobile!) */}
          <div className="flex w-full flex-col gap-2 sm:flex-row sm:items-center lg:w-auto">
            <div className="relative w-full sm:w-56">
              <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-mist" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search silhouettes..."
                aria-label="Search catalogue"
                className="w-full border border-hairline bg-void py-2.5 pr-3 pl-9 font-mono text-xs text-bone placeholder:text-mist focus:border-acid focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-2 sm:flex">
              <button
                type="button"
                onClick={() => setFiltersOpen((v) => !v)}
                className={cn(
                  "flex shrink-0 items-center justify-center gap-2 border px-3.5 py-2.5 font-tech-meta text-[10px] transition-colors",
                  filtersOpen || hasActiveFilters
                    ? "border-acid text-acid"
                    : "border-hairline text-bone hover:border-bone"
                )}
              >
                <SlidersHorizontal className="h-3.5 w-3.5" /> Filters
              </button>

              <select
                value={sort}
                onChange={(e) => setSort(e.target.value as typeof sort)}
                aria-label="Sort products"
                className="shrink-0 border border-hairline bg-void px-3 py-2.5 font-tech-meta text-[10px] text-bone focus:border-acid focus:outline-none"
              >
                <option value="featured">Featured</option>
                <option value="newest">Newest</option>
                <option value="price-asc">Price: Low → High</option>
                <option value="price-desc">Price: High → Low</option>
              </select>
            </div>
          </div>
        </div>

        {/* Expanded Filter Panel */}
        {filtersOpen && (
          <div className="border-t border-hairline bg-void">
            <div className="mx-auto grid max-w-[1680px] grid-cols-1 gap-6 px-4 py-6 sm:grid-cols-3 sm:px-6 lg:px-10">
              <div>
                <p className="mb-2.5 font-tech-meta text-[10px] text-mist">Size</p>
                <div className="flex flex-wrap gap-1.5">
                  {ALL_SIZES.map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => setSize(s)}
                      className={cn(
                        "border px-2.5 py-1 font-mono text-[10px]",
                        size === s
                          ? "border-acid bg-acid text-obsidian"
                          : "border-hairline text-bone/80 hover:border-bone"
                      )}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <p className="mb-2.5 font-tech-meta text-[10px] text-mist">Colorway</p>
                <div className="flex flex-wrap gap-1.5">
                  {ALL_COLORS.map((c) => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => setColor(c)}
                      className={cn(
                        "border px-2.5 py-1 font-mono text-[10px]",
                        color === c
                          ? "border-acid bg-acid text-obsidian"
                          : "border-hairline text-bone/80 hover:border-bone"
                      )}
                    >
                      {c}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex flex-col justify-between gap-4">
                <div>
                  <div className="mb-2 flex justify-between font-tech-meta text-[10px]">
                    <span className="text-mist">Max Price</span>
                    <span className="text-acid">${maxPrice}</span>
                  </div>
                  <input
                    type="range"
                    min={100}
                    max={1000}
                    step={25}
                    value={maxPrice}
                    onChange={(e) => setMaxPrice(Number(e.target.value))}
                    className="w-full accent-[#c8ff00]"
                  />
                </div>
                {hasActiveFilters && (
                  <button
                    type="button"
                    onClick={resetFilters}
                    className="inline-flex w-fit items-center gap-1.5 font-tech-meta text-[10px] text-acid hover:text-bone"
                  >
                    <X className="h-3 w-3" /> Reset All Filters
                  </button>
                )}
              </div>
            </div>
          </div>
        )}
      </section>

      {/* Product Grid */}
      <section className="mx-auto max-w-[1680px] px-4 pt-12 sm:px-6 lg:px-10">
        {filtered.length === 0 ? (
          <div className="border border-hairline bg-void px-6 py-24 text-center">
            <p className="font-display text-3xl uppercase text-bone">No matching silhouettes</p>
            <p className="mt-2 text-sm text-mist">Adjust your active filters or search terms.</p>
            <button
              type="button"
              onClick={resetFilters}
              className="mt-6 bg-acid px-6 py-3 font-tech-meta font-semibold text-obsidian hover:bg-bone"
            >
              Clear Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {filtered.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}

        {/* Recently Viewed */}
        {recentProducts.length > 0 && (
          <div className="mt-24 border-t border-hairline pt-12">
            <div className="mb-8 flex items-center justify-between">
              <p className="font-tech-meta text-acid">RECENTLY VIEWED</p>
              <Link href="/shop" className="font-tech-meta text-mist hover:text-bone">
                Full Archive
              </Link>
            </div>
            <div className="grid grid-cols-2 gap-6 lg:grid-cols-4">
              {recentProducts.map((product) => (
                <ProductCard key={product.id} product={product} showQuickAdd={false} />
              ))}
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
