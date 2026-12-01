import Link from "next/link";
import { listProducts } from "@/lib/catalog";
import { inr } from "@/lib/brand";
import { ProductArt } from "@/components/ProductArt";
import { NewButton, PageTitle, td, th } from "../ui";

export const metadata = { title: "Products" };

export default async function ProductsAdmin({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const { q } = await searchParams;
  const products = await listProducts({ includeInactive: true, q });
  return (
    <>
      <PageTitle title="Products" sub={`${products.length} products`} action={<NewButton href="/admin/products/new">+ Add product</NewButton>} />
      <form className="mb-4 max-w-sm">
        <input name="q" defaultValue={q} placeholder="Search products" className="input h-10 min-h-10 rounded-full" aria-label="Search products" />
      </form>
      <div className="overflow-x-auto rounded-2xl border border-line bg-white">
        <table className="w-full min-w-[760px] text-sm">
          <thead className="bg-sand/40">
            <tr><th className={th}>Product</th><th className={th}>Category</th><th className={th}>Variants & stock</th><th className={th}>Price</th><th className={th}>Status</th></tr>
          </thead>
          <tbody className="divide-y divide-line">
            {products.map((p) => (
              <tr key={p.id} className="hover:bg-cream/50">
                <td className={td}>
                  <Link href={`/admin/products/${p.id}`} className="flex items-center gap-3 font-semibold hover:text-saffron-deep">
                    <span className="h-11 w-11 shrink-0 overflow-hidden rounded-lg bg-sand">
                      {p.image ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={p.image} alt="" className="h-full w-full object-cover" />
                      ) : (
                        <ProductArt art={p.art} className="h-full w-full" />
                      )}
                    </span>
                    {p.name}
                  </Link>
                </td>
                <td className={`${td} text-muted`}>{p.categoryName}</td>
                <td className={td}>
                  <div className="flex flex-wrap gap-1">
                    {p.variants.map((v) => (
                      <span key={v.id} className={`rounded-full px-2 py-0.5 text-xs font-semibold ${v.stock === 0 ? "bg-chilli/10 text-chilli" : v.stock <= 10 ? "bg-turmeric/25" : "bg-sand/70"}`}>
                        {v.label}: {v.stock}
                      </span>
                    ))}
                  </div>
                </td>
                <td className={`${td} tabular-nums`}>{p.variants.length ? `${inr(p.minPrice)}${p.variants.length > 1 ? "+" : ""}` : "—"}</td>
                <td className={td}>{p.bestseller && <span className="mr-1 rounded-full bg-cocoa px-2 py-0.5 text-[0.65rem] font-bold text-ivory">BEST</span>}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
