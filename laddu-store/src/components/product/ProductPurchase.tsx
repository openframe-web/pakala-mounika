"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Check, Heart, MapPin, Minus, Plus, ShieldCheck, Truck, Zap } from "lucide-react";
import type { ProductCardData } from "@/lib/catalog";
import { inr, whatsappLink } from "@/lib/brand";
import { useStore } from "../store/StoreProvider";
import { WhatsAppIcon } from "../WhatsAppFab";
import { track } from "../Analytics";

type PinResult = { ok: boolean; error?: string; region?: string | null; fee?: number; freeAbove?: number; window?: string };

export function ProductPurchase({ p }: { p: ProductCardData }) {
  const router = useRouter();
  const { add, openDrawer, wishlist, toggleWishlist, toast, pincode, setPincode } = useStore();
  const first = p.variants.find((v) => v.stock > 0) ?? p.variants[0];
  const [variantId, setVariantId] = useState(first?.id);
  const [qty, setQty] = useState(1);
  const [garlic, setGarlic] = useState<"with" | "without">("with");
  const [packing, setPacking] = useState<"pouch" | "jar">("pouch");
  const [added, setAdded] = useState(false);
  const [showBar, setShowBar] = useState(false);
  const ctaRef = useRef<HTMLDivElement>(null);
  const v = p.variants.find((x) => x.id === variantId) ?? first;
  const unit = (v?.price ?? 0) + (p.jarExtra != null && packing === "jar" ? p.jarExtra : 0);
  const soldOut = !v || v.stock <= 0;
  const saved = wishlist.includes(p.id);

  useEffect(() => {
    track("view_item", { currency: "INR", value: p.minPrice, items: [{ item_id: p.slug, item_name: p.name }] });
  }, [p.slug, p.name, p.minPrice]);

  useEffect(() => {
    const el = ctaRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setShowBar(!e.isIntersecting && e.boundingClientRect.top < 0));
    io.observe(el);
    return () => io.disconnect();
  }, []);

  function addToCart(goCheckout = false) {
    if (!v || soldOut) return;
    add({
      variantId: v.id,
      qty,
      name: p.name,
      slug: p.slug,
      variantLabel: v.label,
      art: p.art,
      image: p.image,
      unitPrice: unit,
      options: {
        ...(p.garlicOption ? { garlic } : {}),
        ...(p.jarExtra != null ? { packing } : {}),
      },
    });
    track("add_to_cart", { currency: "INR", value: unit * qty, items: [{ item_id: p.slug, item_name: p.name, item_variant: v.label, price: unit, quantity: qty }] });
    if (goCheckout) {
      router.push("/checkout");
      return;
    }
    setAdded(true);
    setTimeout(() => setAdded(false), 1800);
    toast(`${p.name} · ${v.label} × ${qty} added`, { label: "View cart", onClick: openDrawer });
  }

  return (
    <div>
      <div className="flex items-baseline gap-3">
        <span className="text-[2rem] font-bold tracking-tight text-cocoa">{inr(unit)}</span>
        {v?.compareAt && v.compareAt > v.price && (
          <>
            <span className="text-lg text-muted line-through">{inr(v.compareAt)}</span>
            <span className="rounded-full bg-leaf/10 px-2.5 py-1 text-xs font-bold text-leaf">Save {Math.round(((v.compareAt - v.price) / v.compareAt) * 100)}%</span>
          </>
        )}
      </div>
      <p className="mt-1 text-xs text-muted">MRP inclusive of all taxes · {v?.label}</p>

      {p.variants.length > 0 && (
        <fieldset className="mt-7">
          <legend className="text-sm font-bold text-cocoa">Pack size</legend>
          <div className="mt-3 grid grid-cols-3 gap-2.5">
            {p.variants.map((x) => {
              const on = x.id === v?.id;
              return (
                <button
                  key={x.id}
                  type="button"
                  onClick={() => setVariantId(x.id)}
                  disabled={x.stock <= 0}
                  aria-pressed={on}
                  className={`relative rounded-2xl border-[1.5px] px-3 py-3 text-left transition disabled:opacity-40 ${on ? "border-cocoa bg-white shadow-soft" : "border-line bg-white/60 hover:border-brown-soft"}`}
                >
                  <span className="block text-[0.95rem] font-bold">{x.label}</span>
                  <span className="block text-sm text-brown-soft">{inr(x.price)}</span>
                  {x.stock <= 0 ? (
                    <span className="mt-1 block text-[0.7rem] font-bold text-chilli">Sold out</span>
                  ) : x.stock <= 5 ? (
                    <span className="mt-1 block text-[0.7rem] font-bold text-saffron-deep">Only {x.stock} left</span>
                  ) : null}
                  {on && <Check className="absolute right-2.5 top-2.5 h-4 w-4 text-saffron-deep" />}
                </button>
              );
            })}
          </div>
        </fieldset>
      )}

      {p.garlicOption && (
        <fieldset className="mt-6">
          <legend className="text-sm font-bold">Garlic</legend>
          <div className="mt-3 flex gap-2">
            {(["with", "without"] as const).map((g) => (
              <button key={g} type="button" aria-pressed={garlic === g} onClick={() => setGarlic(g)} className={`rounded-full border-[1.5px] px-4 py-2 text-sm font-semibold ${garlic === g ? "border-cocoa bg-cocoa text-ivory" : "border-line bg-white"}`}>
                {g === "with" ? "With garlic" : "No garlic"}
              </button>
            ))}
          </div>
        </fieldset>
      )}

      {p.jarExtra != null && (
        <fieldset className="mt-6">
          <legend className="text-sm font-bold">Packing</legend>
          <div className="mt-3 flex flex-wrap gap-2">
            <button type="button" aria-pressed={packing === "pouch"} onClick={() => setPacking("pouch")} className={`rounded-full border-[1.5px] px-4 py-2 text-sm font-semibold ${packing === "pouch" ? "border-cocoa bg-cocoa text-ivory" : "border-line bg-white"}`}>
              Leak-proof pouch
            </button>
            <button type="button" aria-pressed={packing === "jar"} onClick={() => setPacking("jar")} className={`rounded-full border-[1.5px] px-4 py-2 text-sm font-semibold ${packing === "jar" ? "border-cocoa bg-cocoa text-ivory" : "border-line bg-white"}`}>
              Glass jar <span className="opacity-70">+{inr(p.jarExtra)}</span>
            </button>
          </div>
          <p className="mt-2 text-xs text-muted">Our sealed pouches are leak-proof and safe for couriers and flights.</p>
        </fieldset>
      )}

      <div ref={ctaRef} className="mt-7 flex flex-wrap items-stretch gap-3">
        <div className="inline-flex items-center rounded-full border-[1.5px] border-line bg-white">
          <button type="button" onClick={() => setQty((q) => Math.max(1, q - 1))} className="grid h-12 w-12 place-items-center rounded-full hover:bg-sand" aria-label="Decrease quantity">
            <Minus className="h-4 w-4" />
          </button>
          <span className="w-8 text-center font-bold" aria-live="polite" aria-label={`Quantity ${qty}`}>
            {qty}
          </span>
          <button type="button" onClick={() => setQty((q) => Math.min(Math.min(50, v?.stock ?? 50), q + 1))} className="grid h-12 w-12 place-items-center rounded-full hover:bg-sand" aria-label="Increase quantity">
            <Plus className="h-4 w-4" />
          </button>
        </div>
        <button type="button" onClick={() => addToCart(false)} disabled={soldOut} className={`btn h-[3.25rem] flex-1 text-base ${added ? "bg-leaf text-white" : "btn-primary"}`}>
          {added ? <Check className="h-5 w-5" /> : null}
          {soldOut ? "Sold out" : added ? "Added to cart" : `Add to cart · ${inr(unit * qty)}`}
        </button>
        <button
          type="button"
          onClick={() => toggleWishlist(p.id, p.name)}
          aria-pressed={saved}
          aria-label={saved ? "Remove from wishlist" : "Save to wishlist"}
          className="grid h-[3.25rem] w-[3.25rem] place-items-center rounded-full border-[1.5px] border-line bg-white transition hover:border-chilli"
        >
          <Heart className={`h-5 w-5 ${saved ? "fill-chilli text-chilli" : ""}`} />
        </button>
        <button type="button" onClick={() => addToCart(true)} disabled={soldOut} className="btn btn-saffron h-[3.25rem] w-full text-base">
          <Zap className="h-4 w-4" /> Buy it now
        </button>
      </div>

      <a
        href={whatsappLink(`Hi! I'd like to order ${p.name} (${v?.label ?? ""}) × ${qty}.`)}
        target="_blank"
        rel="noopener noreferrer"
        className="mt-3 flex items-center justify-center gap-2 rounded-full py-2 text-sm font-semibold text-leaf hover:underline"
      >
        <WhatsAppIcon className="h-4 w-4" /> Prefer WhatsApp? Order or ask a question
      </a>

      <PincodeChecker pincode={pincode} setPincode={setPincode} />

      <ul className="mt-6 grid grid-cols-1 gap-3 text-sm sm:grid-cols-2">
        <li className="flex items-start gap-3 rounded-2xl bg-cream p-4">
          <Truck className="mt-0.5 h-5 w-5 shrink-0 text-saffron-deep" />
          <span>
            <b>Made after you order.</b> Dispatched once your batch is ready, usually within 1–2 days.
          </span>
        </li>
        <li className="flex items-start gap-3 rounded-2xl bg-cream p-4">
          <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-saffron-deep" />
          <span>
            <b>Secure checkout.</b> UPI, cards, net banking and wallets.
          </span>
        </li>
      </ul>

      {/* Sticky mobile purchase bar */}
      <div className={`fixed inset-x-0 bottom-0 z-40 border-t border-line bg-ivory/95 px-4 pb-[calc(env(safe-area-inset-bottom)+12px)] pt-3 backdrop-blur-xl transition-transform duration-300 lg:hidden ${showBar ? "translate-y-0" : "translate-y-full"}`}>
        <div className="flex items-center gap-3 pr-16">
          <div className="min-w-0 flex-1">
            <p className="truncate font-display text-[1.02rem]">{p.name}</p>
            <p className="text-sm font-bold">
              {inr(unit)} <span className="font-normal text-muted">· {v?.label}</span>
            </p>
          </div>
          <button type="button" onClick={() => addToCart(false)} disabled={soldOut} className="btn btn-saffron">
            {soldOut ? "Sold out" : "Add to cart"}
          </button>
        </div>
      </div>
    </div>
  );
}

function PincodeChecker({ pincode, setPincode }: { pincode: string; setPincode: (p: string) => void }) {
  const [pin, setPin] = useState(pincode);
  const [prevSaved, setPrevSaved] = useState(pincode);
  if (prevSaved !== pincode) {
    setPrevSaved(pincode);
    setPin(pincode);
  }
  const [res, setRes] = useState<PinResult | null>(null);
  const [loading, setLoading] = useState(false);

  async function check(e?: React.FormEvent) {
    e?.preventDefault();
    setLoading(true);
    const r = await fetch(`/api/pincode?pin=${encodeURIComponent(pin)}`);
    const d = (await r.json()) as PinResult;
    setRes(d);
    if (d.ok) setPincode(pin);
    setLoading(false);
  }

  return (
    <div className="mt-6 rounded-2xl border border-line bg-white p-4">
      <form onSubmit={check} className="flex items-center gap-2">
        <MapPin className="h-5 w-5 shrink-0 text-saffron-deep" />
        <label htmlFor="pin" className="sr-only">Delivery PIN code</label>
        <input
          id="pin"
          inputMode="numeric"
          maxLength={6}
          value={pin}
          onChange={(e) => setPin(e.target.value.replace(/\D/g, ""))}
          placeholder="Enter PIN code for delivery date"
          className="h-10 min-w-0 flex-1 bg-transparent text-[0.95rem] outline-none placeholder:text-muted"
        />
        <button disabled={pin.length !== 6 || loading} className="rounded-full px-3 py-2 text-sm font-bold text-saffron-deep hover:bg-sand disabled:opacity-40">
          {loading ? "Checking…" : "Check"}
        </button>
      </form>
      {res && (
        <p className={`mt-2 border-t border-line pt-3 text-sm ${res.ok ? "text-brown" : "text-chilli"}`} aria-live="polite">
          {res.ok ? (
            <>
              Delivers to <b>{res.region ?? pin}</b> by <b>{res.window}</b>. Delivery {inr(res.fee ?? 0)}, free above {inr(res.freeAbove ?? 0)}.
            </>
          ) : (
            res.error
          )}
        </p>
      )}
    </div>
  );
}
