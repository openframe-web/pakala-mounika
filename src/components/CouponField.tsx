"use client";

import { useState } from "react";
import { Tag, X } from "lucide-react";
import { useStore } from "./store/StoreProvider";
import type { QuoteDTO } from "./store/useQuote";

export function CouponField({ quote }: { quote: QuoteDTO | null }) {
  const { coupon, setCoupon } = useStore();
  const [code, setCode] = useState("");
  const apply = () => {
    if (code.trim()) setCoupon(code.trim().toUpperCase());
  };
  if (quote?.coupon)
    return (
      <div className="flex items-center justify-between rounded-2xl border border-leaf/30 bg-leaf/5 px-4 py-3 text-sm">
        <span className="flex items-center gap-2 text-leaf">
          <Tag className="h-4 w-4" /> <b>{quote.coupon.code}</b> applied
          {quote.coupon.description && <span className="hidden text-leaf/80 sm:inline">· {quote.coupon.description}</span>}
        </span>
        <button onClick={() => setCoupon("")} className="grid h-8 w-8 place-items-center rounded-full hover:bg-leaf/10" aria-label="Remove coupon">
          <X className="h-4 w-4" />
        </button>
      </div>
    );
  return (
    <div>
      <div className="flex gap-2">
        <label htmlFor="coupon" className="sr-only">Coupon code</label>
        <input
          id="coupon"
          value={code}
          onChange={(e) => setCode(e.target.value.toUpperCase())}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              apply();
            }
          }} placeholder="Coupon code" className="input h-12 uppercase" autoComplete="off" />
        <button type="button" onClick={apply} className="btn btn-outline h-12 px-5">Apply</button>
      </div>
      {coupon && quote?.couponError && (
        <p className="mt-2 flex items-center justify-between text-sm text-chilli">
          {quote.couponError}
          <button onClick={() => setCoupon("")} className="text-xs font-semibold underline">Clear</button>
        </p>
      )}
    </div>
  );
}
