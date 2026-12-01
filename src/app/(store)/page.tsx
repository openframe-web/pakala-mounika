import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Flame, Gift, HandHeart, Leaf, PackageCheck, ShieldCheck, Sparkles, Truck, MessageCircle, Clock } from "lucide-react";
import { brand, whatsappLink } from "@/lib/brand";
import { getBanners, getCategories, getFeaturedReviews, listProducts } from "@/lib/catalog";
import { ProductCard } from "@/components/ProductCard";
import { ProductArt } from "@/components/ProductArt";
import { Picture } from "@/components/Picture";
import { SectionHeading, Stars } from "@/components/ui/bits";
import { Newsletter } from "@/components/Newsletter";
import { Reveal } from "@/components/ui/Reveal";

const CATEGORY_PHOTO: Record<string, string> = {
  sweets: "boondi",
  snacks: "murukku",
  pickles: "mango-pot",
};

const CATEGORY_ART: Record<string, string> = {
  sweets: "laddu:boondi",
  snacks: "ring:chekodilu",
  pickles: "jar:avakaya",
  podis: "powder:idly-karam-podi",
  "instant-mix": "pouch:pulihora",
};

export default async function Home() {
  const [bestsellers, categories, gifts, promo, reviews] = await Promise.all([
    listProducts({ bestseller: true, limit: 8 }),
    getCategories(),
    listProducts({ giftable: true, limit: 4 }),
    getBanners("promo"),
    getFeaturedReviews(6),
  ]);
  const gift = promo[0];
  const laddus = await listProducts({ category: "sweets", limit: 6 });

  return (
    <>
      {/* HERO */}
      <section className="grain relative overflow-hidden bg-cream">
        <div aria-hidden className="pointer-events-none absolute -right-40 -top-40 h-[42rem] w-[42rem] rounded-full bg-[radial-gradient(circle,rgb(242_179_61/0.35),transparent_65%)]" />
        <div aria-hidden className="pointer-events-none absolute -bottom-52 -left-40 h-[36rem] w-[36rem] rounded-full bg-[radial-gradient(circle,rgb(227_137_31/0.14),transparent_65%)]" />
        <div className="container-x relative grid items-center gap-10 pb-16 pt-10 sm:pt-14 lg:grid-cols-[1.05fr_1fr] lg:gap-6 lg:pb-24 lg:pt-16">
          <div className="animate-fade-up">
            <p className="font-telugu text-lg text-gold">{brand.teluguTagline} · {brand.teluguTaglineMeaning.toLowerCase()}</p>
            <h1 className="mt-4 text-[2.9rem] leading-[0.98] text-cocoa sm:text-[4rem] lg:text-[5.1rem]">
              Laddus rolled by hand,{" "}
              <em className="font-display font-normal italic text-saffron-deep">made fresh</em> for you.
            </h1>
            <p className="mt-6 max-w-xl text-[1.08rem] leading-relaxed text-brown-soft sm:text-lg">
              Boondi, nuvvula and dry fruit laddus, Andhra pickles and crisp tea-time snacks from a Telugu home kitchen. Small batches,
              no artificial preservatives, delivered across India.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link href="/shop" className="btn btn-saffron h-14 px-8 text-base">
                Shop now <ArrowRight className="h-4 w-4" />
              </Link>
              <Link href="/gifting" className="btn btn-outline h-14 px-8 text-base">
                <Gift className="h-4 w-4" /> Festive gift boxes
              </Link>
            </div>
            <ul className="mt-10 grid max-w-xl grid-cols-2 gap-x-6 gap-y-3 text-[0.88rem] font-semibold text-brown sm:grid-cols-4 sm:gap-3">
              {[
                [Flame, "Made after you order"],
                [HandHeart, "Small batches"],
                [Leaf, "No artificial preservatives"],
                [Truck, "Ships across India"],
              ].map(([Icon, t], i) => {
                const I = Icon as typeof Flame;
                return (
                  <li key={i} className="flex items-center gap-2 sm:flex-col sm:items-start">
                    <I className="h-5 w-5 text-saffron-deep" />
                    <span className="leading-tight">{t as string}</span>
                  </li>
                );
              })}
            </ul>
          </div>

          <div className="relative mx-auto w-full max-w-[34rem]">
            <div className="relative aspect-[4/4.4] overflow-hidden rounded-t-[16rem] rounded-b-[2rem] border border-gold-soft/50 bg-gradient-to-b from-[#fff2d6] to-[#f3dcb3] shadow-lift">
              
              <Picture k="buniya" art="laddu:boondi" priority sizes="(min-width: 1024px) 34rem, 92vw" />
              <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-cocoa/25 via-transparent to-transparent" />
            </div>
            <div className="absolute -left-3 top-[52%] hidden animate-fade-up rounded-2xl bg-ivory/95 px-4 py-3 shadow-lift backdrop-blur [animation-delay:.4s] sm:block">
              <p className="text-[0.68rem] font-bold uppercase tracking-[0.18em] text-gold">Made to order</p>
              <p className="font-display text-xl">Rolled fresh, never stocked</p>
            </div>
            <div className="absolute -right-2 bottom-[6%] animate-fade-up rounded-2xl bg-cocoa px-4 py-3 text-ivory shadow-lift [animation-delay:.6s]">
              <p className="text-[0.68rem] font-bold uppercase tracking-[0.18em] text-turmeric">Free delivery</p>
              <p className="font-display text-xl">on orders above ₹1,499</p>
            </div>
          </div>
        </div>
      </section>

      {/* MARQUEE */}
      <div className="overflow-hidden border-y border-line bg-ivory py-4" aria-hidden>
        <div className="flex w-max animate-marquee gap-10 whitespace-nowrap font-display text-2xl italic text-brown-soft/80">
          {Array.from({ length: 2 }).flatMap((_, k) =>
            ["Boondi Laddu", "Nuvvula Laddu", "Avakaya", "Sunnundalu", "Chekodilu", "Gongura", "Ravva Laddu", "Ariselu", "Kandi Podi", "Dry Fruit Laddu"].map((t) => (
              <span key={`${k}-${t}`} className="flex items-center gap-10">
                {t} <Sparkles className="h-4 w-4 text-gold" />
              </span>
            )),
          )}
        </div>
      </div>

      {/* BESTSELLERS */}
      <section className="container-x py-20 sm:py-24">
        <div className="flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-end">
          <SectionHeading align="left" eyebrow="Most loved" title={<>Our bestsellers</>} intro="The boxes our customers order again and again. Pick a size and add to cart in one tap." />
          <Link href="/shop" className="group inline-flex shrink-0 items-center gap-2 font-bold text-cocoa">
            Shop all <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" />
          </Link>
        </div>
        <div className="mt-12 grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 lg:grid-cols-4">
          {bestsellers.map((p, i) => (
            <Reveal key={p.id} delay={i * 60}>
              <ProductCard p={p} priority={i < 2} />
            </Reveal>
          ))}
        </div>
      </section>

      {/* CATEGORIES */}
      <section className="bg-cream py-20 sm:py-24">
        <div className="container-x">
          <SectionHeading eyebrow="Shop by category" telugu="మా వంటగది నుండి" title="Everything from a Telugu kitchen" />
          <div className="mt-12 grid grid-cols-2 gap-4 sm:gap-5 lg:grid-cols-5">
            {categories.map((c, i) => (
              <Reveal key={c.slug} delay={i * 70} className={i === 0 ? "col-span-2 lg:col-span-1" : ""}>
                <Link href={`/shop/${c.slug}`} className="group relative block aspect-[4/5] overflow-hidden rounded-[1.6rem] bg-sand shadow-soft">
                  <Picture k={CATEGORY_PHOTO[c.slug] ?? ""} art={CATEGORY_ART[c.slug] ?? ""} title={c.name} sizes="(min-width: 1024px) 20vw, 50vw" className="transition-transform duration-[1.2s] group-hover:scale-105" />
                  <div className="absolute inset-0 bg-gradient-to-t from-cocoa/85 via-cocoa/10 to-transparent" />
                  <div className="absolute inset-x-0 bottom-0 p-5 text-ivory">
                    <p className="font-telugu text-sm text-gold-soft">{c.teluguName}</p>
                    <p className="font-display text-[1.45rem] leading-tight">{c.name}</p>
                    <p className="mt-1 flex items-center gap-1.5 text-xs font-semibold text-ivory/75">
                      {c.count} to choose from <ArrowRight className="h-3.5 w-3.5 transition group-hover:translate-x-1" />
                    </p>
                  </div>
                </Link>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* WHY */}
      <section className="container-x py-20 sm:py-28">
        <SectionHeading eyebrow="Why families choose us" title={<>Tastes like home, <em className="italic text-saffron-deep">because it is</em></>} intro="Traditional recipes, cooked slowly and in small batches, the way Telugu kitchens always have." />
        <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { Icon: Flame, t: "Made only after you order", d: "Nothing waits in a warehouse. Your batch is roasted, rolled and packed once your order is confirmed." },
            { Icon: HandHeart, t: "Hand-rolled, small batches", d: "The size a home kitchen does well. Every laddu is shaped by hand, the traditional way." },
            { Icon: Leaf, t: "No artificial preservatives", d: "Sweets made fresh need nothing added. Pickles keep the traditional way, with salt, oil and spice." },
            { Icon: PackageCheck, t: "Packed to travel", d: "Leak-proof pickle pouches, cushioned sweet boxes and tracked couriers to every corner of India." },
          ].map(({ Icon, t, d }, i) => (
            <Reveal key={t} delay={i * 80}>
              <div className="group h-full rounded-[1.6rem] border border-line bg-white p-7 transition duration-500 hover:-translate-y-1 hover:shadow-lift">
                <span className="grid h-14 w-14 place-items-center rounded-2xl bg-gradient-to-br from-turmeric/30 to-saffron/20 text-saffron-deep transition group-hover:scale-105">
                  <Icon className="h-6 w-6" />
                </span>
                <h3 className="mt-6 text-[1.35rem] leading-snug">{t}</h3>
                <p className="mt-3 text-[0.95rem] leading-relaxed text-brown-soft">{d}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* PROCESS */}
      <section className="relative overflow-hidden bg-cocoa py-20 text-ivory sm:py-28">
        <div aria-hidden className="pointer-events-none absolute inset-0 opacity-[0.07] [background-image:radial-gradient(circle,#d8b571_1.5px,transparent_2px)] [background-size:26px_26px]" />
        <div className="container-x relative grid gap-14 lg:grid-cols-2 lg:items-center">
          <div>
            <p className="font-telugu text-lg text-gold-soft">ఓపికతో, ప్రేమతో</p>
            <p className="eyebrow mt-2 !text-turmeric">From our kitchen to yours</p>
            <h2 className="mt-4 text-[2.2rem] leading-[1.05] sm:text-[3rem]">Slow food, made with patience.</h2>
            <p className="mt-5 max-w-lg text-[1.02rem] leading-relaxed text-ivory/70">
              Good laddus can&apos;t be rushed. Here&apos;s what happens between your order and the moment you lift the lid.
            </p>
            <ol className="mt-10 space-y-7">
              {[
                ["You order", "Choose your sweets and pay securely with UPI, card or net banking."],
                ["We roast & roll", "Your batch is roasted slowly and rolled by hand in our kitchen."],
                ["Packed the same day", "Sealed, labelled with a packed-on date, and cushioned for the journey."],
                ["Delivered to your door", "Tracked courier delivery, with updates by email and on your order page."],
              ].map(([t, d], i) => (
                <li key={t} className="flex gap-5">
                  <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full border border-gold-soft/40 font-display text-xl text-turmeric">{i + 1}</span>
                  <div>
                    <p className="font-display text-xl">{t}</p>
                    <p className="mt-1 text-[0.95rem] text-ivory/65">{d}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
          <div className="grid grid-cols-2 gap-4">
            {[["making", "laddu:nuvvula"], ["making-wok", "laddu:ravva"], ["boondi", "laddu:dryfruit"], ["sunnundalu", "laddu:ragi"]].map(([k, a], i) => (
              <Reveal key={k} delay={i * 90} className={i % 2 ? "translate-y-8" : ""}>
                <div className="relative aspect-square overflow-hidden rounded-[1.6rem] ring-1 ring-gold-soft/20">
                  <Picture k={k} art={a} sizes="(min-width: 1024px) 22vw, 45vw" />
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* LADDU EDIT */}
      {laddus.length > 0 && (
        <section className="container-x py-20 sm:py-24">
          <SectionHeading eyebrow="The laddu collection" telugu="లడ్డూలు" title="Six laddus, six stories" intro="From the boondi laddu of every celebration to the sesame laddus of Sankranti." />
          <div className="no-scrollbar -mx-4 mt-12 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-4 sm:mx-0 sm:grid sm:grid-cols-3 sm:gap-6 sm:overflow-visible sm:px-0 lg:grid-cols-6">
            {laddus.map((p) => (
              <Link key={p.id} href={`/products/${p.slug}`} className="group w-[44%] shrink-0 snap-start sm:w-auto">
                <div className="relative aspect-square overflow-hidden rounded-full border-4 border-white shadow-soft transition duration-500 group-hover:shadow-lift">
                  {p.image?.startsWith("/photos/") ? (
                    <Image src={p.image} alt={p.imageAlt ?? p.name} fill sizes="(min-width: 1024px) 16vw, 44vw" className="object-cover transition-transform duration-700 group-hover:scale-110" />
                  ) : (
                    <ProductArt art={p.art} title={p.name} className="h-full w-full scale-125 transition-transform duration-700 group-hover:scale-[1.35]" />
                  )}
                </div>
                <p className="mt-4 text-center font-display text-xl leading-tight group-hover:text-saffron-deep">{p.name}</p>
                <p className="text-center text-sm text-muted">from ₹{p.minPrice}</p>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* STORY */}
      <section className="bg-cream py-20 sm:py-28">
        <div className="container-x grid gap-12 lg:grid-cols-[1fr_1.1fr] lg:items-center">
          <div className="relative mx-auto aspect-[4/5] w-full max-w-md overflow-hidden rounded-[2rem] shadow-lift">
            <Picture k="tradition" art="laddu:boondi" sizes="(min-width: 1024px) 28rem, 92vw" />
          </div>
          <div>
            <p className="eyebrow">Our story</p>
            <blockquote className="mt-5 font-display text-[1.9rem] leading-[1.18] text-cocoa sm:text-[2.5rem]">
              “Every box of laddus is a way of saying <em className="italic text-saffron-deep">we&apos;re thinking of you</em>.”
            </blockquote>
            <div className="mt-6 space-y-4 text-[1.02rem] leading-relaxed text-brown-soft">
              <p>
                In Telugu homes, festival mornings smell of warm ghee and roasting gram flour, and the whole family gathers to roll laddus while they are still warm.
                Those sweets travel: to neighbours, to relatives, to children in faraway cities.
              </p>
              <p>
                {brand.name}, from <span className="font-telugu">మధురం</span>, &ldquo;sweetness&rdquo;, carries on that habit of sharing. Recipes from Telugu kitchens,
                cooked in small batches and sent wherever home is missed.
              </p>
            </div>
            <Link href="/our-story" className="btn btn-primary mt-8">
              Read our story <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* REVIEWS / TRUST */}
      <section className="container-x py-20 sm:py-24">
        {reviews.length > 0 ? (
          <>
            <SectionHeading eyebrow="Kind words" title="From our customers' kitchens" />
            <div className="mt-12 grid gap-5 md:grid-cols-3">
              {reviews.map(({ r, productName, productSlug }) => (
                <figure key={r.id} className="flex flex-col rounded-[1.6rem] border border-line bg-white p-7">
                  <Stars value={r.rating} />
                  {r.title && <p className="mt-4 font-display text-xl">{r.title}</p>}
                  <blockquote className="mt-3 flex-1 text-[0.98rem] leading-relaxed text-brown-soft">“{r.body}”</blockquote>
                  <figcaption className="mt-6 border-t border-line pt-4 text-sm">
                    <b>{r.name}</b>
                    {r.city && <span className="text-muted">, {r.city}</span>}
                    {r.verified && <span className="ml-2 rounded-full bg-leaf/10 px-2 py-0.5 text-[0.7rem] font-bold text-leaf">Verified buyer</span>}
                    <Link href={`/products/${productSlug}`} className="mt-1 block text-xs text-saffron-deep">
                      on {productName}
                    </Link>
                  </figcaption>
                </figure>
              ))}
            </div>
          </>
        ) : (
          <div className="grid gap-10 rounded-[2rem] border border-line bg-white p-8 sm:p-12 lg:grid-cols-[1.1fr_1fr] lg:items-center">
            <div>
              <p className="eyebrow">Shop with confidence</p>
              <h2 className="mt-3 text-[2rem] leading-tight sm:text-[2.5rem]">Our promise to every customer</h2>
              <p className="mt-4 text-brown-soft">
                Every review on this site comes from a real customer, and is never edited or invented. Tried something from us? We&apos;d love to
                hear how it tasted.
              </p>
              <Link href="/shop" className="mt-6 inline-flex items-center gap-2 font-bold text-saffron-deep">
                Order and share your review <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
            <ul className="grid gap-3 sm:grid-cols-2">
              {[
                { Icon: ShieldCheck, t: "Secure payments", d: "UPI, cards and net banking through a PCI-DSS compliant gateway." },
                { Icon: PackageCheck, t: "Damage-free promise", d: "Anything damaged in transit is replaced or refunded." },
                { Icon: MessageCircle, t: "Real people on WhatsApp", d: `${brand.hours}.` },
                { Icon: Clock, t: "Packed-on dates", d: "Every pack is labelled with its packed-on and best-before date." },
              ].map(({ Icon, t, d }) => (
                <li key={t} className="rounded-2xl bg-cream p-5">
                  <Icon className="h-5 w-5 text-saffron-deep" />
                  <p className="mt-3 font-bold">{t}</p>
                  <p className="mt-1 text-sm text-brown-soft">{d}</p>
                </li>
              ))}
            </ul>
          </div>
        )}
      </section>

      {/* GIFTING */}
      <section className="container-x pb-20 sm:pb-24">
        <div className="relative overflow-hidden rounded-[2.2rem] bg-gradient-to-br from-[#5a2a14] via-[#3a1c0f] to-cocoa text-ivory">
          <div aria-hidden className="pointer-events-none absolute -right-20 -top-20 h-96 w-96 rounded-full bg-[radial-gradient(circle,rgb(242_179_61/0.35),transparent_65%)]" />
          <div className="relative grid gap-10 p-8 sm:p-12 lg:grid-cols-[1fr_1.2fr] lg:items-center lg:p-16">
            <div>
              <p className="font-telugu text-lg text-gold-soft">పండుగ కానుకలు</p>
              <p className="eyebrow mt-2 !text-turmeric">Festive & special gifting</p>
              <h2 className="mt-4 text-[2.2rem] leading-[1.05] sm:text-[3rem]">{gift?.title ?? "Gift boxes for every occasion"}</h2>
              <p className="mt-5 max-w-md text-ivory/75">
                {gift?.subtitle ?? "Sankranti, Diwali, weddings, housewarmings and corporate gifting, made fresh in the quantity you need."}
              </p>
              <div className="mt-6 flex flex-wrap gap-2 text-xs font-semibold">
                {["Sankranti", "Diwali", "Weddings", "Housewarmings", "Corporate"].map((t) => (
                  <span key={t} className="rounded-full border border-ivory/20 px-3 py-1.5">{t}</span>
                ))}
              </div>
              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <Link href={gift?.ctaHref ?? "/gifting"} className="btn btn-saffron">
                  {gift?.ctaLabel ?? "Plan a gift order"} <ArrowRight className="h-4 w-4" />
                </Link>
                <a href={whatsappLink("Hi! I'd like a quote for gift boxes.")} target="_blank" rel="noopener noreferrer" className="btn border border-ivory/30 text-ivory hover:bg-ivory/10">
                  Get a quote on WhatsApp
                </a>
              </div>
            </div>
            {gift?.imageUrl ? (
              <div className="relative aspect-[4/3] overflow-hidden rounded-[1.6rem] ring-1 ring-ivory/15">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={gift.imageUrl} alt={gift.title} className="h-full w-full object-cover" loading="lazy" />
              </div>
            ) : (
            <div className="grid grid-cols-2 gap-3 sm:gap-4">
              {gifts.map((p) => (
                <Link key={p.id} href={`/products/${p.slug}`} className="group rounded-[1.4rem] bg-ivory/5 p-2 ring-1 ring-ivory/10 transition hover:bg-ivory/10">
                  <div className="relative aspect-square overflow-hidden rounded-[1.1rem]">
                    {p.image?.startsWith("/photos/") ? (
                      <Image src={p.image} alt={p.imageAlt ?? p.name} fill sizes="(min-width: 1024px) 18vw, 45vw" className="object-cover transition duration-700 group-hover:scale-105" />
                    ) : (
                      <ProductArt art={p.art} title={p.name} className="h-full w-full transition duration-700 group-hover:scale-105" />
                    )}
                  </div>
                  <p className="px-2 pb-1 pt-3 font-display text-[1.2rem] leading-tight">{p.name}</p>
                  <p className="px-2 pb-2 text-xs text-ivory/60">from ₹{p.minPrice}</p>
                </Link>
              ))}
            </div>
            )}
          </div>
        </div>
      </section>

      {/* SOCIAL */}
      <section className="container-x pb-20">
        <div className="flex flex-col items-center text-center">
          <p className="eyebrow">Follow the kitchen</p>
          <h2 className="mt-3 text-[2rem] sm:text-[2.5rem]">
            <a href={brand.social.instagram} target="_blank" rel="noopener noreferrer" className="hover:text-saffron-deep">
              {brand.social.instagramHandle}
            </a>
          </h2>
          <p className="mt-3 max-w-lg text-brown-soft">Fresh batches, festival menus and behind-the-scenes from our kitchen. Tag us when your parcel arrives.</p>
        </div>
        <div className="mt-10 grid grid-cols-3 gap-2 sm:gap-3 lg:grid-cols-6">
          {["laddu:boondi", "jar:gongura", "spiral:butter", "laddu:sunnundalu", "shell:gavvalu", "powder:kandi-podi"].map((a) => (
            <a key={a} href={brand.social.instagram} target="_blank" rel="noopener noreferrer" className="group relative aspect-square overflow-hidden rounded-2xl" aria-label="View on Instagram">
              <ProductArt art={a} className="h-full w-full transition duration-700 group-hover:scale-110" />
              <span className="absolute inset-0 grid place-items-center bg-cocoa/0 text-sm font-bold text-ivory opacity-0 transition group-hover:bg-cocoa/40 group-hover:opacity-100">
                View on Instagram
              </span>
            </a>
          ))}
        </div>
      </section>

      {/* NEWSLETTER */}
      <section className="container-x">
        <div className="grain relative overflow-hidden rounded-[2.2rem] bg-sand/70 px-6 py-14 text-center sm:px-12 sm:py-16">
          <p className="font-telugu text-lg text-gold">మీ ఇంటికి మా ఉత్తరం</p>
          <h2 className="mx-auto mt-3 max-w-2xl text-[2rem] leading-tight sm:text-[2.6rem]">Letters from our kitchen</h2>
          <p className="mx-auto mt-3 max-w-xl text-brown-soft">
            Festival menus, new recipes and first access to limited gift boxes, a few times a month. Unsubscribe anytime.
          </p>
          <div className="mx-auto mt-8 max-w-md">
            <Newsletter />
          </div>
        </div>
      </section>
    </>
  );
}
