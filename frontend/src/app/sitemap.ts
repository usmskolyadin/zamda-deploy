import type { MetadataRoute } from "next";
import type { PaginatedResponse } from "@/src/entities/advertisment/model/types";
import { apiFetch } from "@/src/shared/api/base";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL?.trim() || "https://zamda.com";
const fetchOptions = { cache: "no-store" } as const;

type CategoryEntry = { slug: string; updated_at?: string };
type AdEntry = {
  slug: string;
  category_slug: string;
  subcategory: string;
  updated_at?: string;
  updatedAt?: string;
};

async function fetchAllPages<T>(endpoint: string): Promise<T[]> {
  const results: T[] = [];
  let query = "";
  const visited = new Set<string>();

  while (!visited.has(query)) {
    visited.add(query);
    const page = await apiFetch<PaginatedResponse<T>>(endpoint + query, fetchOptions);
    results.push(...page.results);
    if (!page.next) return results;

    // The API can emit HTTP pagination links behind the HTTPS proxy.
    query = new URL(page.next, SITE_URL).search;
  }

  throw new Error(`Repeated pagination link for ${endpoint}`);
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [categories, ads] = await Promise.all([
    fetchAllPages<CategoryEntry>("/api/categories/"),
    fetchAllPages<AdEntry>("/api/ads/"),
  ]);

  const staticRoutes = ["/", "/about", "/terms", "/help", "/policy"].map(path => ({
    url: new URL(path, SITE_URL).href,
    changeFrequency: "monthly" as const,
    priority: 0.8,
  }));

  const categoryRoutes = categories.map(category => ({
    url: new URL(`/${encodeURIComponent(category.slug)}`, SITE_URL).href,
    lastModified: category.updated_at,
    changeFrequency: "weekly" as const,
    priority: 0.9,
  }));

  const adRoutes = ads
    .filter(ad => ad.category_slug && ad.subcategory && ad.slug)
    .map(ad => ({
      url: new URL(
        "/" + [ad.category_slug, ad.subcategory, ad.slug].map(encodeURIComponent).join("/"),
        SITE_URL,
      ).href,
      lastModified: ad.updated_at ?? ad.updatedAt,
      changeFrequency: "weekly" as const,
      priority: 0.7,
    }));

  return [...staticRoutes, ...categoryRoutes, ...adRoutes];
}
