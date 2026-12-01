import type { MetadataRoute } from "next";
import type { Category, Collection, Page, Product } from "@/lib/types";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
const apiUrl = process.env.NEXT_PUBLIC_API_URL ?? "http://127.0.0.1:8000/api/v1";

interface Envelope<T> {
  data: T;
  meta?: { last_page?: number };
}

async function get<T>(path: string): Promise<Envelope<T> | null> {
  try {
    const response = await fetch(`${apiUrl}${path}`, { cache: "no-store" });
    if (!response.ok) return null;
    return (await response.json()) as Envelope<T>;
  } catch {
    return null;
  }
}

async function products(): Promise<Product[]> {
  const collected: Product[] = [];
  for (let page = 1; page <= 3; page += 1) {
    const payload = await get<Product[]>(`/products?per_page=48&page=${page}`);
    if (!payload) break;
    collected.push(...payload.data);
    if (!payload.meta?.last_page || payload.meta.last_page <= page) break;
  }
  return collected;
}

function flattenCategories(categories: Category[]): Category[] {
  return categories.flatMap((category) => [category, ...flattenCategories(category.children ?? [])]);
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [productList, categoryTree, collectionList, pageList] = await Promise.all([
    products(),
    get<Category[]>("/categories"),
    get<Collection[]>("/collections"),
    get<Page[]>("/pages"),
  ]);

  const staticPaths = ["", "/shop", "/collections", "/track", "/pages/about-us", "/pages/shipping-returns", "/pages/care-guide"];
  const categories = flattenCategories(categoryTree?.data ?? []);
  const collections = collectionList?.data ?? [];
  const pages = pageList?.data ?? [];

  const entries: MetadataRoute.Sitemap = [
    ...staticPaths.map((path) => ({
      url: `${siteUrl}${path}`,
      changeFrequency: "weekly" as const,
      priority: path === "" ? 1 : 0.8,
    })),
    ...productList.map((product) => ({
      url: `${siteUrl}/products/${product.slug}`,
      changeFrequency: "weekly" as const,
      priority: 0.7,
    })),
    ...categories.map((category) => ({
      url: `${siteUrl}/categories/${category.slug}`,
      changeFrequency: "weekly" as const,
      priority: 0.6,
    })),
    ...collections.map((collection) => ({
      url: `${siteUrl}/collections/${collection.slug}`,
      changeFrequency: "weekly" as const,
      priority: 0.6,
    })),
    ...pages.map((page) => ({
      url: `${siteUrl}/pages/${page.slug}`,
      changeFrequency: "monthly" as const,
      priority: 0.4,
    })),
  ];

  const seen = new Set<string>();
  return entries.filter((entry) => {
    if (seen.has(entry.url)) return false;
    seen.add(entry.url);
    return true;
  });
}
