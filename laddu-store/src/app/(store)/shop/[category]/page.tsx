import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getCategory } from "@/lib/catalog";
import { ShopView, type ShopParams } from "@/components/ShopView";

export async function generateMetadata({ params }: { params: Promise<{ category: string }> }): Promise<Metadata> {
  const c = await getCategory((await params).category);
  if (!c) return {};
  return { title: `${c.name}: handmade & delivered across India`, description: c.description ?? undefined, alternates: { canonical: `/shop/${c.slug}` } };
}

export default async function CategoryPage({ params, searchParams }: { params: Promise<{ category: string }>; searchParams: Promise<ShopParams> }) {
  const c = await getCategory((await params).category);
  if (!c) notFound();
  return (
    <ShopView category={c.slug} params={await searchParams} title={c.name} intro={c.description} telugu={c.teluguName} />
  );
}
