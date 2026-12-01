import type { Metadata, Viewport } from "next";
import "@fontsource-variable/fraunces/opsz.css";
import "@fontsource-variable/fraunces/opsz-italic.css";
import "@fontsource-variable/manrope/index.css";
import "@fontsource/noto-serif-telugu/400.css";
import "./globals.css";
import { brand } from "@/lib/brand";
import { Analytics } from "@/components/Analytics";

export const metadata: Metadata = {
  metadataBase: new URL(brand.siteUrl),
  title: {
    default: `${brand.name} · Handmade Laddus & Telugu Sweets, Made Fresh`,
    template: `%s · ${brand.name}`,
  },
  description: `${brand.tagline} Boondi, nuvvula and dry fruit laddus, Andhra pickles, podis and festive gift boxes, delivered across India.`,
  keywords: ["laddu online", "boondi laddu", "nuvvula laddu", "telugu sweets", "andhra pickles", "avakaya", "podi", "sankranti gifts", "hyderabad sweets"],
  openGraph: {
    type: "website",
    siteName: brand.name,
    locale: "en_IN",
  },
  twitter: { card: "summary_large_image" },
  alternates: { canonical: "/" },
};

export const viewport: Viewport = {
  themeColor: "#fffcf6",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en-IN">
      <body className="min-h-dvh">
        {children}
        <Analytics id={brand.gaId} />
      </body>
    </html>
  );
}
