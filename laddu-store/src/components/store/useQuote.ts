"use client";

import { useEffect, useState } from "react";
import { useStore } from "./StoreProvider";

export type QuoteLineDTO = {
  variantId: number;
  productId: number;
  slug: string;
  name: string;
  art: string | null;
  image: string | null;
  variantLabel: string;
  options: Record<string, string>;
  unitPrice: number;
  qty: number;
  lineTotal: number;
  available: number;
  problem?: string;
};

export type QuoteDTO = {
  lines: QuoteLineDTO[];
  subtotal: number;
  discount: number;
  shipping: number | null;
  total: number;
  coupon: { code: string; description: string | null } | null;
  couponError?: string;
  delivery?: { zone: string; minDays: number; maxDays: number; region: string | null };
  freeShippingAbove: number;
  problems: string[];
};

export function useQuote({
  enabled = true,
  withCoupon = true,
  pincode,
  email,
  phone,
}: { enabled?: boolean; withCoupon?: boolean; pincode?: string; email?: string; phone?: string } = {}) {
  const { lines, coupon, ready, replace } = useStore();
  const [quote, setQuote] = useState<QuoteDTO | null>(null);
  const [loading, setLoading] = useState(false);

  const body = JSON.stringify({
    lines: lines.map((l) => ({ variantId: l.variantId, qty: l.qty, options: l.options })),
    couponCode: withCoupon ? coupon || null : null,
    pincode: pincode || null,
    email: email || null,
    phone: phone || null,
  });

  useEffect(() => {
    if (!enabled || !ready) return;
    if (!lines.length) return;
    const ctrl = new AbortController();
    const t = setTimeout(() => {
      setLoading(true);
      fetch("/api/cart/quote", { method: "POST", body, signal: ctrl.signal, headers: { "Content-Type": "application/json" } })
        .then((r) => r.json())
        .then((q: QuoteDTO) => {
          setQuote(q);
          // Drop lines the server no longer recognises, and refresh display hints.
          const known = new Set(q.lines.map((x) => x.variantId));
          if (lines.some((l) => !known.has(l.variantId))) replace(lines.filter((l) => known.has(l.variantId)));
        })
        .catch(() => {})
        .finally(() => setLoading(false));
    }, 120);
    return () => {
      clearTimeout(t);
      ctrl.abort();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [body, enabled, ready]);

  return { quote: lines.length ? quote : null, loading };
}
