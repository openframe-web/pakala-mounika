"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Heart, Menu, Search, ShoppingBag, User, X, ArrowRight } from "lucide-react";
import { Logo } from "./ui/Logo";
import { useStore } from "./store/StoreProvider";
import { ProductArt } from "./ProductArt";
import { inr } from "@/lib/brand";

type Cat = { slug: string; name: string; teluguName: string | null; count: number };
type Hit = { slug: string; name: string; art: string | null; image: string | null; minPrice: number; categoryName: string | null };

const NAV = [
  { href: "/", label: "Home" },
  { href: "/shop", label: "Shop" },
  { href: "/gifting", label: "Gifting" },
  { href: "/our-story", label: "Our Story" },
  { href: "/contact", label: "Contact" },
];

export function Header({ categories }: { categories: Cat[] }) {
  const { count, openDrawer, ready, wishlist } = useStore();
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [menu, setMenu] = useState(false);
  const [search, setSearch] = useState(false);
  const [shopOpen, setShopOpen] = useState(false);

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 8);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  const [prevPath, setPrevPath] = useState(pathname);
  if (prevPath !== pathname) {
    setPrevPath(pathname);
    setMenu(false);
    setSearch(false);
    setShopOpen(false);
  }
  useEffect(() => {
    document.body.style.overflow = menu || search ? "hidden" : "";
  }, [menu, search]);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.key === "k" && (e.metaKey || e.ctrlKey)) || (e.key === "/" && !(e.target instanceof HTMLInputElement) && !(e.target instanceof HTMLTextAreaElement))) {
        e.preventDefault();
        setSearch(true);
      }
      if (e.key === "Escape") {
        setSearch(false);
        setMenu(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const isActive = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));

  return (
    <>
      <header
        className={`sticky top-0 z-50 border-b transition-[background-color,box-shadow,border-color] duration-300 ${
          scrolled ? "border-line/70 bg-ivory/90 shadow-[0_8px_30px_-20px_rgb(46_26_16/0.4)] backdrop-blur-xl" : "border-transparent bg-ivory"
        }`}
      >
        <div className="container-x flex h-[4.25rem] items-center gap-3 lg:h-20">
          <button className="-ml-2 grid h-11 w-11 place-items-center rounded-full lg:hidden" onClick={() => setMenu(true)} aria-label="Open menu">
            <Menu className="h-6 w-6" />
          </button>
          <Link href="/" className="mr-auto lg:mr-0">
            <Logo />
          </Link>

          <nav aria-label="Main" className="mx-auto hidden items-center gap-1 lg:flex">
            {NAV.map((n) =>
              n.href === "/shop" ? (
                <div key={n.href} className="relative" onMouseEnter={() => setShopOpen(true)} onMouseLeave={() => setShopOpen(false)}>
                  <Link
                    href="/shop"
                    aria-expanded={shopOpen}
                    onFocus={() => setShopOpen(true)}
                    className={`relative inline-flex min-h-11 items-center rounded-full px-4 text-[0.92rem] font-semibold transition hover:text-saffron-deep ${isActive(n.href) ? "text-saffron-deep" : "text-cocoa"}`}
                  >
                    Shop
                  </Link>
                  {shopOpen && (
                    <div className="absolute left-1/2 top-full w-[34rem] -translate-x-1/2 pt-3">
                      <div className="grid animate-fade-up grid-cols-2 gap-1 rounded-3xl border border-line bg-ivory p-3 shadow-lift [animation-duration:.25s]">
                        {categories.map((c) => (
                          <Link key={c.slug} href={`/shop/${c.slug}`} className="group rounded-2xl p-3.5 transition hover:bg-sand/60">
                            <span className="block font-display text-lg text-cocoa group-hover:text-saffron-deep">{c.name}</span>
                            <span className="text-xs text-muted">
                              <span className="font-telugu">{c.teluguName}</span> · {c.count} items
                            </span>
                          </Link>
                        ))}
                        <Link href="/shop" className="flex items-center justify-between rounded-2xl bg-cocoa p-3.5 text-ivory transition hover:bg-brown">
                          <span className="font-display text-lg">Shop everything</span>
                          <ArrowRight className="h-4 w-4" />
                        </Link>
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <Link
                  key={n.href}
                  href={n.href}
                  className={`inline-flex min-h-11 items-center rounded-full px-4 text-[0.92rem] font-semibold transition hover:text-saffron-deep ${isActive(n.href) ? "text-saffron-deep" : "text-cocoa"}`}
                >
                  {n.label}
                </Link>
              ),
            )}
          </nav>

          <div className="flex items-center gap-0.5 lg:ml-0">
            <button onClick={() => setSearch(true)} className="grid h-11 w-11 place-items-center rounded-full transition hover:bg-sand/70" aria-label="Search products">
              <Search className="h-[21px] w-[21px]" />
            </button>
            <Link href="/account" className="hidden h-11 w-11 place-items-center rounded-full transition hover:bg-sand/70 sm:grid" aria-label="Your account">
              <User className="h-[21px] w-[21px]" />
            </Link>
            <Link href="/wishlist" className="relative hidden h-11 w-11 place-items-center rounded-full transition hover:bg-sand/70 sm:grid" aria-label={`Wishlist, ${wishlist.length} items`}>
              <Heart className="h-[21px] w-[21px]" />
              {ready && wishlist.length > 0 && <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-chilli" />}
            </Link>
            <button onClick={openDrawer} className="relative grid h-11 w-11 place-items-center rounded-full transition hover:bg-sand/70" aria-label={`Open cart, ${count} items`}>
              <ShoppingBag className="h-[21px] w-[21px]" />
              {ready && count > 0 && (
                <span className="absolute right-0.5 top-0.5 grid h-5 min-w-5 place-items-center rounded-full bg-saffron-deep px-1 text-[0.68rem] font-bold text-white">{count}</span>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile menu */}
      {menu && (
        <div className="fixed inset-0 z-[60] lg:hidden" role="dialog" aria-modal="true" aria-label="Menu">
          <div className="absolute inset-0 bg-cocoa/40 backdrop-blur-sm" onClick={() => setMenu(false)} />
          <div className="absolute inset-y-0 left-0 flex w-[86%] max-w-sm animate-[fade-up_.3s_ease] flex-col bg-ivory shadow-lift">
            <div className="flex h-[4.25rem] items-center justify-between border-b border-line px-4">
              <Logo />
              <button onClick={() => setMenu(false)} className="grid h-11 w-11 place-items-center rounded-full" aria-label="Close menu">
                <X className="h-6 w-6" />
              </button>
            </div>
            <nav className="flex-1 overflow-y-auto px-4 py-4" aria-label="Mobile">
              {NAV.map((n) => (
                <Link key={n.href} href={n.href} className="flex items-center justify-between border-b border-line/70 py-4 font-display text-2xl text-cocoa">
                  {n.label}
                  <ArrowRight className="h-4 w-4 text-gold" />
                </Link>
              ))}
              <p className="eyebrow mt-7">Shop by category</p>
              <div className="mt-3 grid grid-cols-2 gap-2">
                {categories.map((c) => (
                  <Link key={c.slug} href={`/shop/${c.slug}`} className="rounded-2xl bg-sand/60 p-3 text-sm font-semibold text-cocoa">
                    {c.name}
                    <span className="block font-telugu text-xs font-normal text-muted">{c.teluguName}</span>
                  </Link>
                ))}
              </div>
              <div className="mt-6 grid grid-cols-2 gap-2 text-sm font-semibold">
                <Link href="/account" className="rounded-full border border-line px-4 py-3 text-center">My account</Link>
                <Link href="/wishlist" className="rounded-full border border-line px-4 py-3 text-center">Wishlist</Link>
                <Link href="/track" className="col-span-2 rounded-full border border-line px-4 py-3 text-center">Track an order</Link>
              </div>
            </nav>
          </div>
        </div>
      )}

      {search && <SearchOverlay onClose={() => setSearch(false)} />}
    </>
  );
}

function SearchOverlay({ onClose }: { onClose: () => void }) {
  const [q, setQ] = useState("");
  const [hits, setHits] = useState<Hit[]>([]);
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const input = useRef<HTMLInputElement>(null);
  useEffect(() => input.current?.focus(), []);
  useEffect(() => {
    if (q.trim().length < 2) return;
    const ctrl = new AbortController();
    const t = setTimeout(() => {
      setLoading(true);
      fetch(`/api/search?q=${encodeURIComponent(q)}`, { signal: ctrl.signal })
        .then((r) => r.json())
        .then((d) => setHits(d.results ?? []))
        .catch(() => {})
        .finally(() => setLoading(false));
    }, 160);
    return () => {
      clearTimeout(t);
      ctrl.abort();
    };
  }, [q]);

  const suggestions = ["Boondi laddu", "Nuvvula laddu", "Avakaya", "Gongura", "Murukulu", "Podi"];

  return (
    <div className="fixed inset-0 z-[60]" role="dialog" aria-modal="true" aria-label="Search">
      <div className="absolute inset-0 bg-cocoa/45 backdrop-blur-sm" onClick={onClose} />
      <div className="relative mx-auto mt-0 w-full max-w-2xl animate-fade-up bg-ivory p-4 shadow-lift [animation-duration:.3s] sm:mt-20 sm:rounded-3xl sm:p-6">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (q.trim()) router.push(`/shop?q=${encodeURIComponent(q.trim())}`);
          }}
          className="flex items-center gap-3 border-b border-line pb-3"
        >
          <Search className="h-5 w-5 text-muted" />
          <input
            ref={input}
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search laddus, pickles, podis…"
            className="h-12 flex-1 bg-transparent font-display text-xl outline-none placeholder:text-muted/70"
            aria-label="Search products"
          />
          <button type="button" onClick={onClose} className="grid h-10 w-10 place-items-center rounded-full hover:bg-sand" aria-label="Close search">
            <X className="h-5 w-5" />
          </button>
        </form>
        <div className="max-h-[65vh] overflow-y-auto pt-4">
          {q.trim().length < 2 ? (
            <div>
              <p className="eyebrow">Popular searches</p>
              <div className="mt-3 flex flex-wrap gap-2">
                {suggestions.map((s) => (
                  <button key={s} onClick={() => setQ(s)} className="rounded-full border border-line bg-white px-4 py-2 text-sm font-semibold hover:border-brown-soft">
                    {s}
                  </button>
                ))}
              </div>
            </div>
          ) : hits.length ? (
            <ul className="divide-y divide-line/70">
              {hits.map((h) => (
                <li key={h.slug}>
                  <Link href={`/products/${h.slug}`} onClick={onClose} className="flex items-center gap-4 rounded-2xl py-3 transition hover:bg-sand/40">
                    <span className="relative h-14 w-14 shrink-0 overflow-hidden rounded-xl bg-sand">
                      {h.image ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={h.image} alt="" className="h-full w-full object-cover" />
                      ) : (
                        <ProductArt art={h.art} className="h-full w-full" />
                      )}
                    </span>
                    <span className="flex-1">
                      <span className="block font-display text-lg text-cocoa">{h.name}</span>
                      <span className="text-xs text-muted">{h.categoryName}</span>
                    </span>
                    <span className="text-sm font-bold">from {inr(h.minPrice)}</span>
                  </Link>
                </li>
              ))}
              <li className="pt-3">
                <Link href={`/shop?q=${encodeURIComponent(q)}`} onClick={onClose} className="inline-flex items-center gap-2 text-sm font-bold text-saffron-deep">
                  See all results <ArrowRight className="h-4 w-4" />
                </Link>
              </li>
            </ul>
          ) : (
            <p className="py-6 text-center text-brown-soft">{loading ? "Searching…" : `Nothing matches “${q}”. Try “laddu” or “pickle”.`}</p>
          )}
        </div>
      </div>
    </div>
  );
}
