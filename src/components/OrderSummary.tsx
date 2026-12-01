"use client";

import { inr } from "@/lib/brand";
import type { QuoteDTO } from "./store/useQuote";

export function SummaryRows({ quote, extraFee = 0, pincodeKnown }: { quote: QuoteDTO; extraFee?: number; pincodeKnown: boolean }) {
  return (
    <dl className="space-y-2.5 text-[0.95rem]">
      <div className="flex justify-between">
        <dt className="text-brown-soft">Subtotal</dt>
        <dd className="font-semibold">{inr(quote.subtotal)}</dd>
      </div>
      {quote.discount > 0 && (
        <div className="flex justify-between text-leaf">
          <dt>Discount {quote.coupon && `(${quote.coupon.code})`}</dt>
          <dd className="font-semibold">−{inr(quote.discount)}</dd>
        </div>
      )}
      <div className="flex justify-between">
        <dt className="text-brown-soft">Delivery</dt>
        <dd className="font-semibold">
          {quote.shipping === 0 ? <span className="text-leaf">Free</span> : quote.shipping != null ? inr(quote.shipping) : <span className="text-sm font-normal text-muted">{pincodeKnown ? "—" : "Enter PIN code"}</span>}
        </dd>
      </div>
      {extraFee > 0 && (
        <div className="flex justify-between">
          <dt className="text-brown-soft">Cash on delivery fee</dt>
          <dd className="font-semibold">{inr(extraFee)}</dd>
        </div>
      )}
      <div className="flex items-baseline justify-between border-t border-line pt-4">
        <dt className="font-bold">Total</dt>
        <dd className="text-2xl font-bold">{inr(quote.total + extraFee)}</dd>
      </div>
      <p className="text-right text-xs text-muted">Inclusive of all taxes</p>
    </dl>
  );
}
