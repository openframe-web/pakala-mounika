import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CheckCircle2, ChefHat, CircleDashed, Package, PartyPopper, Truck, XCircle } from "lucide-react";
import { getOrderByNumber } from "@/lib/orders";
import { getSessionUser } from "@/lib/auth";
import { brand, inr, whatsappLink } from "@/lib/brand";
import { STATUS_FLOW, STATUS_LABEL, STATUS_NOTE } from "@/lib/order-status";
import { RetryPayment } from "./RetryPayment";
import { ClearCartOnMount } from "./ClearCart";

export const metadata: Metadata = { title: "Your order", robots: { index: false } };

const ICONS = { paid: CheckCircle2, preparing: ChefHat, shipped: Truck, delivered: Package } as const;

export default async function OrderPage({ params, searchParams }: { params: Promise<{ number: string }>; searchParams: Promise<{ t?: string; new?: string }> }) {
  const { number } = await params;
  const { t, new: isNew } = await searchParams;
  const data = await getOrderByNumber(number);
  if (!data) notFound();
  const user = await getSessionUser();
  const { order: o, items, events } = data;
  const allowed = o.accessToken === t || (user && (user.id === o.userId || user.role === "admin"));
  if (!allowed) notFound();

  const stepIndex = STATUS_FLOW.indexOf(o.status as (typeof STATUS_FLOW)[number]);
  const cancelled = o.status === "cancelled" || o.status === "refunded";
  const pending = o.status === "pending_payment";
  const at = (s: string) => events.findLast((e) => e.status === s)?.createdAt;
  const fmt = (d?: Date) => d?.toLocaleString("en-IN", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit", timeZone: "Asia/Kolkata" });

  return (
    <div className="bg-cream/40">
      {isNew && !pending && <ClearCartOnMount />}
      <div className="container-x max-w-5xl py-12 sm:py-16">
        <div className="text-center">
          {pending ? (
            <CircleDashed className="mx-auto h-14 w-14 text-saffron-deep" />
          ) : cancelled ? (
            <XCircle className="mx-auto h-14 w-14 text-chilli" />
          ) : (
            <span className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-leaf/10">
              <PartyPopper className="h-8 w-8 text-leaf" />
            </span>
          )}
          <p className="eyebrow mt-5">Order {o.number}</p>
          <h1 className="mt-3 text-[2.4rem] leading-tight sm:text-[3.2rem]">
            {pending ? "Almost there" : cancelled ? STATUS_LABEL[o.status] : isNew ? `Thank you, ${o.name.split(" ")[0]}!` : STATUS_LABEL[o.status]}
          </h1>
          <p className="mx-auto mt-3 max-w-xl text-brown-soft">
            {pending
              ? "We haven't received your payment yet. Complete it below and we'll start cooking."
              : isNew
                ? `Your order is confirmed. A confirmation has been sent to ${o.email}. We'll start making it fresh for you.`
                : STATUS_NOTE[o.status]}
          </p>
          {pending && (
            <div className="mt-6">
              <RetryPayment number={o.number} token={o.accessToken} />
            </div>
          )}
        </div>

        {!pending && !cancelled && (
          <ol className="mx-auto mt-12 grid max-w-3xl grid-cols-4 gap-2" aria-label="Order progress">
            {STATUS_FLOW.map((s, i) => {
              const Icon = ICONS[s];
              const done = i <= stepIndex;
              return (
                <li key={s} className="relative flex flex-col items-center text-center">
                  {i > 0 && <span className={`absolute right-1/2 top-6 h-0.5 w-full -translate-y-1/2 ${i <= stepIndex ? "bg-saffron-deep" : "bg-parchment"}`} aria-hidden />}
                  <span className={`relative grid h-12 w-12 place-items-center rounded-full border-2 ${done ? "border-saffron-deep bg-saffron-deep text-white" : "border-parchment bg-ivory text-muted"}`}>
                    <Icon className="h-5 w-5" />
                  </span>
                  <span className={`mt-3 text-xs font-bold sm:text-sm ${done ? "text-cocoa" : "text-muted"}`}>{STATUS_LABEL[s]}</span>
                  <span className="text-[0.7rem] text-muted">{fmt(at(s))}</span>
                </li>
              );
            })}
          </ol>
        )}

        {o.trackingUrl && (
          <div className="mx-auto mt-8 flex max-w-3xl flex-col items-center justify-between gap-3 rounded-2xl border border-line bg-white p-5 sm:flex-row">
            <p className="text-sm">
              Shipped with <b>{o.courier}</b> · Tracking no. <b>{o.trackingNumber}</b>
            </p>
            <a href={o.trackingUrl} target="_blank" rel="noopener noreferrer" className="btn btn-primary min-h-10">
              Track parcel
            </a>
          </div>
        )}

        <div className="mt-12 grid gap-6 lg:grid-cols-[1fr_20rem]">
          <section className="card p-6 sm:p-8">
            <h2 className="font-display text-2xl">Order details</h2>
            <ul className="mt-5 divide-y divide-line">
              {items.map((i) => (
                <li key={i.id} className="flex justify-between gap-4 py-3 text-sm">
                  <span>
                    <b className="font-display text-base font-normal">{i.name}</b>
                    <span className="block text-muted">
                      {i.variantLabel} × {i.qty}
                      {i.options?.garlic && ` · ${i.options.garlic === "with" ? "With garlic" : "No garlic"}`}
                      {i.options?.packing && ` · ${i.options.packing === "jar" ? "Jar" : "Pouch"}`}
                    </span>
                  </span>
                  <span className="font-bold">{inr(i.lineTotal)}</span>
                </li>
              ))}
            </ul>
            <dl className="mt-4 space-y-2 border-t border-line pt-4 text-sm">
              <div className="flex justify-between"><dt className="text-muted">Subtotal</dt><dd>{inr(o.subtotal)}</dd></div>
              {o.discount > 0 && <div className="flex justify-between text-leaf"><dt>Discount ({o.couponCode})</dt><dd>−{inr(o.discount)}</dd></div>}
              <div className="flex justify-between"><dt className="text-muted">Delivery</dt><dd>{o.shipping ? inr(o.shipping) : "Free"}</dd></div>
              <div className="flex justify-between border-t border-line pt-3 text-base font-bold"><dt>{pending ? "Amount due" : "Total paid"}</dt><dd>{inr(o.total)}</dd></div>
            </dl>
          </section>
          <aside className="space-y-4">
            <div className="card p-6 text-sm">
              <h3 className="font-display text-lg">Delivering to</h3>
              <p className="mt-2 leading-relaxed text-brown-soft">
                {o.address.name}<br />
                {o.address.line1}<br />
                {o.address.line2 && <>{o.address.line2}<br /></>}
                {o.address.city}, {o.address.state} {o.address.pincode}<br />
                +91 {o.phone}
              </p>
              {o.giftMessage && (
                <p className="mt-4 rounded-xl bg-cream p-3 italic">“{o.giftMessage}”</p>
              )}
            </div>
            <div className="card p-6 text-sm">
              <h3 className="font-display text-lg">Need help?</h3>
              <p className="mt-2 text-brown-soft">Questions or changes? Message us with your order number.</p>
              <a href={whatsappLink(`Hi! A question about order ${o.number}.`)} target="_blank" rel="noopener noreferrer" className="btn btn-outline mt-4 min-h-10 w-full">
                WhatsApp us
              </a>
              <p className="mt-3 text-center text-xs text-muted">or email {brand.email}</p>
            </div>
          </aside>
        </div>
        <p className="mt-10 text-center">
          <Link href="/shop" className="font-semibold text-saffron-deep underline underline-offset-4">Continue shopping</Link>
        </p>
      </div>
    </div>
  );
}
