import Link from "next/link";
import { listProducts, getCategories, type SortKey } from "@/lib/catalog";
import { ProductCard } from "./ProductCard";
import { ShopFilters } from "./ShopFilters";

export type ShopParams = { q?: string; sort?: string; veg?: string; max?: string; stock?: string };

export async function ShopView({ category, params, title, intro, telugu }: { category?: string; params: ShopParams; title: string; intro?: string | null; telugu?: string | null }) {
  const sort = (["featured", "price-asc", "price-desc", "name", "newest"].includes(params.sort ?? "") ? params.sort : "featured") as SortKey;
  const [products, categories] = await Promise.all([
    listProducts({
      category,
      q: params.q?.slice(0, 60),
      sort,
      veg: params.veg === "1",
      maxPrice: params.max ? Number(params.max) || undefined : undefined,
      inStock: params.stock === "1",
    }),
    getCategories(),
  ]);

  return (
    <div>
      <section className="grain border-b border-line bg-cream">
        <div className="container-x py-12 sm:py-16">
          <nav aria-label="Breadcrumb" className="text-sm text-muted">
            <Link href="/" className="hover:text-cocoa">Home</Link> <span aria-hidden>/</span>{" "}
            {category ? (
              <>
                <Link href="/shop" className="hover:text-cocoa">Shop</Link> <span aria-hidden>/</span> <span className="text-cocoa">{title}</span>
              </>
            ) : (
              <span className="text-cocoa">Shop</span>
            )}
          </nav>
          {telugu && <p className="mt-6 font-telugu text-lg text-gold">{telugu}</p>}
          <h1 className={`${telugu ? "mt-1" : "mt-6"} text-[2.6rem] leading-none sm:text-[3.6rem]`}>
            {params.q ? <>Results for “{params.q}”</> : title}
          </h1>
          {intro && !params.q && <p className="mt-4 max-w-2xl text-lg text-brown-soft">{intro}</p>}
        </div>
      </section>

      <div className="sticky top-[4.25rem] z-30 border-b border-line bg-ivory/92 backdrop-blur-xl lg:top-20">
        <div className="container-x">
          <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 py-3 sm:mx-0 sm:px-0">
            <Link href="/shop" className={`shrink-0 rounded-full border px-4 py-2 text-sm font-semibold transition ${!category ? "border-cocoa bg-cocoa text-ivory" : "border-line bg-white hover:border-brown-soft"}`}>
              All
            </Link>
            {categories.map((c) => (
              <Link
                key={c.slug}
                href={`/shop/${c.slug}`}
                className={`shrink-0 rounded-full border px-4 py-2 text-sm font-semibold transition ${category === c.slug ? "border-cocoa bg-cocoa text-ivory" : "border-line bg-white hover:border-brown-soft"}`}
              >
                {c.name} <span className={category === c.slug ? "text-ivory/80" : "text-muted"}>{c.count}</span>
              </Link>
            ))}
          </div>
        </div>
      </div>

      <div className="container-x py-8">
        <h2 className="sr-only">Products</h2>
        <ShopFilters count={products.length} />
        {products.length ? (
          <div className="mt-8 grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 md:grid-cols-3 lg:grid-cols-4">
            {products.map((p, i) => (
              <ProductCard key={p.id} p={p} priority={i < 4} />
            ))}
          </div>
        ) : (
          <div className="mx-auto mt-16 max-w-md text-center">
            <p className="font-display text-2xl">Nothing matches just yet</p>
            <p className="mt-2 text-brown-soft">Try a different word or clear the filters. Looking for something special? Ask us on WhatsApp.</p>
            <Link href="/shop" className="btn btn-primary mt-6">Clear filters</Link>
          </div>
        )}
      </div>
    </div>
  );
}
