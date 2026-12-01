"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useTransition } from "react";
import { Search, SlidersHorizontal, X } from "lucide-react";

export function ShopFilters({ count }: { count: number }) {
  const router = useRouter();
  const pathname = usePathname();
  const sp = useSearchParams();
  const [pending, start] = useTransition();

  function set(key: string, value: string | null) {
    const next = new URLSearchParams(sp.toString());
    if (value) next.set(key, value);
    else next.delete(key);
    start(() => router.replace(`${pathname}${next.toString() ? `?${next}` : ""}`, { scroll: false }));
  }

  const active = ["veg", "max", "stock", "q"].filter((k) => sp.get(k)).length;

  return (
    <div className={`flex flex-col gap-4 transition-opacity lg:flex-row lg:items-center lg:justify-between ${pending ? "opacity-60" : ""}`}>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          const q = String(new FormData(e.currentTarget).get("q") ?? "");
          set("q", q.trim() || null);
        }}
        className="relative w-full lg:max-w-sm"
        role="search"
      >
        <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
        <input key={sp.get("q") ?? ""} name="q" defaultValue={sp.get("q") ?? ""} placeholder="Search this collection" aria-label="Search products" className="input rounded-full pl-11" />
      </form>
      <div className="flex flex-wrap items-center gap-2">
        <span className="mr-1 hidden items-center gap-1.5 text-sm font-semibold text-muted sm:flex">
          <SlidersHorizontal className="h-4 w-4" /> Filter
        </span>
        <Toggle on={sp.get("veg") === "1"} onClick={() => set("veg", sp.get("veg") === "1" ? null : "1")}>
          <span className="mr-1.5 inline-block h-2.5 w-2.5 rounded-full bg-leaf" /> Veg only
        </Toggle>
        <Toggle on={sp.get("stock") === "1"} onClick={() => set("stock", sp.get("stock") === "1" ? null : "1")}>
          In stock
        </Toggle>
        <select
          aria-label="Maximum price"
          value={sp.get("max") ?? ""}
          onChange={(e) => set("max", e.target.value || null)}
          className="h-10 rounded-full border border-line bg-white px-4 text-sm font-semibold"
        >
          <option value="">Any price</option>
          <option value="150">Under ₹150</option>
          <option value="200">Under ₹200</option>
          <option value="300">Under ₹300</option>
          <option value="500">Under ₹500</option>
        </select>
        <select
          aria-label="Sort products"
          value={sp.get("sort") ?? "featured"}
          onChange={(e) => set("sort", e.target.value === "featured" ? null : e.target.value)}
          className="h-10 rounded-full border border-line bg-white px-4 text-sm font-semibold"
        >
          <option value="featured">Sort: Featured</option>
          <option value="price-asc">Price: low to high</option>
          <option value="price-desc">Price: high to low</option>
          <option value="name">Name A–Z</option>
          <option value="newest">Newest</option>
        </select>
        {active > 0 && (
          <button onClick={() => start(() => router.replace(pathname, { scroll: false }))} className="flex h-10 items-center gap-1 rounded-full px-3 text-sm font-semibold text-saffron-deep hover:bg-sand">
            <X className="h-4 w-4" /> Clear
          </button>
        )}
        <span className="ml-auto text-sm text-muted lg:ml-3" aria-live="polite">
          {count} {count === 1 ? "product" : "products"}
        </span>
      </div>
    </div>
  );
}

function Toggle({ on, onClick, children }: { on: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      aria-pressed={on}
      onClick={onClick}
      className={`flex h-10 items-center rounded-full border px-4 text-sm font-semibold transition ${on ? "border-cocoa bg-cocoa text-ivory" : "border-line bg-white hover:border-brown-soft"}`}
    >
      {children}
    </button>
  );
}
