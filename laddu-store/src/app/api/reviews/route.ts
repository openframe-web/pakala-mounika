import { NextResponse } from "next/server";
import { and, eq, inArray } from "drizzle-orm";
import { z } from "zod";
import { getSessionUser } from "@/lib/auth";
import { getDb, schema } from "@/lib/db";
import { PAID_STATUSES } from "@/lib/pricing";

const body = z.object({
  productId: z.number().int(),
  name: z.string().trim().min(2).max(60),
  city: z.string().trim().max(60).optional(),
  rating: z.number().int().min(1).max(5),
  title: z.string().trim().max(100).optional(),
  body: z.string().trim().min(10).max(2000),
});

/** Reviews are held for moderation (Admin → Reviews) before they appear. */
export async function POST(req: Request) {
  const p = body.safeParse(await req.json().catch(() => null));
  if (!p.success) return NextResponse.json({ error: "Please add your name, a rating and at least a sentence." }, { status: 400 });
  const u = await getSessionUser();
  const db = await getDb();
  let verified = false;
  if (u) {
    const rows = await db
      .select({ id: schema.orderItems.id })
      .from(schema.orderItems)
      .innerJoin(schema.orders, eq(schema.orderItems.orderId, schema.orders.id))
      .where(and(eq(schema.orders.userId, u.id), eq(schema.orderItems.productId, p.data.productId), inArray(schema.orders.status, PAID_STATUSES)))
      .limit(1);
    verified = rows.length > 0;
  }
  await db.insert(schema.reviews).values({ ...p.data, userId: u?.id ?? null, verified, approved: false });
  return NextResponse.json({ ok: true });
}
