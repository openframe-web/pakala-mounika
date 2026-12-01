import { eq } from "drizzle-orm";
import type { NodePgDatabase } from "drizzle-orm/node-postgres";
import * as schema from "./schema";
import { PHOTOS, PRODUCT_PHOTOS } from "../photos";

/**
 * Gives products without any image a default photograph, once. Slugs that
 * were handled are remembered in settings, so a photo the shop deletes in
 * the admin is never added back, and uploaded photos are never touched.
 */
export async function syncDefaultPhotos(db: NodePgDatabase<typeof schema>) {
  const [row] = await db.select().from(schema.settings).where(eq(schema.settings.key, "default_photos"));
  const done = new Set<string>(((row?.value as { slugs?: string[] } | undefined)?.slugs) ?? []);
  const todo = Object.entries(PRODUCT_PHOTOS).filter(([slug]) => !done.has(slug));
  if (!todo.length) return;
  for (const [slug, key] of todo) {
    const p = PHOTOS[key];
    const [prod] = await db.select({ id: schema.products.id }).from(schema.products).where(eq(schema.products.slug, slug));
    if (p && prod) {
      const existing = await db.select({ id: schema.productImages.id }).from(schema.productImages).where(eq(schema.productImages.productId, prod.id));
      if (!existing.length) await db.insert(schema.productImages).values({ productId: prod.id, url: p.src, alt: p.alt, sort: 0 });
    }
    done.add(slug);
  }
  const value = { slugs: [...done] };
  await db.insert(schema.settings).values({ key: "default_photos", value }).onConflictDoUpdate({ target: schema.settings.key, set: { value } });
}
