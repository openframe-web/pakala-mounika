import Link from "next/link";
import { Mail, MapPin, Phone, ShieldCheck } from "lucide-react";
import { brand, whatsappLink } from "@/lib/brand";
import { Logo } from "./ui/Logo";
import { Newsletter } from "./Newsletter";
import { WhatsAppIcon } from "./WhatsAppFab";

function Instagram(props: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" {...props} aria-hidden>
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.5" cy="6.5" r="1" fill="currentColor" />
    </svg>
  );
}
function Facebook(props: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" {...props} aria-hidden>
      <path d="M14 8h3V4h-3c-2.8 0-4 1.7-4 4.3V10H7v4h3v8h4v-8h3l1-4h-4V8.6c0-.4.3-.6.6-.6Z" />
    </svg>
  );
}
function Youtube(props: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" {...props} aria-hidden>
      <path d="M22 8.2a3 3 0 0 0-2.1-2.1C18 5.6 12 5.6 12 5.6s-6 0-7.9.5A3 3 0 0 0 2 8.2 31 31 0 0 0 1.6 12 31 31 0 0 0 2 15.8a3 3 0 0 0 2.1 2.1c1.9.5 7.9.5 7.9.5s6 0 7.9-.5a3 3 0 0 0 2.1-2.1c.4-1.2.4-3.8.4-3.8s0-2.6-.4-3.8ZM10 15V9l5.2 3L10 15Z" />
    </svg>
  );
}

export function Footer({ categories }: { categories: { slug: string; name: string }[] }) {
  return (
    <footer className="relative mt-24 overflow-hidden bg-cocoa text-ivory/85">
      <div className="kolam-divider opacity-40" />
      <div className="container-x grid gap-12 py-16 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <Logo light />
          <p className="mt-5 max-w-sm text-[0.95rem] leading-relaxed text-ivory/70">{brand.tagline} Packed with care and delivered across India.</p>
          <p className="mt-4 font-telugu text-lg text-gold-soft">{brand.teluguTagline}</p>
          <div className="mt-6 flex gap-2">
            {[
              { href: brand.social.instagram, label: "Instagram", Icon: Instagram },
              { href: brand.social.facebook, label: "Facebook", Icon: Facebook },
              { href: brand.social.youtube, label: "YouTube", Icon: Youtube },
              { href: whatsappLink(), label: "WhatsApp", Icon: WhatsAppIcon },
            ].map(({ href, label, Icon }) => (
              <a key={label} href={href} target="_blank" rel="noopener noreferrer" aria-label={label} className="grid h-11 w-11 place-items-center rounded-full border border-ivory/15 transition hover:border-gold-soft hover:text-gold-soft">
                <Icon className="h-[18px] w-[18px]" />
              </a>
            ))}
          </div>
        </div>
        <nav className="grid grid-cols-2 gap-8 sm:grid-cols-3 lg:col-span-5" aria-label="Footer">
          <div>
            <p className="eyebrow !text-gold-soft">Shop</p>
            <ul className="mt-4 space-y-2.5 text-[0.92rem]">
              {categories.map((c) => (
                <li key={c.slug}>
                  <Link href={`/shop/${c.slug}`} className="hover:text-white">{c.name}</Link>
                </li>
              ))}
              <li><Link href="/gifting" className="hover:text-white">Gift boxes</Link></li>
            </ul>
          </div>
          <div>
            <p className="eyebrow !text-gold-soft">Help</p>
            <ul className="mt-4 space-y-2.5 text-[0.92rem]">
              <li><Link href="/track" className="hover:text-white">Track your order</Link></li>
              <li><Link href="/faq" className="hover:text-white">FAQs</Link></li>
              <li><Link href="/contact" className="hover:text-white">Contact us</Link></li>
              <li><Link href="/account" className="hover:text-white">My account</Link></li>
              <li><Link href="/wishlist" className="hover:text-white">Wishlist</Link></li>
            </ul>
          </div>
          <div>
            <p className="eyebrow !text-gold-soft">Policies</p>
            <ul className="mt-4 space-y-2.5 text-[0.92rem]">
              <li><Link href="/policies/shipping" className="hover:text-white">Shipping</Link></li>
              <li><Link href="/policies/refunds" className="hover:text-white">Refunds & cancellations</Link></li>
              <li><Link href="/policies/privacy" className="hover:text-white">Privacy</Link></li>
              <li><Link href="/policies/terms" className="hover:text-white">Terms</Link></li>
              <li><Link href="/our-story" className="hover:text-white">Our story</Link></li>
              <li><Link href="/photo-credits" className="hover:text-white">Photo credits</Link></li>
            </ul>
          </div>
        </nav>
        <div className="lg:col-span-3">
          <p className="eyebrow !text-gold-soft">Letters from the kitchen</p>
          <p className="mt-4 text-[0.92rem] text-ivory/70">Festival menus, new batches and first access to gift boxes. No spam, ever.</p>
          <div className="mt-4">
            <Newsletter dark />
          </div>
          <ul className="mt-7 space-y-3 text-[0.9rem]">
            <li className="flex gap-3"><Phone className="mt-0.5 h-4 w-4 shrink-0 text-gold-soft" /><a href={whatsappLink()} className="hover:text-white">{brand.phoneDisplay} (WhatsApp)</a></li>
            <li className="flex gap-3"><Mail className="mt-0.5 h-4 w-4 shrink-0 text-gold-soft" /><a href={`mailto:${brand.email}`} className="hover:text-white">{brand.email}</a></li>
            <li className="flex gap-3"><MapPin className="mt-0.5 h-4 w-4 shrink-0 text-gold-soft" />{brand.address}</li>
          </ul>
        </div>
      </div>
      <div className="border-t border-ivory/10">
        <div className="container-x flex flex-col gap-3 py-6 text-xs text-ivory/55 sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} {brand.name}. MRP inclusive of all taxes.{brand.fssai && ` FSSAI Lic. No. ${brand.fssai}.`}</p>
          <p className="flex items-center gap-2">
            <ShieldCheck className="h-4 w-4" /> Secure payments: UPI · Cards · Net banking · Wallets
          </p>
        </div>
      </div>
    </footer>
  );
}
