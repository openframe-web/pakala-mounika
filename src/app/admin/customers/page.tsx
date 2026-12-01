import { desc, inArray, sql } from "drizzle-orm";
import { getDb, schema } from "@/lib/db";
import { inr } from "@/lib/brand";
import { PAID_STATUSES } from "@/lib/pricing";
import { setUserRole } from "@/lib/admin-actions";
import { PageTitle, td, th } from "../ui";

export const metadata = { title: "Customers" };

export default async function CustomersAdmin({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const { q } = await searchParams;
  const db = await getDb();
  // Everyone who has ordered (account or guest), grouped by email, plus registered accounts.
  const buyers = await db
    .select({
      email: schema.orders.email,
      name: sql<string>`max(${schema.orders.name})`,
      phone: sql<string>`max(${schema.orders.phone})`,
      city: sql<string>`max(${schema.orders.address}->>'city')`,
      orders: sql<number>`count(*)::int`,
      spent: sql<number>`sum(${schema.orders.total})::int`,
      last: sql<Date>`max(${schema.orders.createdAt})`,
    })
    .from(schema.orders)
    .where(inArray(schema.orders.status, PAID_STATUSES))
    .groupBy(schema.orders.email)
    .orderBy(desc(sql`sum(${schema.orders.total})`));
  const users = await db.select().from(schema.users).orderBy(desc(schema.users.createdAt));
  const subs = await db.select({ n: sql<number>`count(*)::int` }).from(schema.newsletter);
  const emails = new Set([...buyers.map((b) => b.email), ...users.map((u) => u.email)]);
  let rows = [...emails].map((email) => {
    const b = buyers.find((x) => x.email === email);
    const u = users.find((x) => x.email === email);
    return { email, name: u?.name ?? b?.name ?? "", phone: u?.phone ?? b?.phone ?? "", city: b?.city ?? "", orders: b?.orders ?? 0, spent: b?.spent ?? 0, last: b?.last, user: u };
  });
  if (q) rows = rows.filter((r) => `${r.email} ${r.name} ${r.phone}`.toLowerCase().includes(q.toLowerCase()));
  rows.sort((a, b) => b.spent - a.spent);
  return (
    <>
      <PageTitle title="Customers" sub={`${rows.length} customers · ${users.length} accounts · ${subs[0].n} newsletter subscribers`} />
      <form className="mb-4 max-w-sm"><input name="q" defaultValue={q} placeholder="Search name, email, phone" className="input h-10 min-h-10 rounded-full" aria-label="Search customers" /></form>
      <div className="overflow-x-auto rounded-2xl border border-line bg-white">
        <table className="w-full min-w-[760px] text-sm">
          <thead className="bg-sand/40"><tr><th className={th}>Customer</th><th className={th}>Phone</th><th className={th}>City</th><th className={th}>Orders</th><th className={th}>Spent</th><th className={th}>Account</th></tr></thead>
          <tbody className="divide-y divide-line">
            {rows.map((r) => (
              <tr key={r.email}>
                <td className={td}><b>{r.name}</b><span className="block text-xs text-muted">{r.email}</span></td>
                <td className={td}>{r.phone}</td>
                <td className={td}>{r.city}</td>
                <td className={`${td} tabular-nums`}>{r.orders}</td>
                <td className={`${td} font-bold tabular-nums`}>{inr(r.spent)}</td>
                <td className={td}>
                  {r.user ? (
                    <form action={setUserRole} className="flex items-center gap-2">
                      <input type="hidden" name="id" value={r.user.id} />
                      <select name="role" defaultValue={r.user.role} className="h-8 rounded-full border border-line px-2 text-xs" aria-label="Role">
                        <option value="customer">Customer</option>
                        <option value="admin">Admin</option>
                      </select>
                      <button className="text-xs font-semibold text-saffron-deep">Save</button>
                    </form>
                  ) : <span className="text-xs text-muted">Guest</span>}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
