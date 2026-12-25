import React, { Suspense } from "react";
import ShopCatalogClient from "@/components/shop/ShopCatalogClient";

export const metadata = {
  title: "Shop All Garments",
  description: "Explore the complete MONARCH STUDIO AW 2026 concept collection.",
};

export default function ShopPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-obsidian pt-32 text-center font-tech-meta text-mist">Loading archive...</div>}>
      <ShopCatalogClient
        eyebrow="ARCHIVE / COMPLETE CATALOGUE"
        title="ALL GARMENTS"
        description="Architectural outerwear, heavyweight core jersey, and sculptural chrome objects. Clearly labeled concept pieces and preview pricing."
      />
    </Suspense>
  );
}
