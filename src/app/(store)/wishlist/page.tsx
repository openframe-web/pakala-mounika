import type { Metadata } from "next";
import { listProducts } from "@/lib/catalog";
import { WishlistView } from "./WishlistView";

export const metadata: Metadata = { title: "Wishlist", robots: { index: false } };

export default async function WishlistPage() {
  const all = await listProducts();
  return <WishlistView all={all} />;
}
