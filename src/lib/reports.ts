import "server-only";
import { and, desc, eq, gte, inArray, lte, sql } from "drizzle-orm";
import { getDb, schema } from "./db";
import { PAID_STATUSES } from "./pricing";

const since = (days: number) => new Date(Date.now() - days * 86400000);

export async function salesSummary(days: number) {
  const db = await getDb();
  const from = since(days);
  const prevFrom = since(days * 2);
  const q = (a: Date, b: Date) =>
    db
      .select({
        revenue: sql<number>`coalesce(sum(${schema.orders.total}),0)::int`,
        orders: sql<number>`count(*)::int`,
        customers: sql<number>`count(distinct ${schema.orders.email})::int`,
      })
      .from(schema.orders)
      .where(and(inArray(schema.orders.status, PAID_STATUSES), gte(schema.orders.createdAt, a), lte(schema.orders.createdAt, b)));
  const [[cur], [prev]] = await Promise.all([q(from, new Date()), q(prevFrom, from)]);
  return { ...cur, aov: cur.orders ? Math.round(cur.revenue / cur.orders) : 0, prevRevenue: prev.revenue, prevOrders: prev.orders };
}

export async function salesByDay(days: number) {
  const db = await getDb();
  const rows = await db
    .select({
      day: sql<string>`to_char(${schema.orders.createdAt} at time zone 'Asia/Kolkata', 'YYYY-MM-DD')`,
      revenue: sql<number>`sum(${schema.orders.total})::int`,
      orders: sql<number>`count(*)::int`,
    })
    .from(schema.orders)
    .where(and(inArray(schema.orders.status, PAID_STATUSES), gte(schema.orders.createdAt, since(days))))
    .groupBy(sql`1`);
  const out: { day: string; revenue: number; orders: number }[] = [];
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(Date.now() - i * 86400000).toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" });
    const r = rows.find((x) => x.day === d);
    out.push({ day: d, revenue: r?.revenue ?? 0, orders: r?.orders ?? 0 });
  }
  return out;
}

export async function topProducts(days: number, limit = 8) {
  const db = await getDb();
  return db
    .select({ name: schema.orderItems.name, units: sql<number>`sum(${schema.orderItems.qty})::int`, revenue: sql<number>`sum(${schema.orderItems.lineTotal})::int` })
    .from(schema.orderItems)
    .innerJoin(schema.orders, eq(schema.orderItems.orderId, schema.orders.id))
    .where(and(inArray(schema.orders.status, PAID_STATUSES), gte(schema.orders.createdAt, since(days))))
    .groupBy(schema.orderItems.name)
    .orderBy(desc(sql`sum(${schema.orderItems.lineTotal})`))
    .limit(limit);
}

export async function salesByCategory(days: number) {
  const db = await getDb();
  return db
    .select({ name: sql<string>`coalesce(${schema.categories.name}, 'Uncategorised')`, revenue: sql<number>`sum(${schema.orderItems.lineTotal})::int` })
    .from(schema.orderItems)
    .innerJoin(schema.orders, eq(schema.orderItems.orderId, schema.orders.id))
    .leftJoin(schema.products, eq(schema.orderItems.productId, schema.products.id))
    .leftJoin(schema.categories, eq(schema.products.categoryId, schema.categories.id))
    .where(and(inArray(schema.orders.status, PAID_STATUSES), gte(schema.orders.createdAt, since(days))))
    .groupBy(sql`1`)
    .orderBy(desc(sql`2`));
}

export async function statusCounts() {
  const db = await getDb();
  return db.select({ status: schema.orders.status, n: sql<number>`count(*)::int` }).from(schema.orders).groupBy(schema.orders.status);
}

export async function lowStock(threshold = 10) {
  const db = await getDb();
  return db
    .select({ id: schema.products.id, name: schema.products.name, label: schema.variants.label, stock: schema.variants.stock })
    .from(schema.variants)
    .innerJoin(schema.products, eq(schema.variants.productId, schema.products.id))
    .where(and(lte(schema.variants.stock, threshold), eq(schema.products.active, true)))
    .orderBy(schema.variants.stock)
    .limit(12);
}
