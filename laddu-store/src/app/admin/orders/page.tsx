import Link from "next/link";
import { and, desc, eq, ilike, or } from "drizzle-orm";
import { getDb, schema } from "@/lib/db";
import { inr } from "@/lib/brand";
import { bulkOrderStatus } from "@/lib/admin-actions";
import { Badge, PageTitle, td, th } from "../ui";

export const metadata = { title: "Orders" };
const FILTERS = ["all", "paid", "preparing", "shipped", "delivered", "pending_payment", "cancelled"];

export default async function OrdersPage({ searchParams }: { searchParams: Promise<{ status?: string; q?: string }> }) {
  const { status = "all", q } = await searchParams;
  const db = await getDb();
  const conds = [];
  if (status !== "all") conds.push(eq(schema.orders.status, status));
  if (q) conds.push(or(ilike(schema.orders.number, `%${q}%`), ilike(schema.orders.name, `%${q}%`), ilike(schema.orders.email, `%${q}%`), ilike(schema.orders.phone, `%${q}%`))!);
  const orders = await db.select().from(schema.orders).where(conds.length ? and(...conds) : undefined).orderBy(desc(schema.orders.createdAt)).limit(200);
  return (
    <>
      <PageTitle title="Orders" sub={`${orders.length} shown`} action={<a href="/admin/reports/export" className="btn btn-outline min-h-11">Export CSV</a>} />
      <div className="mb-4 flex flex-wrap items-center gap-2">
        {FILTERS.map((f) => (
          <Link key={f} href={`/admin/orders${f === "all" ? "" : `?status=${f}`}`} className={`rounded-full border px-3.5 py-1.5 text-sm font-semibold ${status === f ? "border-cocoa bg-cocoa text-ivory" : "border-line bg-white"}`}>
            {f === "all" ? "All" : f === "pending_payment" ? "Unpaid" : f[0].toUpperCase() + f.slice(1)}
          </Link>
        ))}
        <form className="ml-auto w-full sm:w-72">
          <input type="hidden" name="status" value={status} />
          <input name="q" defaultValue={q} placeholder="Search order, name, phone…" className="input h-10 min-h-10 rounded-full" aria-label="Search orders" />
        </form>
      </div>
      <form action={bulkOrderStatus} className="overflow-hidden rounded-2xl border border-line bg-white">
        <div className="flex flex-wrap items-center gap-2 border-b border-line px-3 py-2.5 text-sm">
          <span className="text-muted">Mark selected as</span>
          <select name="status" className="h-9 rounded-full border border-line px-3 text-sm">
            {["preparing", "shipped", "delivered", "cancelled"].map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
          <button className="rounded-full bg-cocoa px-4 py-1.5 font-semibold text-ivory">Apply</button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] text-sm">
            <thead className="bg-sand/40">
              <tr><th className={th}><span className="sr-only">Select</span></th><th className={th}>Order</th><th className={th}>Date</th><th className={th}>Customer</th><th className={th}>Ship to</th><th className={th}>Status</th><th className={`${th} text-right`}>Total</th></tr>
            </thead>
            <tbody className="divide-y divide-line">
              {orders.map((o) => (
                <tr key={o.id} className="hover:bg-cream/50">
                  <td className={td}><input type="checkbox" name="ids" value={o.id} aria-label={`Select ${o.number}`} className="h-4 w-4 accent-[#2e1a10]" /></td>
                  <td className={td}><Link href={`/admin/orders/${o.id}`} className="font-bold hover:text-saffron-deep">{o.number}</Link></td>
                  <td className={`${td} whitespace-nowrap text-muted`}>{o.createdAt.toLocaleString("en-IN", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit", timeZone: "Asia/Kolkata" })}</td>
                  <td className={td}>{o.name}<span className="block text-xs text-muted">{o.phone}</span></td>
                  <td className={`${td} text-muted`}>{o.address.city}, {o.address.pincode}</td>
                  <td className={td}><Badge status={o.status} /></td>
                  <td className={`${td} text-right font-bold tabular-nums`}>{inr(o.total)}</td>
                </tr>
              ))}
              {orders.length === 0 && <tr><td colSpan={7} className="p-8 text-center text-muted">No orders match.</td></tr>}
            </tbody>
          </table>
        </div>
      </form>
    </>
  );
}
