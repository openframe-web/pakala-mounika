import type { Metadata } from "next";
import { ShopView, type ShopParams } from "@/components/ShopView";

export const metadata: Metadata = {
  title: "Shop laddus, sweets, pickles & podis",
  description: "Shop handmade Telugu laddus, sweets, savoury snacks, Andhra pickles and podis, made fresh after you order and delivered across India.",
  alternates: { canonical: "/shop" },
};

export default async function ShopPage({ searchParams }: { searchParams: Promise<ShopParams> }) {
  const params = await searchParams;
  return (
    <ShopView params={params} title="The whole kitchen" intro="Every sweet, snack, pickle and podi we make, each one prepared fresh in small batches after you order." />
  );
}
