import React, { Suspense } from "react";
import { notFound } from "next/navigation";
import ShopCatalogClient from "@/components/shop/ShopCatalogClient";
import { getAllCollections, getCollectionBySlug } from "@/lib/repository";

export function generateStaticParams() {
  return getAllCollections().map((c) => ({ slug: c.slug }));
}

export default async function CollectionPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const collection = getCollectionBySlug(slug);
  if (!collection) notFound();

  return (
    <Suspense fallback={<div className="min-h-screen bg-obsidian pt-32 text-center font-tech-meta text-mist">Loading collection...</div>}>
      <ShopCatalogClient
        eyebrow={`COLLECTION / ${collection.season}`}
        title={collection.name}
        description={collection.description}
        collectionSlug={collection.slug}
        collection={collection}
      />
    </Suspense>
  );
}
