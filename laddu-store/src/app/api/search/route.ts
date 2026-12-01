import { NextResponse } from "next/server";
import { listProducts } from "@/lib/catalog";

export async function GET(req: Request) {
  const q = new URL(req.url).searchParams.get("q")?.slice(0, 60) ?? "";
  if (q.trim().length < 2) return NextResponse.json({ results: [] });
  const results = (await listProducts({ q, limit: 8 })).map((p) => ({
    slug: p.slug,
    name: p.name,
    art: p.art,
    image: p.image,
    minPrice: p.minPrice,
    categoryName: p.categoryName,
  }));
  return NextResponse.json({ results });
}
