import { NextResponse } from "next/server";
import { and, eq } from "drizzle-orm";
import { z } from "zod";
import { getSessionUser } from "@/lib/auth";
import { getDb, schema } from "@/lib/db";

async function ids(userId: number) {
  const db = await getDb();
  const rows = await db.select().from(schema.wishlist).where(eq(schema.wishlist.userId, userId));
  return rows.map((r) => r.productId);
}

export async function GET() {
  const u = await getSessionUser();
  if (!u) return NextResponse.json({ error: "Sign in" }, { status: 401 });
  return NextResponse.json({ ids: await ids(u.id) });
}

/** Merge a guest wishlist into the account. */
export async function POST(req: Request) {
  const u = await getSessionUser();
  if (!u) return NextResponse.json({ error: "Sign in" }, { status: 401 });
  const p = z.object({ merge: z.array(z.number().int()).max(200) }).safeParse(await req.json().catch(() => null));
  if (p.success && p.data.merge.length) {
    const db = await getDb();
    const existing = new Set((await db.select({ id: schema.products.id }).from(schema.products)).map((r) => r.id));
    const vals = p.data.merge.filter((id) => existing.has(id)).map((productId) => ({ userId: u.id, productId }));
    if (vals.length) await db.insert(schema.wishlist).values(vals).onConflictDoNothing();
  }
  return NextResponse.json({ ids: await ids(u.id) });
}

export async function PUT(req: Request) {
  const u = await getSessionUser();
  if (!u) return NextResponse.json({ error: "Sign in" }, { status: 401 });
  const p = z.object({ productId: z.number().int() }).safeParse(await req.json().catch(() => null));
  if (!p.success) return NextResponse.json({ error: "Bad request" }, { status: 400 });
  const db = await getDb();
  await db.insert(schema.wishlist).values({ userId: u.id, productId: p.data.productId }).onConflictDoNothing();
  return NextResponse.json({ ok: true });
}

export async function DELETE(req: Request) {
  const u = await getSessionUser();
  if (!u) return NextResponse.json({ error: "Sign in" }, { status: 401 });
  const p = z.object({ productId: z.number().int() }).safeParse(await req.json().catch(() => null));
  if (!p.success) return NextResponse.json({ error: "Bad request" }, { status: 400 });
  const db = await getDb();
  await db.delete(schema.wishlist).where(and(eq(schema.wishlist.userId, u.id), eq(schema.wishlist.productId, p.data.productId)));
  return NextResponse.json({ ok: true });
}
