import type { Metadata } from "next";
import Image from "next/image";
import { PHOTOS } from "@/lib/photos";
import { PageHero } from "@/components/PageHero";

export const metadata: Metadata = { title: "Photo credits", alternates: { canonical: "/photo-credits" } };

export default function PhotoCredits() {
  const list = Object.values(PHOTOS).filter((p, i, a) => a.findIndex((x) => x.src === p.src) === i);
  return (
    <>
      <PageHero eyebrow="With thanks" title="Photo credits" intro="Some photographs on this site are shared by photographers under Creative Commons licences on Wikimedia Commons. They have been resized and cropped for this site." />
      <ul className="container-x grid max-w-5xl gap-5 py-14 sm:grid-cols-2 lg:grid-cols-3">
        {list.map((p) => (
          <li key={p.src} className="overflow-hidden rounded-2xl border border-line bg-white">
            <div className="relative aspect-[4/3]">
              <Image src={p.src} alt={p.alt} fill sizes="(min-width: 1024px) 33vw, 50vw" className="object-cover" />
            </div>
            <p className="p-4 text-sm leading-relaxed text-brown-soft">
              <a href={p.credit.source} target="_blank" rel="noopener noreferrer" className="font-semibold text-cocoa underline underline-offset-4">{p.credit.title}</a>
              <br />by {p.credit.author}, licensed under{" "}
              <a href={p.credit.licenseUrl} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4">{p.credit.license}</a>
            </p>
          </li>
        ))}
      </ul>
    </>
  );
}
