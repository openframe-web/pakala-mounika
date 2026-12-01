import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { buildQuote, cartLineSchema } from "@/lib/pricing";
import { createOrder, markOrderPaid } from "@/lib/orders";
import { getSessionUser } from "@/lib/auth";
import { getDb, schema } from "@/lib/db";
import { getPaymentSettings } from "@/lib/catalog";
import { createRazorpayOrder, demoPaymentsAllowed, razorpayConfigured } from "@/lib/payments";
import { isValidPincode } from "@/lib/shipping";
import { rateLimit } from "@/lib/ratelimit";
import { INDIAN_STATES } from "@/lib/india";
import { brand } from "@/lib/brand";

const body = z.object({
  lines: z.array(cartLineSchema).min(1).max(60),
  couponCode: z.string().max(40).nullish(),
  email: z.email().max(200),
  phone: z.string().regex(/^[6-9]\d{9}$/, "Enter a valid 10-digit mobile number"),
  name: z.string().trim().min(2).max(80),
  address: z.object({
    line1: z.string().trim().min(3).max(200),
    line2: z.string().trim().max(200).optional(),
    city: z.string().trim().min(2).max(80),
    state: z.string().refine((s) => INDIAN_STATES.includes(s), "Choose a state"),
    pincode: z.string().refine(isValidPincode, "Enter a valid PIN code"),
  }),
  paymentMethod: z.enum(["upi", "card", "netbanking", "wallet", "cod"]),
  giftMessage: z.string().trim().max(300).nullish(),
  notes: z.string().trim().max(500).nullish(),
  saveAddress: z.boolean().optional(),
});

export async function POST(req: Request) {
  if (!(await rateLimit("checkout", 20, 10 * 60 * 1000)))
    return NextResponse.json({ error: "Too many attempts. Please wait a few minutes." }, { status: 429 });
  const parsed = body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    const issue = parsed.error.issues[0];
    return NextResponse.json({ error: issue?.message ?? "Please check your details.", field: issue?.path.join(".") }, { status: 400 });
  }
  const d = parsed.data;
  const user = await getSessionUser();
  const quote = await buildQuote({ lines: d.lines, couponCode: d.couponCode, pincode: d.address.pincode, email: d.email, phone: d.phone });
  if (!quote.lines.length) return NextResponse.json({ error: "Your cart is empty." }, { status: 400 });
  if (quote.problems.length) return NextResponse.json({ error: quote.problems.join(" ") }, { status: 409 });
  if (d.couponCode && quote.couponError) return NextResponse.json({ error: quote.couponError, field: "coupon" }, { status: 400 });

  const paySettings = await getPaymentSettings();
  if (d.paymentMethod === "cod" && !paySettings.cod) return NextResponse.json({ error: "Cash on delivery isn't available." }, { status: 400 });
  const usingRazorpay = razorpayConfigured();
  if (d.paymentMethod !== "cod" && !usingRazorpay && !demoPaymentsAllowed())
    return NextResponse.json({ error: "Online payments are not configured yet. Please order on WhatsApp." }, { status: 503 });

  const order = await createOrder({
    quote,
    userId: user?.id ?? null,
    email: d.email,
    name: d.name,
    phone: d.phone,
    address: { name: d.name, phone: d.phone, ...d.address },
    paymentMethod: d.paymentMethod,
    paymentProvider: d.paymentMethod === "cod" ? "cod" : usingRazorpay ? "razorpay" : "demo",
    giftMessage: d.giftMessage,
    notes: d.notes,
    extraFee: d.paymentMethod === "cod" ? paySettings.codFee : 0,
  });

  if (user && d.saveAddress) {
    const db = await getDb();
    const existing = await db.select().from(schema.addresses).where(eq(schema.addresses.userId, user.id));
    const dup = existing.find((a) => a.line1 === d.address.line1 && a.pincode === d.address.pincode);
    if (!dup)
      await db.insert(schema.addresses).values({ userId: user.id, name: d.name, phone: d.phone, ...d.address, isDefault: existing.length === 0 });
  }

  const base = { number: order.number, token: order.accessToken, total: order.total };
  if (d.paymentMethod === "cod") {
    await markOrderPaid(order.id, "COD", "cod");
    return NextResponse.json({ ...base, mode: "cod" });
  }
  if (usingRazorpay) {
    try {
      const rp = await createRazorpayOrder(order.total, order.number);
      const db = await getDb();
      await db.update(schema.orders).set({ providerOrderId: rp.id }).where(eq(schema.orders.id, order.id));
      return NextResponse.json({
        ...base,
        mode: "razorpay",
        razorpay: { key: process.env.RAZORPAY_KEY_ID, orderId: rp.id, amount: rp.amount, name: brand.name, prefill: { name: d.name, email: d.email, contact: d.phone }, method: d.paymentMethod },
      });
    } catch (e) {
      console.error(e);
      return NextResponse.json({ error: "We couldn't reach the payment gateway. Please try again." }, { status: 502 });
    }
  }
  return NextResponse.json({ ...base, mode: "demo" });
}
