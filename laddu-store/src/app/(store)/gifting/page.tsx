import type { Metadata } from "next";
import { Building2, Gift, Heart, Home, PartyPopper } from "lucide-react";
import { listProducts } from "@/lib/catalog";
import { PageHero } from "@/components/PageHero";
import { ProductCard } from "@/components/ProductCard";
import { GiftQuoteForm } from "./GiftQuoteForm";

export const metadata: Metadata = {
  title: "Festive gift boxes & bulk orders",
  description: "Laddu and sweet gift boxes for Sankranti, Diwali, weddings, housewarmings and corporate gifting, made fresh in the quantity you need.",
  alternates: { canonical: "/gifting" },
};

export default async function GiftingPage() {
  const gifts = await listProducts({ giftable: true, limit: 8 });
  return (
    <>
      <PageHero
        telugu="పండుగ కానుకలు"
        eyebrow="Gifting & bulk orders"
        title={<>Gifts that taste of <em className="italic text-saffron-deep">celebration</em></>}
        intro="Laddus, sweets and snacks packed as gift boxes for family, guests and teams. Tell us what you need and we'll reply with box ideas and a price."
      />
      <section className="container-x grid gap-4 py-16 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { Icon: PartyPopper, t: "Festivals", d: "Sankranti, Diwali, Dasara and Ugadi boxes for every family visit." },
          { Icon: Heart, t: "Weddings", d: "Return gifts and sweet boxes for your guests, in the number you need." },
          { Icon: Home, t: "Housewarmings", d: "Sweets to share with everyone who comes to bless the new home." },
          { Icon: Building2, t: "Corporate", d: "Festive boxes for teams and clients, with your message inside." },
        ].map(({ Icon, t, d }) => (
          <div key={t} className="rounded-[1.6rem] border border-line bg-white p-7">
            <Icon className="h-7 w-7 text-saffron-deep" />
            <h2 className="mt-5 text-2xl">{t}</h2>
            <p className="mt-2 text-brown-soft">{d}</p>
          </div>
        ))}
      </section>
      <section className="bg-cream py-16 sm:py-20">
        <div className="container-x grid gap-12 lg:grid-cols-[1fr_1.1fr] lg:items-start">
          <div>
            <p className="eyebrow">How it works</p>
            <h2 className="mt-3 text-[2.4rem] leading-tight">Plan your gift order</h2>
            <ol className="mt-8 space-y-6">
              {[
                ["Tell us what you need", "The occasion, how many boxes and a rough budget. The form writes it out for you."],
                ["We suggest a box and a price", "We reply on WhatsApp with what can go in the box and a price for your quantity."],
                ["Made fresh and delivered", "Your boxes are made in small batches and packed for the occasion."],
              ].map(([t, d], i) => (
                <li key={t} className="flex gap-4">
                  <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-cocoa font-display text-lg text-turmeric">{i + 1}</span>
                  <div>
                    <p className="font-display text-xl">{t}</p>
                    <p className="mt-1 text-brown-soft">{d}</p>
                  </div>
                </li>
              ))}
            </ol>
            <p className="mt-8 flex items-start gap-3 rounded-2xl bg-white p-4 text-sm text-brown-soft">
              <Gift className="mt-0.5 h-5 w-5 shrink-0 text-saffron-deep" /> Festivals are our busiest weeks and every box is made fresh, so the earlier you message us, the easier it is to plan.
            </p>
          </div>
          <GiftQuoteForm />
        </div>
      </section>
      {gifts.length > 0 && (
        <section className="container-x py-16">
          <h2 className="text-[2.2rem]">Favourites for gifting</h2>
          <div className="mt-8 grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 lg:grid-cols-4">
            {gifts.map((p) => <ProductCard key={p.id} p={p} />)}
          </div>
        </section>
      )}
    </>
  );
}
