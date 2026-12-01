"use client";

import Link from "next/link";
import { Heart } from "lucide-react";
import type { ProductCardData } from "@/lib/catalog";
import { useStore } from "@/components/store/StoreProvider";
import { ProductCard } from "@/components/ProductCard";

export function WishlistView({ all }: { all: ProductCardData[] }) {
  const { wishlist, ready, loggedIn } = useStore();
  const items = all.filter((p) => wishlist.includes(p.id));
  return (
    <div className="container-x py-12 sm:py-16">
      <p className="eyebrow">Saved for later</p>
      <h1 className="mt-2 text-[2.6rem]">Your wishlist</h1>
      {!loggedIn && <p className="mt-2 text-sm text-brown-soft"><Link href="/account?next=/wishlist" className="font-semibold text-saffron-deep underline">Sign in</Link> to keep your wishlist across devices.</p>}
      {ready && items.length === 0 ? (
        <div className="mx-auto mt-10 max-w-md py-10 text-center">
          <span className="mx-auto grid h-20 w-20 place-items-center rounded-full bg-sand"><Heart className="h-8 w-8 text-gold" /></span>
          <p className="mt-5 font-display text-2xl">Nothing saved yet</p>
          <p className="mt-2 text-brown-soft">Tap the heart on any product to save it here.</p>
          <Link href="/shop" className="btn btn-primary mt-6">Explore the shop</Link>
        </div>
      ) : (
        <div className="mt-10 grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 lg:grid-cols-4">
          {items.map((p) => <ProductCard key={p.id} p={p} />)}
        </div>
      )}
    </div>
  );
}
