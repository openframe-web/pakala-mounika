import "server-only";
import crypto from "node:crypto";
import { getDb, schema } from "./db";

const MAX_BYTES = 5 * 1024 * 1024;
const TYPES = ["image/jpeg", "image/png", "image/webp", "image/avif"];

/**
 * Stores an uploaded image. Uses Supabase Storage when configured
 * (NEXT_PUBLIC_SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, SUPABASE_BUCKET with a
 * public bucket); otherwise keeps the file in the database and serves it from
 * /media/<key> so uploads work on any host.
 */
export async function storeImage(file: File): Promise<string> {
  if (!TYPES.includes(file.type)) throw new Error("Please upload a JPG, PNG, WebP or AVIF image.");
  if (file.size > MAX_BYTES) throw new Error("Images must be 5 MB or smaller.");
  const ext = file.type.split("/")[1].replace("jpeg", "jpg");
  const key = `${Date.now()}-${crypto.randomBytes(6).toString("hex")}.${ext}`;
  const buf = Buffer.from(await file.arrayBuffer());

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const bucket = process.env.SUPABASE_BUCKET;
  if (url && serviceKey && bucket) {
    const res = await fetch(`${url}/storage/v1/object/${bucket}/products/${key}`, {
      method: "POST",
      headers: { Authorization: `Bearer ${serviceKey}`, "Content-Type": file.type, "x-upsert": "true" },
      body: buf,
    });
    if (!res.ok) throw new Error(`Upload failed (${res.status})`);
    return `${url}/storage/v1/object/public/${bucket}/products/${key}`;
  }
  const db = await getDb();
  await db.insert(schema.media).values({ key, contentType: file.type, data: buf.toString("base64") });
  return `/media/${key}`;
}
