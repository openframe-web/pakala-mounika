import Link from "next/link";
import { notFound } from "next/navigation";
import { eq } from "drizzle-orm";
import { getDb, schema } from "@/lib/db";
import { getOrderByNumber } from "@/lib/orders";
import { inr } from "@/lib/brand";
import { setOrderStatus } from "@/lib/admin-actions";
import { STATUS_LABEL } from "@/lib/order-status";
import { Badge, PageTitle, Panel, Saved } from "../../ui";
import { PrintButton } from "./PrintButton";

export const metadata = { title: "Order" };

export default async function OrderDetail({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ saved?: string }> }) {
  const db = await getDb();
  const [o] = await db.select().from(schema.orders).where(eq(schema.orders.id, Number((await params).id)));
  if (!o) notFound();
  const { items, events } = (await getOrderByNumber(o.number))!;
  const wa = `91${o.phone}`;
  return (
    <>
      <Link href="/admin/orders" className="text-sm font-semibold text-muted hover:text-cocoa">← Orders</Link>
      <PageTitle title={`Order ${o.number}`} sub={<>{o.createdAt.toLocaleString("en-IN", { timeZone: "Asia/Kolkata" })} · <Badge status={o.status} /></>} action={<PrintButton />} />
      <Saved show={Boolean((await searchParams).saved)} text="Order updated. The customer has been notified by email." />
      <div className="grid gap-6 xl:grid-cols-[1.4fr_1fr]">
        <div className="space-y-6">
          <Panel title="Items">
            <table className="w-full text-sm">
              <tbody className="divide-y divide-line">
                {items.map((i) => (
                  <tr key={i.id}>
                    <td className="py-2.5">
                      <b>{i.name}</b> · {i.variantLabel}
                      {i.options && Object.keys(i.options).length > 0 && <span className="block text-xs text-muted">{Object.entries(i.options).map(([k, v]) => `${k}: ${v}`).join(" · ")}</span>}
                    </td>
                    <td className="py-2.5 text-right tabular-nums">{inr(i.unitPrice)} × {i.qty}</td>
                    <td className="py-2.5 text-right font-bold tabular-nums">{inr(i.lineTotal)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <dl className="mt-4 space-y-1.5 border-t border-line pt-4 text-sm">
              <div className="flex justify-between"><dt>Subtotal</dt><dd>{inr(o.subtotal)}</dd></div>
              {o.discount > 0 && <div className="flex justify-between text-leaf"><dt>Discount ({o.couponCode})</dt><dd>−{inr(o.discount)}</dd></div>}
              <div className="flex justify-between"><dt>Delivery</dt><dd>{inr(o.shipping)}</dd></div>
              <div className="flex justify-between text-base font-bold"><dt>Total</dt><dd>{inr(o.total)}</dd></div>
              <div className="flex justify-between text-muted"><dt>Payment</dt><dd>{o.paymentProvider} · {o.paymentMethod} {o.paymentRef && `· ${o.paymentRef}`}</dd></div>
            </dl>
          </Panel>
          <Panel title="Timeline">
            <ol className="space-y-3 text-sm">
              {events.map((e) => (
                <li key={e.id} className="flex gap-3">
                  <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-saffron-deep" />
                  <span><b>{STATUS_LABEL[e.status] ?? e.status}</b>{e.note && ` · ${e.note}`}<span className="block text-xs text-muted">{e.createdAt.toLocaleString("en-IN", { timeZone: "Asia/Kolkata" })}</span></span>
                </li>
              ))}
            </ol>
          </Panel>
        </div>
        <div className="space-y-6">
          <Panel title="Update status">
            <form action={setOrderStatus} className="space-y-3 text-sm">
              <input type="hidden" name="id" value={o.id} />
              <select name="status" defaultValue={o.status} className="input" aria-label="Status">
                {Object.entries(STATUS_LABEL).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
              </select>
              <div className="grid grid-cols-2 gap-2">
                <input name="courier" defaultValue={o.courier ?? ""} placeholder="Courier" className="input" aria-label="Courier" />
                <input name="trackingNumber" defaultValue={o.trackingNumber ?? ""} placeholder="Tracking no." className="input" aria-label="Tracking number" />
              </div>
              <input name="trackingUrl" type="url" defaultValue={o.trackingUrl ?? ""} placeholder="Tracking link (https://…)" className="input" aria-label="Tracking link" />
              <input name="note" placeholder="Internal note (optional)" className="input" aria-label="Note" />
              <button className="btn btn-primary w-full">Save & notify customer</button>
            </form>
          </Panel>
          <Panel title="Customer">
            <p className="text-sm leading-relaxed">
              <b>{o.name}</b><br />{o.email}<br />+91 {o.phone}
            </p>
            <p className="mt-3 text-sm leading-relaxed text-brown-soft">
              {o.address.line1}<br />{o.address.line2 && <>{o.address.line2}<br /></>}{o.address.city}, {o.address.state} {o.address.pincode}
            </p>
            {o.giftMessage && <p className="mt-3 rounded-xl bg-cream p-3 text-sm italic">Gift message: “{o.giftMessage}”</p>}
            {o.notes && <p className="mt-3 rounded-xl bg-sand/50 p-3 text-sm">Notes: {o.notes}</p>}
            <a href={`https://wa.me/${wa}?text=${encodeURIComponent(`Hello ${o.name.split(" ")[0]}! An update on your order ${o.number}:`)}`} target="_blank" rel="noopener noreferrer" className="btn btn-outline mt-4 min-h-10 w-full">
              Message on WhatsApp
            </a>
          </Panel>
        </div>
      </div>
    </>
  );
}
