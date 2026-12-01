import type { Metadata } from "next";
import Link from "next/link";
import { FAQS } from "@/lib/faqs";
import { whatsappLink } from "@/lib/brand";
import { PageHero } from "@/components/PageHero";
import { Accordion } from "@/components/ui/Accordion";

export const metadata: Metadata = { title: "Frequently asked questions", description: "Ordering, payment, delivery, freshness and allergen questions, answered.", alternates: { canonical: "/faq" } };

export default function FaqPage() {
  const ld = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: FAQS.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
  };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
      <PageHero eyebrow="Help centre" title="Questions, answered" intro="Everything about ordering, delivery and freshness. Can't find what you need? We're a message away." />
      <div className="container-x max-w-3xl py-16">
        <Accordion items={FAQS.map((f) => ({ title: f.q, body: f.a }))} defaultOpen={0} />
        <div className="mt-12 rounded-[1.6rem] bg-cream p-8 text-center">
          <p className="font-display text-2xl">Still have a question?</p>
          <div className="mt-5 flex flex-col justify-center gap-3 sm:flex-row">
            <a href={whatsappLink("Hi! I have a question.")} target="_blank" rel="noopener noreferrer" className="btn btn-primary">Ask on WhatsApp</a>
            <Link href="/contact" className="btn btn-outline">Contact us</Link>
          </div>
        </div>
      </div>
    </>
  );
}
