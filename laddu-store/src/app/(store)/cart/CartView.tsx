"use client";

import Link from "next/link";
import { ArrowRight, Lock, ShoppingBag, Trash2 } from "lucide-react";
import type { ProductCardData } from "@/lib/catalog";
import { inr } from "@/lib/brand";
import { lineKey, useStore } from "@/components/store/StoreProvider";
import { useQuote } from "@/components/store/useQuote";
import { FreeShippingMeter, LineThumb, Stepper, optionText } from "@/components/CartDrawer";
import { CouponField } from "@/components/CouponField";
import { SummaryRows } from "@/components/OrderSummary";
import { ProductCard } from "@/components/ProductCard";

export function CartView({ recs }: { recs: ProductCardData[] }) {
  const { lines, setQty, remove, ready, pincode } = useStore();
  const { quote } = useQuote({ pincode });

  return (
    <div className="container-x py-10 sm:py-14">
      <h1 className="text-[2.6rem] sm:text-[3.2rem]">Your cart</h1>
      {!ready ? (
        <div className="mt-10 h-40 animate-pulse rounded-3xl bg-sand/60" />
      ) : lines.length === 0 ? (
        <div className="mx-auto mt-10 max-w-md py-10 text-center">
          <span className="mx-auto grid h-20 w-20 place-items-center rounded-full bg-sand">
            <ShoppingBag className="h-8 w-8 text-gold" />
          </span>
          <p className="mt-5 font-display text-2xl">Your cart is empty</p>
          <p className="mt-2 text-brown-soft">A box of laddus is a good place to start.</p>
          <Link href="/shop" className="btn btn-primary mt-6">Browse the kitchen</Link>
        </div>
      ) : (
        <div className="mt-8 grid gap-10 lg:grid-cols-[1fr_24rem]">
          <div>
            <FreeShippingMeter subtotal={(quote?.subtotal ?? 0) - (quote?.discount ?? 0)} threshold={quote?.freeShippingAbove ?? 1499} />
            {quote?.problems.length ? (
              <ul className="mt-4 space-y-1 rounded-2xl bg-chilli/5 p-4 text-sm text-chilli">
                {quote.problems.map((p) => <li key={p}>{p}</li>)}
              </ul>
            ) : null}
            <ul className="mt-4 divide-y divide-line border-y border-line">
              {lines.map((l) => {
                const k = lineKey(l);
                const q = quote?.lines.find((x) => x.variantId === l.variantId && (x.options.garlic ?? "") === (l.options?.garlic ?? x.options.garlic ?? "") && (x.options.packing ?? "") === (l.options?.packing ?? x.options.packing ?? ""));
                const unit = q?.unitPrice ?? l.unitPrice ?? 0;
                return (
                  <li key={k} className="flex gap-4 py-5 sm:gap-6">
                    <Link href={`/products/${l.slug}`}>
                      <LineThumb image={q?.image ?? l.image} art={q?.art ?? l.art} name={l.name ?? ""} />
                    </Link>
                    <div className="flex flex-1 flex-col gap-3 sm:flex-row sm:items-center">
                      <div className="flex-1">
                        <Link href={`/products/${l.slug}`} className="font-display text-xl hover:text-saffron-deep">{q?.name ?? l.name}</Link>
                        <p className="mt-0.5 text-sm text-muted">
                          {q?.variantLabel ?? l.variantLabel} · {inr(unit)}
                          {optionText(q?.options ?? l.options) && ` · ${optionText(q?.options ?? l.options)}`}
                        </p>
                        {q?.problem && <p className="mt-1 text-xs font-bold text-chilli">{q.problem}</p>}
                      </div>
                      <div className="flex items-center justify-between gap-4 sm:justify-end">
                        <Stepper qty={l.qty} onChange={(n) => setQty(k, n)} label={l.name ?? "item"} />
                        <p className="w-20 text-right font-bold">{inr(unit * l.qty)}</p>
                        <button onClick={() => remove(k)} className="grid h-10 w-10 place-items-center rounded-full text-muted hover:bg-sand hover:text-chilli" aria-label={`Remove ${l.name}`}>
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
            <Link href="/shop" className="mt-6 inline-flex items-center gap-2 font-semibold text-saffron-deep">
              Continue shopping <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <aside className="h-fit rounded-[1.6rem] border border-line bg-white p-6 lg:sticky lg:top-28">
            <h2 className="font-display text-2xl">Order summary</h2>
            <div className="mt-5">
              <CouponField quote={quote} />
            </div>
            <div className="mt-6">{quote ? <SummaryRows quote={quote} pincodeKnown={Boolean(pincode)} /> : <div className="h-32 animate-pulse rounded-2xl bg-sand/50" />}</div>
            <Link href="/checkout" className="btn btn-saffron mt-6 w-full text-base">
              <Lock className="h-4 w-4" /> Checkout securely
            </Link>
            <p className="mt-4 text-center text-xs text-muted">UPI · Cards · Net banking · Wallets</p>
          </aside>
        </div>
      )}
      {recs.length > 0 && (
        <section className="mt-20">
          <h2 className="text-[2rem]">Complete the box</h2>
          <div className="mt-8 grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 lg:grid-cols-4">
            {recs.map((p) => <ProductCard key={p.id} p={p} />)}
          </div>
        </section>
      )}
    </div>
  );
}
