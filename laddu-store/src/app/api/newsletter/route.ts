import { NextResponse } from "next/server";
import { z } from "zod";
import { getDb, schema } from "@/lib/db";

export async function POST(req: Request) {
  const parsed = z.object({ email: z.email().max(200) }).safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Please enter a valid email address." }, { status: 400 });
  const db = await getDb();
  await db.insert(schema.newsletter).values({ email: parsed.data.email.toLowerCase() }).onConflictDoNothing();
  return NextResponse.json({ ok: true });
}
