import { eq } from "drizzle-orm";
import { getDb, schema } from "@/lib/db";

export async function GET(_req: Request, ctx: { params: Promise<{ key: string }> }) {
  const { key } = await ctx.params;
  const db = await getDb();
  const [m] = await db.select().from(schema.media).where(eq(schema.media.key, key));
  if (!m) return new Response("Not found", { status: 404 });
  return new Response(Buffer.from(m.data, "base64"), {
    headers: { "Content-Type": m.contentType, "Cache-Control": "public, max-age=31536000, immutable" },
  });
}
