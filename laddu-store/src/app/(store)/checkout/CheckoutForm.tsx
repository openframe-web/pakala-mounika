"use client";

import Link from "next/link";
import Script from "next/script";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Banknote, CreditCard, Gift, Landmark, Lock, ShieldCheck, Smartphone, Truck, Wallet } from "lucide-react";
import { inr } from "@/lib/brand";
import { INDIAN_STATES } from "@/lib/india";
import { deliveryWindow } from "@/lib/shipping";
import { useStore } from "@/components/store/StoreProvider";
import { useQuote } from "@/components/store/useQuote";
import { CouponField } from "@/components/CouponField";
import { SummaryRows } from "@/components/OrderSummary";
import { LineThumb, optionText } from "@/components/CartDrawer";
import { track } from "@/components/Analytics";

type Addr = { id: number; name: string; phone: string; line1: string; line2: string; city: string; state: string; pincode: string; isDefault: boolean };
type Method = "upi" | "card" | "netbanking" | "wallet" | "cod";

declare global {
  interface Window {
    Razorpay?: new (opts: Record<string, unknown>) => { open: () => void; on: (e: string, cb: (r: unknown) => void) => void };
  }
}

const METHODS: { id: Method; label: string; hint: string; Icon: typeof Smartphone }[] = [
  { id: "upi", label: "UPI", hint: "GPay, PhonePe, Paytm, BHIM or any UPI app", Icon: Smartphone },
  { id: "card", label: "Debit / credit card", hint: "Visa, Mastercard, RuPay, Amex", Icon: CreditCard },
  { id: "netbanking", label: "Net banking", hint: "All major Indian banks", Icon: Landmark },
  { id: "wallet", label: "Wallets", hint: "Paytm, PhonePe, Amazon Pay and more", Icon: Wallet },
];

export function CheckoutForm({
  user,
  addresses,
  cod,
  codFee,
  gateway,
}: {
  user: { name: string; email: string; phone: string } | null;
  addresses: Addr[];
  cod: boolean;
  codFee: number;
  gateway: "razorpay" | "demo" | "none";
}) {
  const router = useRouter();
  const { lines, ready, clear, coupon, setPincode, pincode: savedPin } = useStore();
  const def = addresses.find((a) => a.isDefault) ?? addresses[0];
  const [f, setF] = useState({
    email: user?.email ?? "",
    phone: def?.phone ?? user?.phone ?? "",
    name: def?.name ?? user?.name ?? "",
    line1: def?.line1 ?? "",
    line2: def?.line2 ?? "",
    city: def?.city ?? "",
    state: def?.state ?? "Telangana",
    pincode: def?.pincode ?? savedPin ?? "",
    giftMessage: "",
    notes: "",
  });
  const [isGift, setIsGift] = useState(false);
  const [saveAddress, setSaveAddress] = useState<boolean>(Boolean(user) && !def);
  const [method, setMethod] = useState<Method>("upi");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<{ msg: string; field?: string } | null>(null);
  const pinValid = /^[1-9]\d{5}$/.test(f.pincode);
  const { quote } = useQuote({ pincode: pinValid ? f.pincode : undefined, email: f.email.includes("@") ? f.email : undefined, phone: f.phone.length === 10 ? f.phone : undefined });

  useEffect(() => {
    if (pinValid) setPincode(f.pincode);
  }, [f.pincode, pinValid, setPincode]);
  useEffect(() => {
    if (ready && lines.length) track("begin_checkout", { currency: "INR" });
  }, [ready, lines.length]);

  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => setF((s) => ({ ...s, [k]: e.target.value }));
  const extraFee = method === "cod" ? codFee : 0;
  const eta = quote?.delivery ? deliveryWindow(quote.delivery.minDays, quote.delivery.maxDays) : null;

  async function placeOrder(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          lines: lines.map((l) => ({ variantId: l.variantId, qty: l.qty, options: l.options })),
          couponCode: coupon || null,
          email: f.email.trim(),
          phone: f.phone.replace(/\D/g, "").slice(-10),
          name: f.name,
          address: { line1: f.line1, line2: f.line2 || undefined, city: f.city, state: f.state, pincode: f.pincode },
          paymentMethod: method,
          giftMessage: isGift ? f.giftMessage : null,
          notes: f.notes || null,
          saveAddress,
        }),
      });
      const d = await res.json();
      if (!res.ok) {
        setError({ msg: d.error ?? "Something went wrong.", field: d.field });
        setSubmitting(false);
        return;
      }
      track("add_payment_info", { currency: "INR", value: d.total, payment_type: method });
      const done = (num: string, token: string) => {
        track("purchase", { transaction_id: num, currency: "INR", value: d.total });
        clear();
        router.push(`/orders/${num}?t=${token}&new=1`);
      };
      if (d.mode === "cod") return done(d.number, d.token);
      if (d.mode === "demo") {
        router.push(`/pay/${d.number}?t=${d.token}&m=${method}`);
        return;
      }
      if (d.mode === "razorpay") {
        if (!window.Razorpay) throw new Error("Payment window failed to load. Please check your connection.");
        const rz = new window.Razorpay({
          key: d.razorpay.key,
          amount: d.razorpay.amount,
          currency: "INR",
          name: d.razorpay.name,
          description: `Order ${d.number}`,
          order_id: d.razorpay.orderId,
          prefill: { ...d.razorpay.prefill, method: method === "wallet" ? undefined : method },
          theme: { color: "#2e1a10" },
          handler: async (r: Record<string, string>) => {
            const v = await fetch("/api/payments/razorpay/verify", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ number: d.number, ...r }),
            });
            if (v.ok) done(d.number, d.token);
            else router.push(`/orders/${d.number}?t=${d.token}`);
          },
          modal: {
            ondismiss: () => {
              setSubmitting(false);
              setError({ msg: "Payment was cancelled. Your order is saved; you can try again from the order page or here." });
            },
          },
        });
        rz.open();
      }
    } catch (err) {
      setError({ msg: err instanceof Error ? err.message : "Something went wrong." });
      setSubmitting(false);
    }
  }

  if (!ready) return <div className="container-x min-h-[80vh] py-14" aria-busy="true" />;
  if (!lines.length)
    return (
      <div className="container-x py-24 text-center">
        <h1 className="text-4xl">Your cart is empty</h1>
        <p className="mt-3 text-brown-soft">Add something delicious before checking out.</p>
        <Link href="/shop" className="btn btn-primary mt-6">Go to the shop</Link>
      </div>
    );

  const fieldErr = (k: string) => (error?.field?.endsWith(k) ? "border-chilli" : "");

  return (
    <div className="bg-cream/40">
      {gateway === "razorpay" && <Script src="https://checkout.razorpay.com/v1/checkout.js" strategy="afterInteractive" />}
      <div className="container-x py-10 sm:py-14">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <h1 className="text-[2.6rem] leading-none sm:text-[3.2rem]">Checkout</h1>
          <p className="flex items-center gap-2 text-sm font-semibold text-leaf">
            <Lock className="h-4 w-4" /> Secure, encrypted checkout
          </p>
        </div>
        {!user && (
          <p className="mt-4 text-sm text-brown-soft">
            Have an account?{" "}
            <Link href="/account?next=/checkout" className="font-semibold text-saffron-deep underline underline-offset-4">Sign in</Link> for faster checkout and order history. No account needed to order.
          </p>
        )}

        <form onSubmit={placeOrder} className="mt-8 grid gap-8 lg:grid-cols-[1fr_26rem]">
          <div className="space-y-6">
            <section className="card p-6 sm:p-8" aria-labelledby="h-contact">
              <h2 id="h-contact" className="font-display text-2xl">1. Contact</h2>
              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="label" htmlFor="email">Email</label>
                  <input id="email" type="email" required autoComplete="email" value={f.email} onChange={set("email")} className={`input ${fieldErr("email")}`} />
                </div>
                <div>
                  <label className="label" htmlFor="phone">Mobile number</label>
                  <div className="flex">
                    <span className="grid place-items-center rounded-l-[0.85rem] border border-r-0 border-line bg-sand/60 px-3 text-sm font-semibold">+91</span>
                    <input id="phone" type="tel" required inputMode="numeric" autoComplete="tel-national" pattern="[6-9][0-9]{9}" maxLength={10} value={f.phone} onChange={(e) => setF((s) => ({ ...s, phone: e.target.value.replace(/\D/g, "") }))} className={`input rounded-l-none ${fieldErr("phone")}`} />
                  </div>
                  <p className="mt-1 text-xs text-muted">For delivery updates. We never share it.</p>
                </div>
              </div>
            </section>

            <section className="card p-6 sm:p-8" aria-labelledby="h-addr">
              <h2 id="h-addr" className="font-display text-2xl">2. Delivery address</h2>
              {addresses.length > 0 && (
                <div className="mt-5 grid gap-2 sm:grid-cols-2">
                  {addresses.map((a) => (
                    <button
                      type="button"
                      key={a.id}
                      onClick={() => setF((s) => ({ ...s, name: a.name, phone: a.phone, line1: a.line1, line2: a.line2, city: a.city, state: a.state, pincode: a.pincode }))}
                      className={`rounded-2xl border p-4 text-left text-sm transition ${f.line1 === a.line1 && f.pincode === a.pincode ? "border-cocoa bg-white shadow-soft" : "border-line hover:border-brown-soft"}`}
                    >
                      <b>{a.name}</b>
                      <span className="mt-1 block text-muted">{a.line1}, {a.city} {a.pincode}</span>
                    </button>
                  ))}
                </div>
              )}
              <div className="mt-5 grid gap-4 sm:grid-cols-6">
                <div className="sm:col-span-6">
                  <label className="label" htmlFor="name">Full name</label>
                  <input id="name" required autoComplete="name" value={f.name} onChange={set("name")} className={`input ${fieldErr("name")}`} />
                </div>
                <div className="sm:col-span-6">
                  <label className="label" htmlFor="line1">House / flat, street</label>
                  <input id="line1" required autoComplete="address-line1" value={f.line1} onChange={set("line1")} className={`input ${fieldErr("line1")}`} />
                </div>
                <div className="sm:col-span-6">
                  <label className="label" htmlFor="line2">Area, landmark (optional)</label>
                  <input id="line2" autoComplete="address-line2" value={f.line2} onChange={set("line2")} className="input" />
                </div>
                <div className="sm:col-span-2">
                  <label className="label" htmlFor="pincode">PIN code</label>
                  <input id="pincode" required inputMode="numeric" autoComplete="postal-code" maxLength={6} value={f.pincode} onChange={(e) => setF((s) => ({ ...s, pincode: e.target.value.replace(/\D/g, "") }))} className={`input ${fieldErr("pincode")}`} />
                </div>
                <div className="sm:col-span-2">
                  <label className="label" htmlFor="city">City</label>
                  <input id="city" required autoComplete="address-level2" value={f.city} onChange={set("city")} className="input" />
                </div>
                <div className="sm:col-span-2">
                  <label className="label" htmlFor="state">State</label>
                  <select id="state" required autoComplete="address-level1" value={f.state} onChange={set("state")} className="input">
                    {INDIAN_STATES.map((s) => <option key={s}>{s}</option>)}
                  </select>
                </div>
              </div>
              {pinValid && quote?.delivery && (
                <p className="mt-4 flex items-center gap-2 rounded-2xl bg-cream p-3.5 text-sm">
                  <Truck className="h-4 w-4 text-saffron-deep" />
                  Estimated delivery to {quote.delivery.region ?? f.pincode}: <b>{eta}</b>
                </p>
              )}
              {user && (
                <label className="mt-4 flex items-center gap-2 text-sm">
                  <input type="checkbox" checked={saveAddress} onChange={(e) => setSaveAddress(e.target.checked)} className="h-4 w-4 accent-[#2e1a10]" /> Save this address to my account
                </label>
              )}
              <div className="mt-5 border-t border-line pt-5">
                <label className="flex items-center gap-2 text-sm font-semibold">
                  <input type="checkbox" checked={isGift} onChange={(e) => setIsGift(e.target.checked)} className="h-4 w-4 accent-[#2e1a10]" />
                  <Gift className="h-4 w-4 text-saffron-deep" /> This is a gift. Add a message.
                </label>
                {isGift && (
                  <textarea value={f.giftMessage} onChange={set("giftMessage")} maxLength={300} rows={3} placeholder="Happy Sankranti! With love from…" className="input mt-3" aria-label="Gift message" />
                )}
                <details className="mt-3 text-sm">
                  <summary className="cursor-pointer font-semibold text-brown-soft">Add delivery instructions</summary>
                  <textarea value={f.notes} onChange={set("notes")} maxLength={500} rows={2} className="input mt-2" aria-label="Delivery instructions" />
                </details>
              </div>
            </section>

            <section className="card p-6 sm:p-8" aria-labelledby="h-pay">
              <h2 id="h-pay" className="font-display text-2xl">3. Payment</h2>
              <div className="mt-5 grid gap-2.5" role="radiogroup" aria-labelledby="h-pay">
                {[...METHODS, ...(cod ? [{ id: "cod" as Method, label: "Cash on delivery", hint: codFee ? `${inr(codFee)} handling fee` : "Pay when it arrives", Icon: Banknote }] : [])].map(({ id, label, hint, Icon }) => (
                  <label key={id} className={`flex cursor-pointer items-center gap-4 rounded-2xl border-[1.5px] p-4 transition ${method === id ? "border-cocoa bg-white shadow-soft" : "border-line hover:border-brown-soft"}`}>
                    <input type="radio" name="method" value={id} checked={method === id} onChange={() => setMethod(id)} className="h-4 w-4 accent-[#2e1a10]" />
                    <Icon className="h-5 w-5 text-saffron-deep" />
                    <span className="flex-1">
                      <span className="block font-bold">{label}</span>
                      <span className="text-sm text-muted">{hint}</span>
                    </span>
                  </label>
                ))}
              </div>
              <p className="mt-4 flex items-start gap-2 text-xs text-muted">
                <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-leaf" />
                {gateway === "demo"
                  ? "Test mode: payments are simulated because no payment gateway keys are configured. No money will be charged."
                  : "Payments are processed securely by Razorpay. We never see or store your card or UPI details."}
              </p>
            </section>
          </div>

          <aside className="h-fit space-y-4 lg:sticky lg:top-28">
            <div className="card p-6">
              <h2 className="font-display text-2xl">Your order</h2>
              <ul className="mt-4 max-h-72 space-y-4 overflow-y-auto pr-1">
                {(quote?.lines ?? []).map((l) => (
                  <li key={`${l.variantId}-${JSON.stringify(l.options)}`} className="flex items-center gap-3">
                    <span className="relative">
                      <LineThumb image={l.image} art={l.art} name={l.name} />
                      <span className="absolute -right-1.5 -top-1.5 grid h-6 min-w-6 place-items-center rounded-full bg-cocoa px-1 text-xs font-bold text-ivory">{l.qty}</span>
                    </span>
                    <span className="flex-1 text-sm">
                      <b className="block font-display text-base font-normal">{l.name}</b>
                      <span className="text-muted">{l.variantLabel}{optionText(l.options) && ` · ${optionText(l.options)}`}</span>
                      {l.problem && <span className="block text-xs font-bold text-chilli">{l.problem}</span>}
                    </span>
                    <span className="text-sm font-bold">{inr(l.lineTotal)}</span>
                  </li>
                ))}
              </ul>
              <div className="mt-5 border-t border-line pt-5">
                <CouponField quote={quote} />
              </div>
              <div className="mt-5">{quote ? <SummaryRows quote={quote} extraFee={extraFee} pincodeKnown={pinValid} /> : <div className="h-32 animate-pulse rounded-2xl bg-sand/50" />}</div>
              {error && (
                <p role="alert" className="mt-4 rounded-2xl bg-chilli/10 p-3 text-sm font-semibold text-chilli">
                  {error.msg}
                </p>
              )}
              <button disabled={submitting || !quote || gateway === "none" && method !== "cod"} className="btn btn-saffron mt-5 h-14 w-full text-base">
                <Lock className="h-4 w-4" />
                {submitting ? "Processing…" : method === "cod" ? `Place order · ${inr((quote?.total ?? 0) + extraFee)}` : `Pay ${inr((quote?.total ?? 0) + extraFee)}`}
              </button>
              <p className="mt-3 text-center text-xs text-muted">
                By placing this order you agree to our <Link href="/policies/terms" className="underline">terms</Link> and{" "}
                <Link href="/policies/refunds" className="underline">refund policy</Link>.
              </p>
            </div>
          </aside>
        </form>
      </div>
    </div>
  );
}
