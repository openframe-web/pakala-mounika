"use client";

import Script from "next/script";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Lock } from "lucide-react";

export function RetryPayment({ number, token }: { number: string; token: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  async function retry() {
    setBusy(true);
    setErr("");
    const r = await fetch("/api/payments/retry", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ number, token }) });
    const d = await r.json();
    if (!r.ok) {
      setErr(d.error ?? "Couldn't start payment.");
      setBusy(false);
      return;
    }
    if (d.mode === "demo") {
      router.push(d.url);
      return;
    }
    if (!window.Razorpay) {
      setErr("Payment window failed to load. Please refresh.");
      setBusy(false);
      return;
    }
    const rz = new window.Razorpay({
      key: d.razorpay.key,
      amount: d.razorpay.amount,
      currency: "INR",
      name: d.razorpay.name,
      order_id: d.razorpay.orderId,
      prefill: d.razorpay.prefill,
      theme: { color: "#2e1a10" },
      handler: async (resp: Record<string, string>) => {
        await fetch("/api/payments/razorpay/verify", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ number, ...resp }) });
        router.push(`/orders/${number}?t=${token}&new=1`);
      },
      modal: { ondismiss: () => setBusy(false) },
    });
    rz.open();
  }
  return (
    <>
      <Script src="https://checkout.razorpay.com/v1/checkout.js" strategy="lazyOnload" />
      <button onClick={retry} disabled={busy} className="btn btn-saffron h-14 px-8 text-base">
        <Lock className="h-4 w-4" /> {busy ? "Opening…" : "Complete payment"}
      </button>
      {err && <p className="mt-3 text-sm text-chilli">{err}</p>}
    </>
  );
}
