"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { and, eq, notInArray } from "drizzle-orm";
import { z } from "zod";
import { requireAdmin } from "./auth";
import { getDb, schema } from "./db";
import { updateOrderStatus } from "./orders";
import { storeImage } from "./storage";

const str = (fd: FormData, k: string) => {
  const v = fd.get(k);
  return typeof v === "string" && v.trim() ? v.trim() : null;
};
const num = (fd: FormData, k: string) => {
  const v = str(fd, k);
  return v == null || Number.isNaN(Number(v)) ? null : Math.round(Number(v));
};
const bool = (fd: FormData, k: string) => fd.get(k) === "on" || fd.get(k) === "true";
const slugify = (s: string) =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 80);

function refreshStore() {
  revalidatePath("/", "layout");
}

/* ---------------- Products ---------------- */

export async function saveProduct(fd: FormData) {
  await requireAdmin();
  const db = await getDb();
  const id = num(fd, "id");
  const name = str(fd, "name");
  if (!name) throw new Error("Name is required");
  const slug = slugify(str(fd, "slug") ?? name);
  const values = {
    name,
    slug,
    categoryId: num(fd, "categoryId"),
    tagline: str(fd, "tagline"),
    description: str(fd, "description"),
    ingredients: str(fd, "ingredients"),
    allergens: str(fd, "allergens"),
    nutrition: str(fd, "nutrition"),
    storage: str(fd, "storage"),
    shelfLifeDays: num(fd, "shelfLifeDays"),
    veg: bool(fd, "veg"),
    bestseller: bool(fd, "bestseller"),
    featured: bool(fd, "featured"),
    giftable: bool(fd, "giftable"),
    garlicOption: bool(fd, "garlicOption"),
    jarExtra: bool(fd, "jarOption") ? (num(fd, "jarExtra") ?? 0) : null,
    active: bool(fd, "active"),
    art: str(fd, "art"),
    seoTitle: str(fd, "seoTitle"),
    seoDescription: str(fd, "seoDescription"),
  };

  let productId = id;
  if (id) {
    await db.update(schema.products).set(values).where(eq(schema.products.id, id));
  } else {
    const [p] = await db.insert(schema.products).values(values).returning();
    productId = p.id;
  }

  // Variants: rows are submitted as variant.<n>.<field>
  const rows = new Map<string, Record<string, string>>();
  for (const [k, v] of fd.entries()) {
    const m = k.match(/^variant\.(\w+)\.(\w+)$/);
    if (m && typeof v === "string") rows.set(m[1], { ...(rows.get(m[1]) ?? {}), [m[2]]: v });
  }
  const keep: number[] = [];
  let sort = 0;
  for (const r of rows.values()) {
    if (!r.label?.trim() || r.price === "" || r.price == null) continue;
    const data = {
      productId: productId!,
      label: r.label.trim(),
      price: Math.round(Number(r.price)),
      compareAt: r.compareAt ? Math.round(Number(r.compareAt)) : null,
      stock: Math.max(0, Math.round(Number(r.stock || 0))),
      sku: r.sku?.trim() || null,
      sort: sort++,
    };
    if (r.id) {
      await db.update(schema.variants).set(data).where(and(eq(schema.variants.id, Number(r.id)), eq(schema.variants.productId, productId!)));
      keep.push(Number(r.id));
    } else {
      const [v] = await db.insert(schema.variants).values(data).returning();
      keep.push(v.id);
    }
  }
  await db
    .delete(schema.variants)
    .where(keep.length ? and(eq(schema.variants.productId, productId!), notInArray(schema.variants.id, keep)) : eq(schema.variants.productId, productId!));

  // New images
  const files = fd.getAll("images").filter((f): f is File => f instanceof File && f.size > 0);
  if (files.length) {
    const existing = await db.select().from(schema.productImages).where(eq(schema.productImages.productId, productId!));
    let s = existing.length;
    for (const f of files) {
      const url = await storeImage(f);
      await db.insert(schema.productImages).values({ productId: productId!, url, alt: name, sort: s++ });
    }
  }
  refreshStore();
  redirect(`/admin/products/${productId}?saved=1`);
}

export async function deleteProduct(fd: FormData) {
  await requireAdmin();
  const db = await getDb();
  await db.delete(schema.products).where(eq(schema.products.id, Number(fd.get("id"))));
  refreshStore();
  redirect("/admin/products");
}

export async function deleteImage(fd: FormData) {
  await requireAdmin();
  const db = await getDb();
  await db.delete(schema.productImages).where(eq(schema.productImages.id, Number(fd.get("imageId"))));
  refreshStore();
  redirect(`/admin/products/${fd.get("productId")}`);
}

export async function makeImagePrimary(fd: FormData) {
  await requireAdmin();
  const db = await getDb();
  const productId = Number(fd.get("productId"));
  const imgs = await db.select().from(schema.productImages).where(eq(schema.productImages.productId, productId));
  const target = Number(fd.get("imageId"));
  const order = [target, ...imgs.map((i) => i.id).filter((x) => x !== target)];
  for (let i = 0; i < order.length; i++) await db.update(schema.productImages).set({ sort: i }).where(eq(schema.productImages.id, order[i]));
  refreshStore();
  redirect(`/admin/products/${productId}`);
}

export async function quickUpdateStock(fd: FormData) {
  await requireAdmin();
  const db = await getDb();
  await db
    .update(schema.variants)
    .set({ stock: Math.max(0, num(fd, "stock") ?? 0), price: num(fd, "price") ?? undefined })
    .where(eq(schema.variants.id, Number(fd.get("variantId"))));
  refreshStore();
}

/* ---------------- Categories ---------------- */

export async function saveCategory(fd: FormData) {
  await requireAdmin();
  const db = await getDb();
  const name = str(fd, "name");
  if (!name) return;
  const values = {
    name,
    slug: slugify(str(fd, "slug") ?? name),
    teluguName: str(fd, "teluguName"),
    description: str(fd, "description"),
    sort: num(fd, "sort") ?? 0,
  };
  const id = num(fd, "id");
  if (id) await db.update(schema.categories).set(values).where(eq(schema.categories.id, id));
  else await db.insert(schema.categories).values(values);
  refreshStore();
  redirect("/admin/categories");
}

export async function deleteCategory(fd: FormData) {
  await requireAdmin();
  const db = await getDb();
  await db.delete(schema.categories).where(eq(schema.categories.id, Number(fd.get("id"))));
  refreshStore();
  redirect("/admin/categories");
}

/* ---------------- Orders ---------------- */

const STATUSES = ["pending_payment", "paid", "preparing", "shipped", "delivered", "cancelled", "refunded"] as const;

export async function setOrderStatus(fd: FormData) {
  await requireAdmin();
  const id = Number(fd.get("id"));
  const status = z.enum(STATUSES).parse(fd.get("status"));
  await updateOrderStatus(id, status, {
    note: str(fd, "note") ?? undefined,
    courier: str(fd, "courier") ?? undefined,
    trackingNumber: str(fd, "trackingNumber") ?? undefined,
    trackingUrl: str(fd, "trackingUrl") ?? undefined,
  });
  revalidatePath("/admin/orders");
  redirect(`/admin/orders/${id}?saved=1`);
}

export async function bulkOrderStatus(fd: FormData) {
  await requireAdmin();
  const status = z.enum(STATUSES).parse(fd.get("status"));
  const ids = fd.getAll("ids").map(Number).filter(Boolean);
  for (const id of ids) await updateOrderStatus(id, status);
  redirect("/admin/orders");
}

/* ---------------- Coupons ---------------- */

export async function saveCoupon(fd: FormData) {
  await requireAdmin();
  const db = await getDb();
  const code = str(fd, "code")?.toUpperCase().replace(/\s+/g, "");
  if (!code) return;
  const values = {
    code,
    description: str(fd, "description"),
    type: z.enum(["percent", "flat", "free_shipping"]).parse(fd.get("type")),
    value: num(fd, "value") ?? 0,
    minSubtotal: num(fd, "minSubtotal") ?? 0,
    maxDiscount: num(fd, "maxDiscount"),
    usageLimit: num(fd, "usageLimit"),
    firstOrderOnly: bool(fd, "firstOrderOnly"),
    active: bool(fd, "active"),
    startsAt: str(fd, "startsAt") ? new Date(str(fd, "startsAt")!) : null,
    endsAt: str(fd, "endsAt") ? new Date(`${str(fd, "endsAt")}T23:59:59+05:30`) : null,
  };
  const id = num(fd, "id");
  if (id) await db.update(schema.coupons).set(values).where(eq(schema.coupons.id, id));
  else await db.insert(schema.coupons).values(values).onConflictDoNothing();
  redirect("/admin/coupons");
}

export async function deleteCoupon(fd: FormData) {
  await requireAdmin();
  const db = await getDb();
  await db.delete(schema.coupons).where(eq(schema.coupons.id, Number(fd.get("id"))));
  redirect("/admin/coupons");
}

/* ---------------- Reviews ---------------- */

export async function moderateReview(fd: FormData) {
  await requireAdmin();
  const db = await getDb();
  const id = Number(fd.get("id"));
  const action = fd.get("action");
  if (action === "delete") await db.delete(schema.reviews).where(eq(schema.reviews.id, id));
  else await db.update(schema.reviews).set({ approved: action === "approve" }).where(eq(schema.reviews.id, id));
  refreshStore();
  redirect("/admin/reviews");
}

/* ---------------- Banners ---------------- */

export async function saveBanner(fd: FormData) {
  await requireAdmin();
  const db = await getDb();
  const title = str(fd, "title");
  if (!title) return;
  let imageUrl = str(fd, "imageUrl");
  const file = fd.get("image");
  if (file instanceof File && file.size > 0) imageUrl = await storeImage(file);
  const values = {
    placement: z.enum(["announcement", "promo"]).parse(fd.get("placement")),
    title,
    subtitle: str(fd, "subtitle"),
    ctaLabel: str(fd, "ctaLabel"),
    ctaHref: str(fd, "ctaHref"),
    imageUrl,
    active: bool(fd, "active"),
    sort: num(fd, "sort") ?? 0,
  };
  const id = num(fd, "id");
  if (id) await db.update(schema.banners).set(values).where(eq(schema.banners.id, id));
  else await db.insert(schema.banners).values(values);
  refreshStore();
  redirect("/admin/banners");
}

export async function deleteBanner(fd: FormData) {
  await requireAdmin();
  const db = await getDb();
  await db.delete(schema.banners).where(eq(schema.banners.id, Number(fd.get("id"))));
  refreshStore();
  redirect("/admin/banners");
}

/* ---------------- Customers ---------------- */

export async function setUserRole(fd: FormData) {
  const me = await requireAdmin();
  const id = Number(fd.get("id"));
  if (id === me.id) redirect("/admin/customers");
  const role = z.enum(["customer", "admin"]).parse(fd.get("role"));
  const db = await getDb();
  await db.update(schema.users).set({ role }).where(eq(schema.users.id, id));
  redirect("/admin/customers");
}

/* ---------------- Settings ---------------- */

export async function saveSettings(fd: FormData) {
  await requireAdmin();
  const db = await getDb();
  const [row] = await db.select().from(schema.settings).where(eq(schema.settings.key, "shipping"));
  const current = (row?.value ?? {}) as Record<string, unknown>;
  const shipping = {
    ...current,
    freeAbove: num(fd, "freeAbove") ?? 1499,
    zones: { city: num(fd, "zone_city") ?? 0, state: num(fd, "zone_state") ?? 0, south: num(fd, "zone_south") ?? 0, national: num(fd, "zone_national") ?? 0 },
    originPrefixes: (str(fd, "originPrefixes") ?? "").split(/[\s,]+/).filter(Boolean),
    prepDays: [num(fd, "prepMin") ?? 1, num(fd, "prepMax") ?? 2],
  };
  const payments = { cod: bool(fd, "cod"), codFee: num(fd, "codFee") ?? 0 };
  for (const [key, value] of [["shipping", shipping], ["payments", payments]] as const) {
    await db.insert(schema.settings).values({ key, value }).onConflictDoUpdate({ target: schema.settings.key, set: { value } });
  }
  refreshStore();
  redirect("/admin/settings?saved=1");
}
