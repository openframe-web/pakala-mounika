"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { CreditCard, Landmark, Lock, Smartphone, Wallet, FlaskConical } from "lucide-react";
import { inr } from "@/lib/brand";

const TABS = [
  { id: "upi", label: "UPI", Icon: Smartphone },
  { id: "card", label: "Card", Icon: CreditCard },
  { id: "netbanking", label: "Net banking", Icon: Landmark },
  { id: "wallet", label: "Wallet", Icon: Wallet },
] as const;

export function DemoGateway({ number, token, total, method, email }: { number: string; token: string; total: number; method: (typeof TABS)[number]["id"]; email: string }) {
  const router = useRouter();
  const [tab, setTab] = useState(method);
  const [busy, setBusy] = useState(false);
  async function pay() {
    setBusy(true);
    const r = await fetch("/api/payments/demo", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ number, token, method: tab }) });
    if (r.ok) {
      router.push(`/orders/${number}?t=${token}&new=1`);
    } else setBusy(false);
  }
  return (
    <div className="grid min-h-[70vh] place-items-center bg-cream/50 px-4 py-12">
      <div className="w-full max-w-md overflow-hidden rounded-[1.6rem] border border-line bg-white shadow-lift">
        <div className="flex items-center gap-2 bg-turmeric/25 px-5 py-2.5 text-xs font-bold text-brown">
          <FlaskConical className="h-4 w-4" /> TEST MODE: no real payment will be taken
        </div>
        <div className="bg-cocoa px-6 py-5 text-ivory">
          <p className="text-xs uppercase tracking-[0.2em] text-gold-soft">Order {number}</p>
          <p className="mt-1 text-3xl font-bold">{inr(total)}</p>
          <p className="text-xs text-ivory/60">{email}</p>
        </div>
        <div className="grid grid-cols-4 border-b border-line">
          {TABS.map(({ id, label, Icon }) => (
            <button key={id} onClick={() => setTab(id)} className={`flex flex-col items-center gap-1 py-3 text-xs font-semibold ${tab === id ? "border-b-2 border-saffron-deep text-cocoa" : "text-muted"}`}>
              <Icon className="h-5 w-5" /> {label}
            </button>
          ))}
        </div>
        <div className="space-y-3 p-6 text-sm">
          {tab === "upi" && <input className="input" defaultValue="success@upi" aria-label="UPI ID" />}
          {tab === "card" && (
            <>
              <input className="input" defaultValue="4111 1111 1111 1111" aria-label="Card number" />
              <div className="grid grid-cols-2 gap-3">
                <input className="input" defaultValue="12/30" aria-label="Expiry" />
                <input className="input" defaultValue="123" aria-label="CVV" />
              </div>
            </>
          )}
          {tab === "netbanking" && (
            <select className="input" aria-label="Bank">
              <option>State Bank of India</option>
              <option>HDFC Bank</option>
              <option>ICICI Bank</option>
              <option>Axis Bank</option>
            </select>
          )}
          {tab === "wallet" && (
            <select className="input" aria-label="Wallet">
              <option>Paytm</option>
              <option>PhonePe</option>
              <option>Amazon Pay</option>
            </select>
          )}
          <button onClick={pay} disabled={busy} className="btn btn-saffron h-13 w-full text-base">
            <Lock className="h-4 w-4" /> {busy ? "Processing…" : `Pay ${inr(total)}`}
          </button>
          <button onClick={() => router.push(`/orders/${number}?t=${token}`)} className="w-full py-2 text-center text-sm font-semibold text-muted hover:text-cocoa">
            Cancel payment
          </button>
        </div>
      </div>
    </div>
  );
}
