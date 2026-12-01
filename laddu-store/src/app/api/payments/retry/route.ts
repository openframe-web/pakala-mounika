import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { getDb, schema } from "@/lib/db";
import { getOrderByNumber } from "@/lib/orders";
import { createRazorpayOrder, demoPaymentsAllowed, razorpayConfigured } from "@/lib/payments";
import { brand } from "@/lib/brand";

export async function POST(req: Request) {
  const p = z.object({ number: z.string(), token: z.string() }).safeParse(await req.json().catch(() => null));
  if (!p.success) return NextResponse.json({ error: "Bad request" }, { status: 400 });
  const data = await getOrderByNumber(p.data.number);
  if (!data || data.order.accessToken !== p.data.token) return NextResponse.json({ error: "Not found" }, { status: 404 });
  const o = data.order;
  if (o.status !== "pending_payment") return NextResponse.json({ error: "This order is already paid." }, { status: 400 });
  if (razorpayConfigured()) {
    const rp = await createRazorpayOrder(o.total, `${o.number}-r${Date.now() % 100000}`);
    const db = await getDb();
    await db.update(schema.orders).set({ providerOrderId: rp.id, paymentProvider: "razorpay" }).where(eq(schema.orders.id, o.id));
    return NextResponse.json({ mode: "razorpay", razorpay: { key: process.env.RAZORPAY_KEY_ID, orderId: rp.id, amount: rp.amount, name: brand.name, prefill: { name: o.name, email: o.email, contact: o.phone } } });
  }
  if (demoPaymentsAllowed()) return NextResponse.json({ mode: "demo", url: `/pay/${o.number}?t=${o.accessToken}` });
  return NextResponse.json({ error: "Payments are not configured." }, { status: 503 });
}
