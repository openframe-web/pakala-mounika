import Link from "next/link";
import { desc, eq, sql } from "drizzle-orm";
import { AlertTriangle } from "lucide-react";
import { getDb, schema } from "@/lib/db";
import { inr } from "@/lib/brand";
import { demoPaymentsAllowed, razorpayConfigured } from "@/lib/payments";
import { lowStock, salesByDay, salesSummary, statusCounts, topProducts } from "@/lib/reports";
import { BarChart, RankBars, Stat } from "./Charts";
import { Badge, PageTitle, Panel } from "./ui";

export const metadata = { title: "Dashboard" };

export default async function AdminHome() {
  const db = await getDb();
  const [summary, days, top, counts, low, recent, pendingReviews] = await Promise.all([
    salesSummary(30),
    salesByDay(30),
    topProducts(30, 6),
    statusCounts(),
    lowStock(10),
    db.select().from(schema.orders).orderBy(desc(schema.orders.createdAt)).limit(8),
    db.select({ n: sql<number>`count(*)::int` }).from(schema.reviews).where(eq(schema.reviews.approved, false)),
  ]);
  const toFulfil = counts.filter((c) => c.status === "paid" || c.status === "preparing").reduce((s, c) => s + c.n, 0);
  const pct = (a: number, b: number) => (b ? ((a - b) / b) * 100 : null);

  const setup = [
    !razorpayConfigured() && (demoPaymentsAllowed() ? "Payments are in TEST mode. Add Razorpay keys to accept real payments." : "No payment gateway configured."),
    !process.env.RESEND_API_KEY && "Emails are saved to the outbox but not sent. Add a Resend API key to send them.",
    !process.env.NEXT_PUBLIC_WHATSAPP_NUMBER && "Set your WhatsApp number, phone, email and FSSAI licence number in the environment.",
  ].filter(Boolean) as string[];

  return (
    <>
      <PageTitle title="Dashboard" sub="Last 30 days" action={<Link href="/admin/orders?status=paid" className="btn btn-saffron min-h-11">{toFulfil} order{toFulfil === 1 ? "" : "s"} to fulfil</Link>} />
      {setup.length > 0 && (
        <div className="mb-6 rounded-2xl border border-turmeric/50 bg-turmeric/10 p-4 text-sm">
          <p className="flex items-center gap-2 font-bold"><AlertTriangle className="h-4 w-4 text-saffron-deep" /> Finish setting up your store</p>
          <ul className="mt-2 list-disc space-y-1 pl-6 text-brown">{setup.map((s) => <li key={s}>{s}</li>)}</ul>
        </div>
      )}
      <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        <Stat label="Revenue" value={inr(summary.revenue)} delta={pct(summary.revenue, summary.prevRevenue)} />
        <Stat label="Orders" value={String(summary.orders)} delta={pct(summary.orders, summary.prevOrders)} />
        <Stat label="Avg. order value" value={inr(summary.aov)} />
        <Stat label="Customers" value={String(summary.customers)} />
      </div>
      <div className="mt-6 grid gap-6 xl:grid-cols-[1.6fr_1fr]">
        <Panel title="Revenue by day" action={<Link href="/admin/reports" className="text-sm font-semibold text-saffron-deep">Full report →</Link>}>
          <BarChart data={days} />
        </Panel>
        <Panel title="Top products">
          <RankBars rows={top.map((t) => ({ name: t.name, value: t.revenue, sub: `${t.units} sold` }))} />
        </Panel>
      </div>
      <div className="mt-6 grid gap-6 xl:grid-cols-[1.6fr_1fr]">
        <Panel title="Recent orders" action={<Link href="/admin/orders" className="text-sm font-semibold text-saffron-deep">All orders →</Link>}>
          {recent.length === 0 ? (
            <p className="text-sm text-muted">No orders yet.</p>
          ) : (
            <ul className="divide-y divide-line">
              {recent.map((o) => (
                <li key={o.id}>
                  <Link href={`/admin/orders/${o.id}`} className="grid grid-cols-[1fr_auto] items-center gap-x-4 gap-y-1 py-3 text-sm hover:text-saffron-deep sm:grid-cols-[8rem_1fr_auto_auto]">
                    <b>{o.number}</b>
                    <span className="truncate text-muted">{o.name}</span>
                    <Badge status={o.status} />
                    <span className="text-right font-bold tabular-nums">{inr(o.total)}</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Panel>
        <div className="space-y-6">
          <Panel title="Low stock">
            {low.length === 0 ? (
              <p className="text-sm text-muted">All variants are well stocked.</p>
            ) : (
              <ul className="space-y-2 text-sm">
                {low.map((l) => (
                  <li key={`${l.id}-${l.label}`} className="flex justify-between gap-3">
                    <Link href={`/admin/products/${l.id}`} className="truncate hover:text-saffron-deep">{l.name} · {l.label}</Link>
                    <span className={`font-bold ${l.stock === 0 ? "text-chilli" : "text-saffron-deep"}`}>{l.stock === 0 ? "Sold out" : `${l.stock} left`}</span>
                  </li>
                ))}
              </ul>
            )}
          </Panel>
          <Panel title="Needs attention">
            <ul className="space-y-2 text-sm">
              <li className="flex justify-between"><Link href="/admin/reviews" className="hover:text-saffron-deep">Reviews awaiting approval</Link><b>{pendingReviews[0].n}</b></li>
              {counts.map((c) => (
                <li key={c.status} className="flex justify-between"><Link href={`/admin/orders?status=${c.status}`} className="hover:text-saffron-deep"><Badge status={c.status} /></Link><b>{c.n}</b></li>
              ))}
            </ul>
          </Panel>
        </div>
      </div>
    </>
  );
}
