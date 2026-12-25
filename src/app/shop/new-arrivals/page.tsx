import React, { Suspense } from "react";
import ShopCatalogClient from "@/components/shop/ShopCatalogClient";

export const metadata = {
  title: "New Arrivals",
  description: "Latest AW 2026 concept drops from MONARCH STUDIO.",
};

export default function NewArrivalsPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-obsidian pt-32 text-center font-tech-meta text-mist">Loading new arrivals...</div>}>
      <ShopCatalogClient
        eyebrow="RELEASE / AW 2026 DROP"
        title="NEW ARRIVALS"
        description="First-run architectural silhouettes, storm outerwear, and limited Chrome Relics hardware objects."
        newArrivalsOnly
      />
    </Suspense>
  );
}
