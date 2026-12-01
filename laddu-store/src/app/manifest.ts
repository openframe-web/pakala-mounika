import type { MetadataRoute } from "next";
import { brand } from "@/lib/brand";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: `${brand.name} · ${brand.descriptor}`,
    short_name: brand.name,
    start_url: "/",
    display: "standalone",
    background_color: "#fffcf6",
    theme_color: "#2e1a10",
    icons: [{ src: "/icon.svg", sizes: "any", type: "image/svg+xml" }],
  };
}
