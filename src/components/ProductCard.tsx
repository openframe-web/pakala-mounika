"use client";

import Link from "next/link";
import { useState } from "react";
import { Heart, Plus, Check } from "lucide-react";
import type { ProductCardData } from "@/lib/catalog";
import { inr } from "@/lib/brand";
import { ProductImage } from "./ProductImage";
import { Stars, VegMark } from "./ui/bits";
import { useStore } from "./store/StoreProvider";
import { track } from "./Analytics";

export function ProductCard({ p, priority = false }: { p: ProductCardData; priority?: boolean }) {
  const { add, openDrawer, wishlist, toggleWishlist, toast } = useStore();
  const firstAvailable = p.variants.find((v) => v.stock > 0) ?? p.variants[0];
  const [variantId, setVariantId] = useState(firstAvailable?.id);
  const [added, setAdded] = useState(false);
  const v = p.variants.find((x) => x.id === variantId) ?? firstAvailable;
  const saved = wishlist.includes(p.id);
  const soldOut = !v || v.stock <= 0;

  function onAdd() {
    if (!v || soldOut) return;
    add({
      variantId: v.id,
      qty: 1,
      name: p.name,
      slug: p.slug,
      variantLabel: v.label,
      art: p.art,
      image: p.image,
      unitPrice: v.price,
      options: {
        ...(p.garlicOption ? { garlic: "with" as const } : {}),
        ...(p.jarExtra != null ? { packing: "pouch" as const } : {}),
      },
    });
    track("add_to_cart", { currency: "INR", value: v.price, items: [{ item_id: p.slug, item_name: p.name, item_variant: v.label, price: v.price, quantity: 1 }] });
    setAdded(true);
    setTimeout(() => setAdded(false), 1600);
    toast(`${p.name} · ${v.label} added to cart`, { label: "View cart", onClick: openDrawer });
  }

  return (
    <article className="group relative flex flex-col">
      <div className="relative aspect-[4/5] overflow-hidden rounded-[1.4rem] bg-sand shadow-soft transition-shadow duration-500 group-hover:shadow-lift">
        <Link href={`/products/${p.slug}`} aria-label={p.name} className="absolute inset-0">
          <ProductImage
            image={p.image}
            art={p.art}
            alt={p.imageAlt ?? p.name}
            priority={priority}
            className="transition-transform duration-[1.2s] ease-out group-hover:scale-[1.045]"
          />
        </Link>
        <div className="pointer-events-none absolute left-3 top-3 flex flex-wrap gap-1.5">
          {p.bestseller && (
            <span className="rounded-full bg-cocoa/90 px-2.5 py-1 text-[0.65rem] font-bold uppercase tracking-[0.14em] text-ivory backdrop-blur">
              Bestseller
            </span>
          )}
          {soldOut && (
            <span className="rounded-full bg-white/90 px-2.5 py-1 text-[0.65rem] font-bold uppercase tracking-[0.14em] text-chilli">Sold out</span>
          )}
        </div>
        <button
          type="button"
          onClick={() => toggleWishlist(p.id, p.name)}
          aria-pressed={saved}
          aria-label={saved ? `Remove ${p.name} from wishlist` : `Save ${p.name} to wishlist`}
          className="absolute right-3 top-3 grid h-10 w-10 place-items-center rounded-full bg-white/85 text-cocoa backdrop-blur transition hover:scale-105 hover:bg-white"
        >
          <Heart className={`h-[18px] w-[18px] transition ${saved ? "fill-chilli text-chilli" : ""}`} />
        </button>
      </div>

      <div className="mt-4 flex flex-1 flex-col px-0.5">
        <div className="flex items-start gap-2">
          <VegMark veg={p.veg} className="mt-1" />
          <h3 className="font-display text-[1.3rem] leading-tight text-cocoa">
            <Link href={`/products/${p.slug}`} className="hover:text-saffron-deep">
              {p.name}
            </Link>
          </h3>
        </div>
        {p.tagline && <p className="mt-1 line-clamp-1 text-[0.85rem] text-muted">{p.tagline}</p>}
        {p.reviewCount > 0 && p.rating != null && (
          <p className="mt-1.5 flex items-center gap-1.5 text-xs text-brown-soft">
            <Stars value={p.rating} size={12} /> {p.rating.toFixed(1)} ({p.reviewCount})
          </p>
        )}

        {p.variants.length > 1 && (
          <div className="mt-3 flex flex-wrap gap-1 sm:gap-1.5" role="radiogroup" aria-label={`Pack size for ${p.name}`}>
            {p.variants.map((x) => (
              <button
                key={x.id}
                type="button"
                role="radio"
                aria-checked={x.id === v?.id}
                onClick={() => setVariantId(x.id)}
                disabled={x.stock <= 0}
                className={`min-h-8 rounded-full border px-2 text-[0.7rem] font-semibold sm:min-h-9 sm:px-3 sm:text-xs transition disabled:line-through disabled:opacity-40 ${
                  x.id === v?.id ? "border-cocoa bg-cocoa text-ivory" : "border-line bg-white text-brown hover:border-brown-soft"
                }`}
              >
                {x.label}
              </button>
            ))}
          </div>
        )}

        <div className="mt-auto flex items-center justify-between gap-2 pt-4">
          <p className="flex items-baseline gap-2">
            <span className="text-lg font-bold text-cocoa">{v ? inr(v.price) : ""}</span>
            {v?.compareAt && v.compareAt > v.price && <span className="text-sm text-muted line-through">{inr(v.compareAt)}</span>}
            {p.variants.length === 1 && <span className="text-xs text-muted">{v?.label}</span>}
          </p>
          <button
            type="button"
            onClick={onAdd}
            disabled={soldOut}
            className={`btn min-h-10 px-4 text-[0.82rem] ${added ? "bg-leaf text-white" : "btn-primary"}`}
            aria-label={`Add ${p.name}${v ? `, ${v.label}` : ""} to cart`}
          >
            {added ? <Check className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
            {added ? "Added" : soldOut ? "Sold out" : "Add"}
          </button>
        </div>
      </div>
    </article>
  );
}
