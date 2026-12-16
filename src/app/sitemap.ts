import type { MetadataRoute } from "next";
import { SEED_OCCASIONS } from "@/data/seed";
import { listProducts } from "@/lib/store";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
  const products = await listProducts();

  const staticRoutes = [
    "",
    "/candles",
    "/bouquets",
    "/occasions",
    "/combos",
    "/table-decor",
    "/custom-orders",
    "/our-story",
    "/stores",
    "/faq",
    "/contact",
    "/orders",
    "/legal/privacy",
    "/legal/terms",
    "/legal/refund",
    "/legal/shipping",
    "/legal/payment",
    "/legal/cookies",
  ].map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: new Date(),
    changeFrequency: "weekly" as const,
    priority: route === "" ? 1.0 : 0.8,
  }));

  const occasionRoutes = SEED_OCCASIONS.map((o) => ({
    url: `${baseUrl}/occasions/${o.slug}`,
    lastModified: new Date(),
    changeFrequency: "weekly" as const,
    priority: 0.75,
  }));

  const productRoutes = products
    .filter((p) => p.kind === "candle" || p.kind === "bouquet")
    .map((p) => ({
      url: `${baseUrl}/${p.kind === "candle" ? "candles" : "bouquets"}/${p.slug}`,
      lastModified: new Date(p.createdAt),
      changeFrequency: "weekly" as const,
      priority: 0.85,
    }));

  return [...staticRoutes, ...occasionRoutes, ...productRoutes];
}
