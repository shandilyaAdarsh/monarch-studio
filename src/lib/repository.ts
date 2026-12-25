import { SEED_CAMPAIGNS, SEED_COLLECTIONS, SEED_JOURNAL, SEED_PRODUCTS } from "./seed-data";
import type { Campaign, Collection, JournalArticle, Product, ProductFilterOptions } from "./types";

export function filterProducts(
  products: Product[],
  options: ProductFilterOptions = {}
): Product[] {
  let result = products.filter((p) => p.active);

  if (options.newArrivalsOnly) {
    result = result.filter((p) => p.is_new_arrival);
  }
  if (options.collectionSlug) {
    result = result.filter((p) => p.collection_slugs.includes(options.collectionSlug!));
  }
  if (options.category && options.category !== "All") {
    result = result.filter(
      (p) => p.category.toLowerCase() === options.category!.toLowerCase()
    );
  }
  if (options.size && options.size !== "All") {
    result = result.filter((p) =>
      p.variants.some((v) => v.size === options.size && v.stock_quantity > 0)
    );
  }
  if (options.color && options.color !== "All") {
    result = result.filter((p) =>
      p.variants.some((v) =>
        v.color_name.toLowerCase().includes(options.color!.toLowerCase())
      )
    );
  }
  if (typeof options.minPrice === "number") {
    result = result.filter((p) => p.price_cents >= options.minPrice! * 100);
  }
  if (typeof options.maxPrice === "number") {
    result = result.filter((p) => p.price_cents <= options.maxPrice! * 100);
  }
  if (options.search && options.search.trim().length > 0) {
    const q = options.search.trim().toLowerCase();
    result = result.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.subtitle.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.tags.some((t) => t.toLowerCase().includes(q))
    );
  }

  switch (options.sort) {
    case "price-asc":
      result = [...result].sort((a, b) => a.price_cents - b.price_cents);
      break;
    case "price-desc":
      result = [...result].sort((a, b) => b.price_cents - a.price_cents);
      break;
    case "newest":
      result = [...result].sort(
        (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
      );
      break;
    default:
      result = [...result].sort((a, b) => Number(b.is_featured) - Number(a.is_featured));
  }

  return result;
}

export function getAllProducts(): Product[] {
  return SEED_PRODUCTS;
}

export function getProductBySlug(slug: string): Product | undefined {
  return SEED_PRODUCTS.find((p) => p.slug === slug);
}

export function getRelatedProducts(product: Product, limit = 4): Product[] {
  return SEED_PRODUCTS.filter(
    (p) =>
      p.id !== product.id &&
      (p.category === product.category ||
        p.collection_slugs.some((c) => product.collection_slugs.includes(c)))
  ).slice(0, limit);
}

export function getAllCollections(): Collection[] {
  return SEED_COLLECTIONS;
}

export function getCollectionBySlug(slug: string): Collection | undefined {
  return SEED_COLLECTIONS.find((c) => c.slug === slug);
}

export function getAllCampaigns(): Campaign[] {
  return SEED_CAMPAIGNS;
}

export function getCampaignBySlug(slug: string): Campaign | undefined {
  return SEED_CAMPAIGNS.find((c) => c.slug === slug);
}

export function getAllJournalArticles(): JournalArticle[] {
  return SEED_JOURNAL;
}

export function getJournalBySlug(slug: string): JournalArticle | undefined {
  return SEED_JOURNAL.find((a) => a.slug === slug);
}

export const CATEGORIES = ["All", "Outerwear", "Tops", "Knitwear", "Bottoms", "Footwear", "Accessories"] as const;
export const ALL_SIZES = ["All", "XS", "S", "M", "L", "XL", "28", "30", "32", "34", "40", "41", "42", "43", "44", "OS"] as const;
export const ALL_COLORS = ["All", "Obsidian", "Charcoal", "Warm Bone", "Liquid Silver", "Acid Pulse"] as const;
