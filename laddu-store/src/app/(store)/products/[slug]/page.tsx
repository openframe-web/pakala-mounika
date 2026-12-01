import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getProduct, listProducts } from "@/lib/catalog";
import { brand, whatsappLink } from "@/lib/brand";
import { ProductGallery } from "@/components/product/ProductGallery";
import { ProductPurchase } from "@/components/product/ProductPurchase";
import { ReviewForm } from "@/components/product/ReviewForm";
import { ProductCard } from "@/components/ProductCard";
import { Accordion } from "@/components/ui/Accordion";
import { Stars, VegMark } from "@/components/ui/bits";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const data = await getProduct((await params).slug);
  if (!data) return {};
  const { product: p, card, images } = data;
  const description =
    p.seoDescription ?? `${p.tagline ? p.tagline + ". " : ""}${p.description ?? ""} From ₹${card.minPrice}. Made fresh after you order, delivered across India.`.trim();
  return {
    title: p.seoTitle ?? `${p.name}: buy online, made fresh`,
    description,
    alternates: { canonical: `/products/${p.slug}` },
    openGraph: { title: p.name, description, images: images[0] ? [images[0].url] : undefined, type: "website" },
  };
}

function AskUs({ what }: { what: string }) {
  return (
    <>
      We&apos;re finalising the {what} for this item.{" "}
      <a className="font-semibold text-saffron-deep underline underline-offset-4" href={whatsappLink(`Hi! Could you share the ${what} for this product?`)} target="_blank" rel="noopener noreferrer">
        Ask us on WhatsApp
      </a>{" "}
      and we&apos;ll tell you exactly what goes in.
    </>
  );
}

export default async function ProductPage({ params }: Props) {
  const data = await getProduct((await params).slug);
  if (!data) notFound();
  const { product: p, category, card, images, reviews } = data;
  const related = (await listProducts({ category: category?.slug, limit: 5 })).filter((x) => x.id !== p.id).slice(0, 4);

  const avg = reviews.length ? reviews.reduce((s, r) => s + r.rating, 0) / reviews.length : 0;
  const dist = [5, 4, 3, 2, 1].map((n) => ({ n, c: reviews.filter((r) => r.rating === n).length }));

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: p.name,
    description: p.description ?? p.tagline ?? undefined,
    sku: p.slug,
    category: category?.name,
    brand: { "@type": "Brand", name: brand.name },
    image: images.length ? images.map((i) => i.url) : undefined,
    offers: {
      "@type": "AggregateOffer",
      priceCurrency: "INR",
      lowPrice: Math.min(...card.variants.map((v) => v.price)),
      highPrice: Math.max(...card.variants.map((v) => v.price)),
      offerCount: card.variants.length,
      availability: card.inStock ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
      url: `${brand.siteUrl}/products/${p.slug}`,
    },
    ...(reviews.length
      ? {
          aggregateRating: { "@type": "AggregateRating", ratingValue: avg.toFixed(1), reviewCount: reviews.length },
          review: reviews.slice(0, 5).map((r) => ({
            "@type": "Review",
            reviewRating: { "@type": "Rating", ratingValue: r.rating },
            author: { "@type": "Person", name: r.name },
            reviewBody: r.body,
          })),
        }
      : {}),
  };
  const crumbs = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Shop", item: `${brand.siteUrl}/shop` },
      ...(category ? [{ "@type": "ListItem", position: 2, name: category.name, item: `${brand.siteUrl}/shop/${category.slug}` }] : []),
      { "@type": "ListItem", position: category ? 3 : 2, name: p.name, item: `${brand.siteUrl}/products/${p.slug}` },
    ],
  };

  const faqs = [
    {
      title: "When will my order be dispatched?",
      body: "Everything is made after you order, so it isn't instant. Most orders are dispatched within 1–2 days of payment, and you'll see the estimated delivery date for your PIN code at checkout.",
    },
    {
      title: "How long does it stay fresh?",
      body: p.shelfLifeDays
        ? `Best enjoyed within ${p.shelfLifeDays} days of the packed-on date printed on the label. ${p.storage ?? ""}`
        : "The best-before date is printed on every label.",
    },
    {
      title: "Can I send this as a gift?",
      body: (
        <>
          Yes. Add a gift message at checkout and we&apos;ll include it with your order. For festive boxes or bulk orders, see{" "}
          <Link href="/gifting" className="font-semibold text-saffron-deep underline underline-offset-4">gifting</Link>.
        </>
      ),
    },
    {
      title: "What if something arrives damaged?",
      body: (
        <>
          Message us within 48 hours of delivery with photos and we&apos;ll replace or refund the item. See our{" "}
          <Link href="/policies/refunds" className="font-semibold text-saffron-deep underline underline-offset-4">refund policy</Link>.
        </>
      ),
    },
  ];

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(crumbs).replace(/</g, "\\u003c") }} />

      <div className="container-x pb-10 pt-6 sm:pt-8">
        <nav aria-label="Breadcrumb" className="text-sm text-muted">
          <Link href="/" className="hover:text-cocoa">Home</Link> / <Link href="/shop" className="hover:text-cocoa">Shop</Link>
          {category && (
            <>
              {" "}/ <Link href={`/shop/${category.slug}`} className="hover:text-cocoa">{category.name}</Link>
            </>
          )}
        </nav>

        <div className="mt-6 grid gap-10 lg:grid-cols-2 lg:gap-16">
          <ProductGallery images={images.map((i) => ({ url: i.url, alt: i.alt }))} art={p.art} name={p.name} />

          <div>
            <div className="flex flex-wrap items-center gap-2">
              {p.bestseller && <span className="rounded-full bg-cocoa px-3 py-1 text-[0.68rem] font-bold uppercase tracking-[0.14em] text-ivory">Bestseller</span>}
              <span className="inline-flex items-center gap-1.5 rounded-full border border-line bg-white px-3 py-1 text-xs font-semibold">
                <VegMark veg={p.veg} /> {p.veg ? "Vegetarian" : "Non-vegetarian"}
              </span>
              {category && (
                <Link href={`/shop/${category.slug}`} className="rounded-full border border-line bg-white px-3 py-1 text-xs font-semibold hover:border-brown-soft">
                  {category.name}
                </Link>
              )}
            </div>
            <h1 className="mt-4 text-[2.4rem] leading-[1.02] sm:text-[3.2rem]">{p.name}</h1>
            {p.tagline && <p className="mt-3 font-display text-xl italic text-saffron-deep">{p.tagline}</p>}
            <a href="#reviews" className="mt-3 inline-flex items-center gap-2 text-sm text-brown-soft hover:text-cocoa">
              {reviews.length ? (
                <>
                  <Stars value={avg} /> {avg.toFixed(1)} · {reviews.length} review{reviews.length > 1 ? "s" : ""}
                </>
              ) : (
                <span className="underline underline-offset-4">Be the first to review</span>
              )}
            </a>
            {p.description && <p className="mt-6 text-[1.05rem] leading-relaxed text-brown-soft">{p.description}</p>}

            <div className="mt-8 border-t border-line pt-8">
              <ProductPurchase p={card} />
            </div>

            <div className="mt-10">
              <Accordion
                items={[
                  { title: "Ingredients", body: p.ingredients ? <p className="whitespace-pre-line">{p.ingredients}</p> : <AskUs what="ingredient list" /> },
                  {
                    title: "Allergens",
                    body: (
                      <>
                        {p.allergens ? <p className="whitespace-pre-line">{p.allergens}</p> : <p><AskUs what="allergen details" /></p>}
                        <p className="mt-2">Made in a home kitchen that also handles peanuts, sesame and tree nuts, so traces are possible.</p>
                      </>
                    ),
                  },
                  { title: "Nutritional information", body: p.nutrition ? <p className="whitespace-pre-line">{p.nutrition}</p> : <AskUs what="nutritional information" /> },
                  {
                    title: "Storage & shelf life",
                    body: (
                      <>
                        {p.storage && <p>{p.storage}</p>}
                        {p.shelfLifeDays && (
                          <p className="mt-2">
                            Best within <b>{p.shelfLifeDays} days</b> of the packed-on date.
                          </p>
                        )}
                        <p className="mt-2">Available in {card.variants.map((v) => v.label).join(", ")}.</p>
                      </>
                    ),
                  },
                  {
                    title: "Delivery & returns",
                    body: (
                      <>
                        <p>Delivered across India by tracked courier. Delivery charges depend on your PIN code and are shown before you pay. Free delivery above ₹1,499.</p>
                        <p className="mt-2">
                          Food can&apos;t be returned once opened, but anything damaged, missing or wrong is replaced or refunded.{" "}
                          <Link href="/policies/shipping" className="font-semibold text-saffron-deep underline underline-offset-4">Shipping policy</Link>
                        </p>
                      </>
                    ),
                  },
                ]}
                defaultOpen={-1}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Reviews */}
      <section id="reviews" className="scroll-mt-28 border-t border-line bg-cream/60">
        <div className="container-x grid gap-10 py-16 lg:grid-cols-[22rem_1fr]">
          <div>
            <p className="eyebrow">Reviews</p>
            <h2 className="mt-3 text-[2.2rem]">What customers say</h2>
            {reviews.length ? (
              <div className="mt-6">
                <p className="flex items-center gap-3">
                  <span className="font-display text-5xl">{avg.toFixed(1)}</span>
                  <span>
                    <Stars value={avg} size={18} />
                    <span className="block text-sm text-muted">{reviews.length} reviews</span>
                  </span>
                </p>
                <ul className="mt-5 space-y-1.5">
                  {dist.map(({ n, c }) => (
                    <li key={n} className="flex items-center gap-3 text-sm">
                      <span className="w-3">{n}</span>
                      <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-parchment">
                        <span className="block h-full rounded-full bg-turmeric" style={{ width: `${(c / reviews.length) * 100}%` }} />
                      </span>
                      <span className="w-6 text-right text-muted">{c}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ) : (
              <p className="mt-4 text-brown-soft">No reviews yet. Tried it? Your words help other families choose.</p>
            )}
            <div className="mt-6">
              <ReviewForm productId={p.id} />
            </div>
          </div>
          <div className="space-y-4">
            {reviews.length === 0 && (
              <div className="grid h-full min-h-48 place-items-center rounded-[1.6rem] border border-dashed border-parchment p-8 text-center text-brown-soft">
                Every review here is from a real customer and appears after a quick check by our team.
              </div>
            )}
            {reviews.map((r) => (
              <article key={r.id} className="rounded-[1.4rem] border border-line bg-white p-6">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <Stars value={r.rating} />
                  <time className="text-xs text-muted" dateTime={r.createdAt.toISOString()}>
                    {r.createdAt.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                  </time>
                </div>
                {r.title && <h3 className="mt-3 font-display text-lg">{r.title}</h3>}
                <p className="mt-2 leading-relaxed text-brown-soft">{r.body}</p>
                <p className="mt-4 text-sm">
                  <b>{r.name}</b>
                  {r.city && <span className="text-muted">, {r.city}</span>}
                  {r.verified && <span className="ml-2 rounded-full bg-leaf/10 px-2 py-0.5 text-[0.7rem] font-bold text-leaf">Verified buyer</span>}
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="container-x grid gap-10 py-16 lg:grid-cols-[22rem_1fr]">
        <div>
          <p className="eyebrow">Good to know</p>
          <h2 className="mt-3 text-[2.2rem]">Questions, answered</h2>
          <Link href="/faq" className="mt-4 inline-block font-semibold text-saffron-deep underline underline-offset-4">All FAQs</Link>
        </div>
        <Accordion items={faqs} defaultOpen={-1} />
      </section>

      {related.length > 0 && (
        <section className="container-x pb-8">
          <h2 className="text-[2rem]">You may also love</h2>
          <div className="mt-8 grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 lg:grid-cols-4">
            {related.map((r) => (
              <ProductCard key={r.id} p={r} />
            ))}
          </div>
        </section>
      )}
    </>
  );
}
