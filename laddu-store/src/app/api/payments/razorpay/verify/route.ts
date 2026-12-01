import { NextResponse } from "next/server";
import { z } from "zod";
import { getOrderByNumber, markOrderPaid } from "@/lib/orders";
import { verifyRazorpayPayment } from "@/lib/payments";

const body = z.object({
  number: z.string().max(20),
  razorpay_order_id: z.string().max(100),
  razorpay_payment_id: z.string().max(100),
  razorpay_signature: z.string().max(200),
});

export async function POST(req: Request) {
  const p = body.safeParse(await req.json().catch(() => null));
  if (!p.success) return NextResponse.json({ error: "Bad request" }, { status: 400 });
  const data = await getOrderByNumber(p.data.number);
  if (!data || data.order.providerOrderId !== p.data.razorpay_order_id)
    return NextResponse.json({ error: "Order not found" }, { status: 404 });
  if (!verifyRazorpayPayment(p.data.razorpay_order_id, p.data.razorpay_payment_id, p.data.razorpay_signature))
    return NextResponse.json({ error: "Payment verification failed" }, { status: 400 });
  await markOrderPaid(data.order.id, p.data.razorpay_payment_id);
  return NextResponse.json({ ok: true, number: data.order.number, token: data.order.accessToken });
}
