import "server-only";
import { and, eq, inArray, or, sql } from "drizzle-orm";
import { z } from "zod";
import { getDb, schema } from "./db";
import { getShippingSettings } from "./catalog";
import { isValidPincode, shippingQuote } from "./shipping";

export const cartLineSchema = z.object({
  variantId: z.number().int().positive(),
  qty: z.number().int().min(1).max(50),
  options: z
    .object({
      garlic: z.enum(["with", "without"]).optional(),
      packing: z.enum(["pouch", "jar"]).optional(),
    })
    .optional(),
});
export type CartLineInput = z.infer<typeof cartLineSchema>;

export const PAID_STATUSES = ["paid", "preparing", "shipped", "delivered"];

export type QuoteLine = {
  variantId: number;
  productId: number;
  slug: string;
  name: string;
  art: string | null;
  image: string | null;
  variantLabel: string;
  options: Record<string, string>;
  unitPrice: number;
  qty: number;
  lineTotal: number;
  available: number;
  problem?: string;
};

export type Quote = {
  lines: QuoteLine[];
  subtotal: number;
  discount: number;
  shipping: number | null;
  total: number;
  coupon: { code: string; description: string | null } | null;
  couponError?: string;
  delivery?: { zone: string; minDays: number; maxDays: number; region: string | null };
  freeShippingAbove: number;
  problems: string[];
};

export async function buildQuote(input: {
  lines: CartLineInput[];
  couponCode?: string | null;
  pincode?: string | null;
  email?: string | null;
  phone?: string | null;
}): Promise<Quote> {
  const db = await getDb();
  const ids = input.lines.map((l) => l.variantId);
  const rows = ids.length
    ? await db
        .select({ v: schema.variants, p: schema.products })
        .from(schema.variants)
        .innerJoin(schema.products, eq(schema.variants.productId, schema.products.id))
        .where(inArray(schema.variants.id, ids))
    : [];
  const imgs = rows.length
    ? await db
        .select()
        .from(schema.productImages)
        .where(inArray(schema.productImages.productId, rows.map((r) => r.p.id)))
    : [];

  const problems: string[] = [];
  const lines: QuoteLine[] = [];
  for (const l of input.lines) {
    const r = rows.find((x) => x.v.id === l.variantId);
    if (!r || !r.p.active) {
      problems.push("An item in your cart is no longer available and was removed.");
      continue;
    }
    const options: Record<string, string> = {};
    let unit = r.v.price;
    if (r.p.garlicOption) options.garlic = l.options?.garlic ?? "with";
    if (r.p.jarExtra != null) {
      options.packing = l.options?.packing ?? "pouch";
      if (options.packing === "jar") unit += r.p.jarExtra;
    }
    const line: QuoteLine = {
      variantId: r.v.id,
      productId: r.p.id,
      slug: r.p.slug,
      name: r.p.name,
      art: r.p.art,
      image: imgs.find((i) => i.productId === r.p.id)?.url ?? null,
      variantLabel: r.v.label,
      options,
      unitPrice: unit,
      qty: l.qty,
      lineTotal: unit * l.qty,
      available: r.v.stock,
    };
    if (r.v.stock <= 0) {
      line.problem = "Sold out";
      problems.push(`${r.p.name} (${r.v.label}) is sold out.`);
    } else if (r.v.stock < l.qty) {
      line.problem = `Only ${r.v.stock} left`;
      problems.push(`Only ${r.v.stock} of ${r.p.name} (${r.v.label}) left.`);
    }
    lines.push(line);
  }

  const subtotal = lines.reduce((s, l) => s + l.lineTotal, 0);
  let discount = 0;
  let freeShip = false;
  let coupon: Quote["coupon"] = null;
  let couponError: string | undefined;

  if (input.couponCode) {
    const code = input.couponCode.trim().toUpperCase();
    const [c] = await db.select().from(schema.coupons).where(eq(schema.coupons.code, code));
    const now = new Date();
    if (!c || !c.active) couponError = "This code isn't valid.";
    else if (c.startsAt && c.startsAt > now) couponError = "This code isn't active yet.";
    else if (c.endsAt && c.endsAt < now) couponError = "This code has expired.";
    else if (c.usageLimit != null && c.usedCount >= c.usageLimit) couponError = "This code has been fully redeemed.";
    else if (subtotal < c.minSubtotal) couponError = `Add ₹${(c.minSubtotal - subtotal).toLocaleString("en-IN")} more to use ${code}.`;
    else {
      if (c.firstOrderOnly && (input.email || input.phone)) {
        const who = [];
        if (input.email) who.push(eq(schema.orders.email, input.email.toLowerCase()));
        if (input.phone) who.push(eq(schema.orders.phone, input.phone));
        const [{ n }] = await db
          .select({ n: sql<number>`count(*)::int` })
          .from(schema.orders)
          .where(and(or(...who), inArray(schema.orders.status, PAID_STATUSES)));
        if (n > 0) couponError = `${code} is for first orders only.`;
      }
      if (!couponError) {
        coupon = { code, description: c.description };
        if (c.type === "percent") discount = Math.floor((subtotal * c.value) / 100);
        else if (c.type === "flat") discount = c.value;
        else if (c.type === "free_shipping") freeShip = true;
        if (c.maxDiscount != null) discount = Math.min(discount, c.maxDiscount);
        discount = Math.min(discount, subtotal);
      }
    }
  }

  const settings = await getShippingSettings();
  let shipping: number | null = null;
  let delivery: Quote["delivery"];
  if (input.pincode && isValidPincode(input.pincode)) {
    const q = shippingQuote(input.pincode, subtotal - discount, settings);
    shipping = freeShip ? 0 : q.fee;
    delivery = { zone: q.zone, minDays: q.minDays, maxDays: q.maxDays, region: q.region };
  } else if (subtotal - discount >= settings.freeAbove || freeShip) {
    shipping = 0;
  }

  return {
    lines,
    subtotal,
    discount,
    shipping,
    total: subtotal - discount + (shipping ?? 0),
    coupon,
    couponError,
    delivery,
    freeShippingAbove: settings.freeAbove,
    problems,
  };
}
