import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { getDb, schema } from "@/lib/db";
import { markOrderPaid } from "@/lib/orders";
import { verifyRazorpayWebhook } from "@/lib/payments";

/** Razorpay webhook (events: payment.captured, order.paid). Backs up the browser callback. */
export async function POST(req: Request) {
  const raw = await req.text();
  const sig = req.headers.get("x-razorpay-signature") ?? "";
  if (!verifyRazorpayWebhook(raw, sig)) return NextResponse.json({ error: "Invalid signature" }, { status: 401 });
  const evt = JSON.parse(raw) as { event: string; payload: { payment?: { entity: { id: string; order_id: string; method?: string } } } };
  if (evt.event === "payment.captured" || evt.event === "order.paid") {
    const pay = evt.payload.payment?.entity;
    if (pay?.order_id) {
      const db = await getDb();
      const [order] = await db.select().from(schema.orders).where(eq(schema.orders.providerOrderId, pay.order_id));
      if (order) await markOrderPaid(order.id, pay.id, pay.method);
    }
  }
  return NextResponse.json({ ok: true });
}
