import "server-only";
import { headers } from "next/headers";

/** Small in-memory fixed-window limiter. Use a shared store (e.g. Redis) when running several instances. */
const buckets = new Map<string, { n: number; reset: number }>();

export async function rateLimit(name: string, limit: number, windowMs: number) {
  const h = await headers();
  const ip = (h.get("x-forwarded-for") ?? "").split(",")[0].trim() || h.get("x-real-ip") || "local";
  const key = `${name}:${ip}`;
  const now = Date.now();
  const b = buckets.get(key);
  if (!b || b.reset < now) {
    buckets.set(key, { n: 1, reset: now + windowMs });
    return true;
  }
  b.n++;
  if (buckets.size > 10000) for (const [k, v] of buckets) if (v.reset < now) buckets.delete(k);
  return b.n <= limit;
}
