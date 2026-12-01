import "server-only";
import crypto from "node:crypto";
import { and, eq, sql } from "drizzle-orm";
import { getDb, schema } from "./db";
import type { AddressSnapshot } from "./db/schema";
import type { Quote } from "./pricing";
import { sendOrderConfirmation, sendStatusUpdate } from "./email";

const ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
function orderNumber() {
  const bytes = crypto.randomBytes(6);
  return "MD-" + Array.from(bytes, (b) => ALPHABET[b % ALPHABET.length]).join("");
}

export async function createOrder(args: {
  quote: Quote;
  userId: number | null;
  email: string;
  name: string;
  phone: string;
  address: AddressSnapshot;
  paymentMethod: string;
  paymentProvider: string;
  giftMessage?: string | null;
  notes?: string | null;
  extraFee?: number;
}) {
  const db = await getDb();
  const { quote } = args;
  const total = quote.total + (args.extraFee ?? 0);
  return db.transaction(async (tx) => {
    const [order] = await tx
      .insert(schema.orders)
      .values({
        number: orderNumber(),
        accessToken: crypto.randomBytes(18).toString("base64url"),
        userId: args.userId,
        email: args.email.toLowerCase(),
        name: args.name,
        phone: args.phone,
        address: args.address,
        subtotal: quote.subtotal,
        discount: quote.discount,
        shipping: (quote.shipping ?? 0) + (args.extraFee ?? 0),
        total,
        couponCode: quote.coupon?.code ?? null,
        status: "pending_payment",
        paymentMethod: args.paymentMethod,
        paymentProvider: args.paymentProvider,
        giftMessage: args.giftMessage || null,
        notes: args.notes || null,
      })
      .returning();
    await tx.insert(schema.orderItems).values(
      quote.lines.map((l) => ({
        orderId: order.id,
        productId: l.productId,
        variantId: l.variantId,
        name: l.name,
        variantLabel: l.variantLabel,
        options: l.options,
        unitPrice: l.unitPrice,
        qty: l.qty,
        lineTotal: l.lineTotal,
      })),
    );
    await tx.insert(schema.orderEvents).values({ orderId: order.id, status: "pending_payment", note: "Order placed" });
    return order;
  });
}

/** Idempotent: safe to call from the browser callback and the webhook. */
export async function markOrderPaid(orderId: number, paymentRef: string, method?: string) {
  const db = await getDb();
  const result = await db.transaction(async (tx) => {
    const [order] = await tx
      .update(schema.orders)
      .set({
        status: "paid",
        paymentRef,
        paymentMethod: method ?? sql`${schema.orders.paymentMethod}`,
        stockCommitted: true,
        updatedAt: new Date(),
      })
      .where(and(eq(schema.orders.id, orderId), eq(schema.orders.status, "pending_payment")))
      .returning();
    if (!order) return null;
    const items = await tx.select().from(schema.orderItems).where(eq(schema.orderItems.orderId, orderId));
    for (const i of items) {
      if (i.variantId)
        await tx
          .update(schema.variants)
          .set({ stock: sql`greatest(${schema.variants.stock} - ${i.qty}, 0)` })
          .where(eq(schema.variants.id, i.variantId));
    }
    if (order.couponCode)
      await tx
        .update(schema.coupons)
        .set({ usedCount: sql`${schema.coupons.usedCount} + 1` })
        .where(eq(schema.coupons.code, order.couponCode));
    await tx.insert(schema.orderEvents).values({ orderId, status: "paid", note: "Payment received" });
    return { order, items };
  });
  if (result) await sendOrderConfirmation(result.order, result.items).catch(() => {});
  return result?.order ?? null;
}

export async function updateOrderStatus(
  orderId: number,
  status: string,
  extra: { note?: string; courier?: string; trackingNumber?: string; trackingUrl?: string } = {},
) {
  const db = await getDb();
  const [order] = await db
    .update(schema.orders)
    .set({
      status,
      courier: extra.courier || undefined,
      trackingNumber: extra.trackingNumber || undefined,
      trackingUrl: extra.trackingUrl || undefined,
      updatedAt: new Date(),
    })
    .where(eq(schema.orders.id, orderId))
    .returning();
  if (!order) return null;
  await db.insert(schema.orderEvents).values({ orderId, status, note: extra.note || null });
  // Return stock when a paid order is cancelled.
  if ((status === "cancelled" || status === "refunded") && order.stockCommitted) {
    const items = await db.select().from(schema.orderItems).where(eq(schema.orderItems.orderId, orderId));
    for (const i of items)
      if (i.variantId)
        await db
          .update(schema.variants)
          .set({ stock: sql`${schema.variants.stock} + ${i.qty}` })
          .where(eq(schema.variants.id, i.variantId));
    await db.update(schema.orders).set({ stockCommitted: false }).where(eq(schema.orders.id, orderId));
  }
  if (status !== "pending_payment") await sendStatusUpdate(order).catch(() => {});
  return order;
}

export async function getOrderByNumber(number: string) {
  const db = await getDb();
  const [order] = await db.select().from(schema.orders).where(eq(schema.orders.number, number));
  if (!order) return null;
  const [items, events] = await Promise.all([
    db.select().from(schema.orderItems).where(eq(schema.orderItems.orderId, order.id)),
    db.select().from(schema.orderEvents).where(eq(schema.orderEvents.orderId, order.id)).orderBy(schema.orderEvents.createdAt),
  ]);
  return { order, items, events };
}
