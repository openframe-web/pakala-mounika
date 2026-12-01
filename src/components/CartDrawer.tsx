"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Minus, Plus, ShoppingBag, Trash2, X, Truck } from "lucide-react";
import { inr } from "@/lib/brand";
import { lineKey, useStore } from "./store/StoreProvider";
import { ProductArt } from "./ProductArt";
import { useQuote } from "./store/useQuote";

export function LineThumb({ image, art, name }: { image?: string | null; art?: string | null; name: string }) {
  return (
    <span className="relative block h-20 w-20 shrink-0 overflow-hidden rounded-2xl bg-sand">
      {image ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={image} alt={name} className="h-full w-full object-cover" />
      ) : (
        <ProductArt art={art ?? null} title={name} className="h-full w-full" />
      )}
    </span>
  );
}

export function optionText(o?: Record<string, string>) {
  if (!o) return "";
  const parts = [];
  if (o.garlic) parts.push(o.garlic === "with" ? "With garlic" : "No garlic");
  if (o.packing) parts.push(o.packing === "jar" ? "In a jar" : "Leak-proof pouch");
  return parts.join(" · ");
}

export function FreeShippingMeter({ subtotal, threshold }: { subtotal: number; threshold: number }) {
  const left = Math.max(0, threshold - subtotal);
  const pct = Math.min(100, (subtotal / threshold) * 100);
  return (
    <div className="rounded-2xl bg-sand/60 p-3.5">
      <p className="flex items-center gap-2 text-[0.82rem] font-semibold text-brown">
        <Truck className="h-4 w-4 text-saffron-deep" />
        {left > 0 ? (
          <span>
            You&apos;re <b>{inr(left)}</b> away from free delivery
          </span>
        ) : (
          <span>You&apos;ve unlocked free delivery across India</span>
        )}
      </p>
      <div className="mt-2.5 h-1.5 overflow-hidden rounded-full bg-parchment">
        <div className="h-full rounded-full bg-gradient-to-r from-turmeric to-saffron-deep transition-[width] duration-700" style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}

export function CartDrawer() {
  const { drawerOpen, closeDrawer, lines, setQty, remove, count } = useStore();
  const { quote } = useQuote({ enabled: drawerOpen, withCoupon: false });
  const [visible, setVisible] = useState(false);
  if (drawerOpen && !visible) setVisible(true);

  useEffect(() => {
    if (drawerOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
      const t = setTimeout(() => setVisible(false), 300);
      return () => clearTimeout(t);
    }
  }, [drawerOpen]);
  useEffect(() => {
    const k = (e: KeyboardEvent) => e.key === "Escape" && closeDrawer();
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [closeDrawer]);

  if (!visible && !drawerOpen) return null;
  const subtotal = quote?.subtotal ?? lines.reduce((s, l) => s + (l.unitPrice ?? 0) * l.qty, 0);
  const threshold = quote?.freeShippingAbove ?? 1499;

  return (
    <div className="fixed inset-0 z-[65]" role="dialog" aria-modal="true" aria-label="Shopping cart">
      <div className={`absolute inset-0 bg-cocoa/40 backdrop-blur-[2px] transition-opacity duration-300 ${drawerOpen ? "opacity-100" : "opacity-0"}`} onClick={closeDrawer} />
      <aside
        className={`absolute inset-y-0 right-0 flex w-full max-w-[440px] flex-col bg-ivory shadow-lift transition-transform duration-300 ease-out ${
          drawerOpen ? "translate-x-0" : "translate-x-full"
        }`}
      >
        <div className="flex items-center justify-between border-b border-line px-5 py-4">
          <h2 className="font-display text-2xl">
            Your cart <span className="text-base text-muted">({count})</span>
          </h2>
          <button onClick={closeDrawer} className="grid h-11 w-11 place-items-center rounded-full hover:bg-sand" aria-label="Close cart">
            <X className="h-5 w-5" />
          </button>
        </div>

        {lines.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center px-8 text-center">
            <span className="grid h-20 w-20 place-items-center rounded-full bg-sand">
              <ShoppingBag className="h-8 w-8 text-gold" />
            </span>
            <p className="mt-5 font-display text-2xl">Your cart is empty</p>
            <p className="mt-2 text-sm text-brown-soft">Start with a box of laddus. Everything is made fresh after you order.</p>
            <Link href="/shop" onClick={closeDrawer} className="btn btn-primary mt-6">
              Browse the kitchen
            </Link>
          </div>
        ) : (
          <>
            <div className="px-5 pt-4">
              <FreeShippingMeter subtotal={subtotal - (quote?.discount ?? 0)} threshold={threshold} />
            </div>
            <ul className="flex-1 divide-y divide-line/70 overflow-y-auto px-5">
              {lines.map((l) => {
                const k = lineKey(l);
                const q = quote?.lines.find((x) => x.variantId === l.variantId && JSON.stringify(x.options) === JSON.stringify(withDefaults(x.options, l.options)));
                const unit = q?.unitPrice ?? l.unitPrice ?? 0;
                return (
                  <li key={k} className="flex gap-4 py-4">
                    <Link href={`/products/${l.slug ?? ""}`} onClick={closeDrawer}>
                      <LineThumb image={q?.image ?? l.image} art={q?.art ?? l.art} name={l.name ?? ""} />
                    </Link>
                    <div className="flex flex-1 flex-col">
                      <div className="flex justify-between gap-2">
                        <div>
                          <p className="font-display text-[1.05rem] leading-tight">{q?.name ?? l.name}</p>
                          <p className="mt-0.5 text-xs text-muted">
                            {q?.variantLabel ?? l.variantLabel}
                            {optionText(q?.options ?? l.options) && ` · ${optionText(q?.options ?? l.options)}`}
                          </p>
                          {q?.problem && <p className="mt-1 text-xs font-bold text-chilli">{q.problem}</p>}
                        </div>
                        <p className="text-sm font-bold">{inr(unit * l.qty)}</p>
                      </div>
                      <div className="mt-auto flex items-center justify-between pt-2">
                        <Stepper qty={l.qty} onChange={(n) => setQty(k, n)} label={l.name ?? "item"} />
                        <button onClick={() => remove(k)} className="grid h-9 w-9 place-items-center rounded-full text-muted hover:bg-sand hover:text-chilli" aria-label={`Remove ${l.name}`}>
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
            <div className="border-t border-line bg-white/60 px-5 pb-6 pt-4">
              <div className="flex items-baseline justify-between">
                <span className="text-sm font-semibold text-brown-soft">Subtotal</span>
                <span className="text-xl font-bold">{inr(subtotal)}</span>
              </div>
              <p className="mt-1 text-xs text-muted">Delivery and offers are calculated at checkout. Prices include all taxes.</p>
              <div className="mt-4 grid gap-2">
                <Link href="/checkout" onClick={closeDrawer} className="btn btn-saffron w-full">
                  Checkout securely
                </Link>
                <Link href="/cart" onClick={closeDrawer} className="btn btn-outline w-full">
                  View cart
                </Link>
              </div>
            </div>
          </>
        )}
      </aside>
    </div>
  );
}

function withDefaults(server: Record<string, string>, local?: Record<string, string | undefined>) {
  const out: Record<string, string> = {};
  for (const k of Object.keys(server)) out[k] = local?.[k] ?? server[k];
  return out;
}

export function Stepper({ qty, onChange, label, max = 50 }: { qty: number; onChange: (n: number) => void; label: string; max?: number }) {
  return (
    <div className="inline-flex items-center rounded-full border border-line bg-white">
      <button onClick={() => onChange(qty - 1)} className="grid h-9 w-9 place-items-center rounded-full hover:bg-sand" aria-label={`Decrease quantity of ${label}`}>
        <Minus className="h-3.5 w-3.5" />
      </button>
      <span className="w-7 text-center text-sm font-bold" aria-live="polite">
        {qty}
      </span>
      <button onClick={() => onChange(Math.min(max, qty + 1))} className="grid h-9 w-9 place-items-center rounded-full hover:bg-sand" aria-label={`Increase quantity of ${label}`}>
        <Plus className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}
