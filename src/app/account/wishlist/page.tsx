"use client";

import React from "react";
import Link from "next/link";
import AccountShell from "@/components/account/AccountShell";
import ProductCard from "@/components/shop/ProductCard";
import { useMonarchStore } from "@/lib/store";

export default function WishlistPage() {
  const wishlist = useMonarchStore((s) => s.wishlist);
  const catalogProducts = useMonarchStore((s) => s.catalogProducts);
  const savedProducts = catalogProducts.filter((p) => wishlist.includes(p.id));

  return (
    <AccountShell>
      <div>
        <p className="mb-6 font-tech-meta text-acid">
          SAVED SILHOUETTES ({savedProducts.length})
        </p>
        {savedProducts.length === 0 ? (
          <div className="border border-hairline bg-void p-12 text-center">
            <p className="font-display text-2xl uppercase text-bone">Wishlist is empty</p>
            <p className="mt-2 text-sm text-mist">Save garments while browsing the archive.</p>
            <Link
              href="/shop"
              className="mt-6 inline-block bg-acid px-6 py-3 font-tech-meta font-semibold text-obsidian hover:bg-bone"
            >
              Browse Shop
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {savedProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </div>
    </AccountShell>
  );
}
