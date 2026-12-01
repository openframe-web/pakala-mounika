import type { MetadataRoute } from "next";
import { brand } from "@/lib/brand";
import { getCategories, listProducts } from "@/lib/catalog";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [products, cats] = await Promise.all([listProducts(), getCategories()]);
  const u = (p: string) => `${brand.siteUrl}${p}`;
  return [
    { url: u("/"), changeFrequency: "weekly", priority: 1 },
    { url: u("/shop"), changeFrequency: "daily", priority: 0.9 },
    ...cats.map((c) => ({ url: u(`/shop/${c.slug}`), changeFrequency: "weekly" as const, priority: 0.8 })),
    ...products.map((p) => ({ url: u(`/products/${p.slug}`), changeFrequency: "weekly" as const, priority: 0.8 })),
    ...["/gifting", "/our-story", "/faq", "/contact", "/policies/shipping", "/policies/refunds", "/policies/privacy", "/policies/terms"].map((p) => ({ url: u(p), priority: 0.5 })),
  ];
}
