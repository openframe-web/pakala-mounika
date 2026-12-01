import type { MetadataRoute } from "next";
import { brand } from "@/lib/brand";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: "*", allow: "/", disallow: ["/admin", "/api", "/checkout", "/cart", "/account", "/orders", "/pay"] }],
    sitemap: `${brand.siteUrl}/sitemap.xml`,
  };
}
