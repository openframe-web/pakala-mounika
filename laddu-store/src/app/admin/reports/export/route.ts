import { desc, gte } from "drizzle-orm";
import { getSessionUser } from "@/lib/auth";
import { getDb, schema } from "@/lib/db";

const cell = (v: unknown) => {
  const s = v == null ? "" : String(v);
  // Neutralise spreadsheet formula injection and quote.
  const safe = /^[=+\-@]/.test(s) ? `'${s}` : s;
  return `"${safe.replace(/"/g, '""')}"`;
};

export async function GET(req: Request) {
  const u = await getSessionUser();
  if (!u || u.role !== "admin") return new Response("Forbidden", { status: 403 });
  const days = Number(new URL(req.url).searchParams.get("days") ?? 3650);
  const db = await getDb();
  const orders = await db.select().from(schema.orders).where(gte(schema.orders.createdAt, new Date(Date.now() - days * 86400000))).orderBy(desc(schema.orders.createdAt));
  const head = ["Order", "Date", "Status", "Name", "Email", "Phone", "City", "State", "PIN", "Subtotal", "Discount", "Coupon", "Delivery", "Total", "Payment", "Payment ref"];
  const rows = orders.map((o) => [o.number, o.createdAt.toISOString(), o.status, o.name, o.email, o.phone, o.address.city, o.address.state, o.address.pincode, o.subtotal, o.discount, o.couponCode, o.shipping, o.total, o.paymentMethod, o.paymentRef]);
  const csv = [head, ...rows].map((r) => r.map(cell).join(",")).join("\n");
  return new Response(csv, { headers: { "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": `attachment; filename="orders-${new Date().toISOString().slice(0, 10)}.csv"` } });
}
