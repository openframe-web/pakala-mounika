import type { Metadata } from "next";
import Link from "next/link";
import { brand } from "@/lib/brand";
import { PageHero } from "@/components/PageHero";
import { Picture } from "@/components/Picture";

export const metadata: Metadata = {
  title: "Our story",
  description: `The story behind ${brand.name}: Telugu home recipes, cooked in small batches and sent to families across India.`,
  alternates: { canonical: "/our-story" },
};

export default function StoryPage() {
  return (
    <>
      <PageHero telugu="మా కథ" eyebrow="Our story" title={<>Sweetness, <em className="italic text-saffron-deep">the way home makes it</em></>} />
      <article className="container-x max-w-3xl py-16 text-[1.12rem] leading-[1.85] text-brown-soft sm:py-20">
        <p className="font-display text-[1.6rem] leading-snug text-cocoa first-letter:float-left first-letter:mr-3 first-letter:font-display first-letter:text-[4.2rem] first-letter:leading-[0.85] first-letter:text-saffron-deep">
          Ask anyone who grew up in a Telugu home about festival mornings, and the memories arrive in the same order: the smell of ghee warming in a heavy kadai,
          boondi crackling in the oil, and the whole family gathered to roll laddus while they were still warm.
        </p>
        <p className="mt-6">
          Those laddus were never measured or rushed. They were shaped by hand, tasted, argued over, and packed into steel dabbas for neighbours, relatives and
          anyone travelling far from home. A box of sweets was how a family said <em>we&apos;re thinking of you</em>.
        </p>
        <p className="mt-6">
          <span className="font-telugu text-cocoa">మధురం</span> ({brand.name}) means sweetness. We chose the name because that is what we want every box to
          carry: not just sugar, but the warmth of the kitchen it came from.
        </p>
      </article>

      <section className="container-x grid gap-6 pb-16 sm:grid-cols-3">
        {[["making", "laddu:boondi"], ["avakaya", "jar:avakaya"], ["assorted", "laddu:nuvvula"]].map(([k, a]) => (
          <div key={k} className="relative aspect-[4/5] overflow-hidden rounded-[1.8rem] shadow-soft">
            <Picture k={k} art={a} sizes="(min-width: 640px) 33vw, 92vw" />
          </div>
        ))}
      </section>

      <section className="bg-cocoa py-20 text-ivory">
        <div className="container-x grid max-w-5xl gap-12 md:grid-cols-2">
          <div>
            <p className="eyebrow !text-turmeric">Why we cook to order</p>
            <h2 className="mt-4 text-[2.2rem] leading-tight">Fresh is a promise, not a label</h2>
          </div>
          <div className="space-y-5 text-[1.05rem] leading-relaxed text-ivory/75">
            <p>
              Sweets that sit in a warehouse lose what makes them special. So we don&apos;t keep stock: your laddus are roasted, rolled and packed after your order
              arrives, and every pack carries the date it was made.
            </p>
            <p>
              Small batches let us cook by eye and by taste, the way it has always been done at home, without artificial preservatives. Fresh food takes a day or two
              longer to reach you, and we think that wait is worth it.
            </p>
          </div>
        </div>
      </section>

      <section className="container-x max-w-3xl py-20 text-center">
        <p className="font-telugu text-2xl text-gold">{brand.teluguTagline}</p>
        <h2 className="mt-4 text-[2.2rem] leading-tight">Sweet memories, delivered</h2>
        <p className="mt-5 text-lg leading-relaxed text-brown-soft">
          Whether it&apos;s a box for your own table, a festival gift for your parents or a taste of home for someone in another city, we pack every order the way we
          would for our own family.
        </p>
        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <Link href="/shop" className="btn btn-saffron">Shop the kitchen</Link>
          <Link href="/gifting" className="btn btn-outline">Send a gift</Link>
        </div>
      </section>
    </>
  );
}
