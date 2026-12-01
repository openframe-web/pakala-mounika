import type { Metadata } from "next";
import { Clock, Mail, MapPin, Phone } from "lucide-react";
import { brand, whatsappLink } from "@/lib/brand";
import { PageHero } from "@/components/PageHero";
import { WhatsAppIcon } from "@/components/WhatsAppFab";
import { ContactForm } from "./ContactForm";

export const metadata: Metadata = { title: "Contact us", description: `Get in touch with ${brand.name} on WhatsApp, phone or email.`, alternates: { canonical: "/contact" } };

export default function ContactPage() {
  return (
    <>
      <PageHero eyebrow="Contact" title="We'd love to hear from you" intro="Orders, gifting, feedback or just a hello. WhatsApp is the quickest way to reach us." />
      <div className="container-x grid max-w-5xl gap-8 py-16 lg:grid-cols-[1fr_1.2fr]">
        <div className="space-y-4">
          <a href={whatsappLink("Hi!")} target="_blank" rel="noopener noreferrer" className="flex items-center gap-4 rounded-[1.4rem] bg-[#25d366] p-6 text-white transition hover:brightness-95">
            <WhatsAppIcon className="h-9 w-9" />
            <span>
              <b className="block text-lg">Chat on WhatsApp</b>
              <span className="text-sm text-white/85">Usually replies the same day</span>
            </span>
          </a>
          <ul className="card space-y-5 p-6 text-[0.98rem]">
            <li className="flex gap-4"><Phone className="mt-0.5 h-5 w-5 text-saffron-deep" /><span><b className="block">Phone</b>{brand.phoneDisplay}</span></li>
            <li className="flex gap-4"><Mail className="mt-0.5 h-5 w-5 text-saffron-deep" /><span><b className="block">Email</b><a href={`mailto:${brand.email}`} className="underline">{brand.email}</a></span></li>
            <li className="flex gap-4"><Clock className="mt-0.5 h-5 w-5 text-saffron-deep" /><span><b className="block">Hours</b>{brand.hours}</span></li>
            <li className="flex gap-4"><MapPin className="mt-0.5 h-5 w-5 text-saffron-deep" /><span><b className="block">Kitchen</b>{brand.address}<span className="block text-sm text-muted">We&apos;re a home kitchen, so please message before visiting.</span></span></li>
          </ul>
        </div>
        <ContactForm />
      </div>
    </>
  );
}
