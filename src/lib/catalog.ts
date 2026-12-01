import "server-only";
import { and, asc, desc, eq, ilike, inArray, or, sql } from "drizzle-orm";
import { getDb, schema } from "./db";
import { DEFAULT_SHIPPING, type ShippingSettings } from "./shipping";

export type CardVariant = { id: number; label: string; price: number; compareAt: number | null; stock: number };

export type ProductCardData = {
  id: number;
  slug: string;
  name: string;
  tagline: string | null;
  categorySlug: string | null;
  categoryName: string | null;
  veg: boolean;
  bestseller: boolean;
  giftable: boolean;
  art: string | null;
  image: string | null;
  imageAlt: string | null;
  garlicOption: boolean;
  jarExtra: number | null;
  variants: CardVariant[];
  minPrice: number;
  inStock: boolean;
  rating: number | null;
  reviewCount: number;
};

export type SortKey = "featured" | "price-asc" | "price-desc" | "name" | "newest";

export type ListFilters = {
  category?: string;
  q?: string;
  veg?: boolean;
  bestseller?: boolean;
  giftable?: boolean;
  maxPrice?: number;
  inStock?: boolean;
  sort?: SortKey;
  ids?: number[];
  limit?: number;
  includeInactive?: boolean;
};

export async function listProducts(f: ListFilters = {}): Promise<ProductCardData[]> {
  const db = await getDb();
  const conds = [];
  if (!f.includeInactive) conds.push(eq(schema.products.active, true));
  if (f.category) conds.push(eq(schema.categories.slug, f.category));
  if (f.veg) conds.push(eq(schema.products.veg, true));
  if (f.bestseller) conds.push(eq(schema.products.bestseller, true));
  if (f.giftable) conds.push(eq(schema.products.giftable, true));
  if (f.ids) conds.push(f.ids.length ? inArray(schema.products.id, f.ids) : sql`false`);
  if (f.q) {
    const like = `%${f.q.trim()}%`;
    conds.push(
      or(
        ilike(schema.products.name, like),
        ilike(schema.products.tagline, like),
        ilike(schema.products.description, like),
        ilike(schema.categories.name, like),
        ilike(schema.products.slug, like.replace(/\s+/g, "-")),
      )!,
    );
  }

  const rows = await db
    .select({
      p: schema.products,
      categorySlug: schema.categories.slug,
      categoryName: schema.categories.name,
    })
    .from(schema.products)
    .leftJoin(schema.categories, eq(schema.products.categoryId, schema.categories.id))
    .where(conds.length ? and(...conds) : undefined)
    .orderBy(asc(schema.categories.sort), desc(schema.products.bestseller), asc(schema.products.name));

  const ids = rows.map((r) => r.p.id);
  if (!ids.length) return [];

  const [vars, imgs, ratings] = await Promise.all([
    db.select().from(schema.variants).where(inArray(schema.variants.productId, ids)).orderBy(asc(schema.variants.sort), asc(schema.variants.price)),
    db.select().from(schema.productImages).where(inArray(schema.productImages.productId, ids)).orderBy(asc(schema.productImages.sort)),
    db
      .select({
        productId: schema.reviews.productId,
        avg: sql<number>`avg(${schema.reviews.rating})::float`,
        n: sql<number>`count(*)::int`,
      })
      .from(schema.reviews)
      .where(and(inArray(schema.reviews.productId, ids), eq(schema.reviews.approved, true)))
      .groupBy(schema.reviews.productId),
  ]);

  let list: ProductCardData[] = rows.map(({ p, categorySlug, categoryName }) => {
    const v = vars.filter((x) => x.productId === p.id);
    const img = imgs.find((x) => x.productId === p.id);
    const r = ratings.find((x) => x.productId === p.id);
    return {
      id: p.id,
      slug: p.slug,
      name: p.name,
      tagline: p.tagline,
      categorySlug,
      categoryName,
      veg: p.veg,
      bestseller: p.bestseller,
      giftable: p.giftable,
      art: p.art,
      image: img?.url ?? null,
      imageAlt: img?.alt ?? null,
      garlicOption: p.garlicOption,
      jarExtra: p.jarExtra,
      variants: v.map((x) => ({ id: x.id, label: x.label, price: x.price, compareAt: x.compareAt, stock: x.stock })),
      minPrice: v.length ? Math.min(...v.map((x) => x.price)) : 0,
      inStock: v.some((x) => x.stock > 0),
      rating: r ? Math.round(r.avg * 10) / 10 : null,
      reviewCount: r?.n ?? 0,
    };
  });

  if (f.maxPrice) list = list.filter((p) => p.minPrice <= f.maxPrice!);
  if (f.inStock) list = list.filter((p) => p.inStock);
  switch (f.sort) {
    case "price-asc":
      list.sort((a, b) => a.minPrice - b.minPrice);
      break;
    case "price-desc":
      list.sort((a, b) => b.minPrice - a.minPrice);
      break;
    case "name":
      list.sort((a, b) => a.name.localeCompare(b.name));
      break;
    case "newest":
      list.sort((a, b) => b.id - a.id);
      break;
  }
  if (f.ids) list.sort((a, b) => f.ids!.indexOf(a.id) - f.ids!.indexOf(b.id));
  return f.limit ? list.slice(0, f.limit) : list;
}

export async function getProduct(slug: string) {
  const db = await getDb();
  const [row] = await db
    .select({ p: schema.products, c: schema.categories })
    .from(schema.products)
    .leftJoin(schema.categories, eq(schema.products.categoryId, schema.categories.id))
    .where(and(eq(schema.products.slug, slug), eq(schema.products.active, true)));
  if (!row) return null;
  const [card] = await listProducts({ ids: [row.p.id] });
  const [images, reviews] = await Promise.all([
    db.select().from(schema.productImages).where(eq(schema.productImages.productId, row.p.id)).orderBy(asc(schema.productImages.sort)),
    db
      .select()
      .from(schema.reviews)
      .where(and(eq(schema.reviews.productId, row.p.id), eq(schema.reviews.approved, true)))
      .orderBy(desc(schema.reviews.createdAt)),
  ]);
  return { product: row.p, category: row.c, card, images, reviews };
}

export async function getCategories() {
  const db = await getDb();
  const cats = await db.select().from(schema.categories).orderBy(asc(schema.categories.sort));
  const counts = await db
    .select({ categoryId: schema.products.categoryId, n: sql<number>`count(*)::int` })
    .from(schema.products)
    .where(eq(schema.products.active, true))
    .groupBy(schema.products.categoryId);
  return cats.map((c) => ({ ...c, count: counts.find((x) => x.categoryId === c.id)?.n ?? 0 }));
}

export async function getCategory(slug: string) {
  const db = await getDb();
  const [c] = await db.select().from(schema.categories).where(eq(schema.categories.slug, slug));
  return c ?? null;
}

export async function getBanners(placement: string) {
  const db = await getDb();
  return db
    .select()
    .from(schema.banners)
    .where(and(eq(schema.banners.placement, placement), eq(schema.banners.active, true)))
    .orderBy(asc(schema.banners.sort));
}

export async function getSetting<T>(key: string, fallback: T): Promise<T> {
  const db = await getDb();
  const [row] = await db.select().from(schema.settings).where(eq(schema.settings.key, key));
  return row ? ({ ...fallback, ...(row.value as object) } as T) : fallback;
}

export const getShippingSettings = () => getSetting<ShippingSettings>("shipping", DEFAULT_SHIPPING);
export const getPaymentSettings = () => getSetting<{ cod: boolean; codFee: number }>("payments", { cod: false, codFee: 0 });

export async function getFeaturedReviews(limit = 6) {
  const db = await getDb();
  return db
    .select({ r: schema.reviews, productName: schema.products.name, productSlug: schema.products.slug })
    .from(schema.reviews)
    .innerJoin(schema.products, eq(schema.reviews.productId, schema.products.id))
    .where(and(eq(schema.reviews.approved, true), sql`${schema.reviews.rating} >= 4`))
    .orderBy(desc(schema.reviews.createdAt))
    .limit(limit);
}
