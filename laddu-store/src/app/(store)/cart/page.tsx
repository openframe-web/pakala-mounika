import type { Metadata } from "next";
import { listProducts } from "@/lib/catalog";
import { CartView } from "./CartView";

export const metadata: Metadata = { title: "Your cart", robots: { index: false } };

export default async function CartPage() {
  const recs = await listProducts({ bestseller: true, limit: 4 });
  return <CartView recs={recs} />;
}
