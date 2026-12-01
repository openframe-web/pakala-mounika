import Link from "next/link";
import { notFound } from "next/navigation";
import { asc, eq } from "drizzle-orm";
import { getDb, schema } from "@/lib/db";
import { deleteImage, deleteProduct, makeImagePrimary, saveProduct } from "@/lib/admin-actions";
import { ProductArt } from "@/components/ProductArt";
import { ART_KEYS } from "@/lib/art-svg";
import { PageTitle, Panel, Saved } from "../../ui";
import { VariantsEditor } from "./VariantsEditor";
import { ConfirmButton } from "./ConfirmButton";

export const metadata = { title: "Edit product" };



export default async function EditProduct({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ saved?: string }> }) {
  const { id } = await params;
  const isNew = id === "new";
  const db = await getDb();
  const categories = await db.select().from(schema.categories).orderBy(asc(schema.categories.sort));
  const [p] = isNew ? [null] : await db.select().from(schema.products).where(eq(schema.products.id, Number(id)));
  if (!isNew && !p) notFound();
  const [variants, images] = p
    ? await Promise.all([
        db.select().from(schema.variants).where(eq(schema.variants.productId, p.id)).orderBy(asc(schema.variants.sort)),
        db.select().from(schema.productImages).where(eq(schema.productImages.productId, p.id)).orderBy(asc(schema.productImages.sort)),
      ])
    : [[], []];
  const field = "input";
  return (
    <>
      <Link href="/admin/products" className="text-sm font-semibold text-muted hover:text-cocoa">← Products</Link>
      <PageTitle title={isNew ? "Add product" : p!.name} sub={p && <Link href={`/products/${p.slug}`} target="_blank" className="text-saffron-deep">View in store ↗</Link>} />
      <Saved show={Boolean((await searchParams).saved)} />
      <form action={saveProduct} className="grid gap-6 xl:grid-cols-[1.5fr_1fr]">
        {p && <input type="hidden" name="id" value={p.id} />}
        <div className="space-y-6">
          <Panel title="Details">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2"><label className="label" htmlFor="name">Name</label><input id="name" name="name" required defaultValue={p?.name} className={field} /></div>
              <div><label className="label" htmlFor="slug">URL slug</label><input id="slug" name="slug" defaultValue={p?.slug} placeholder="auto from name" className={field} /></div>
              <div><label className="label" htmlFor="cat">Category</label>
                <select id="cat" name="categoryId" defaultValue={p?.categoryId ?? categories[0]?.id} className={field}>
                  {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
              </div>
              <div className="sm:col-span-2"><label className="label" htmlFor="tagline">Short tagline</label><input id="tagline" name="tagline" defaultValue={p?.tagline ?? ""} className={field} /></div>
              <div className="sm:col-span-2"><label className="label" htmlFor="desc">Description</label><textarea id="desc" name="description" rows={4} defaultValue={p?.description ?? ""} className={field} /></div>
            </div>
          </Panel>
          <Panel title="Pack sizes, pricing & inventory">
            <VariantsEditor initial={variants.map((v) => ({ id: v.id, label: v.label, price: v.price, compareAt: v.compareAt, stock: v.stock, sku: v.sku }))} />
          </Panel>
          <Panel title="Ingredients, allergens & nutrition">
            <p className="mb-4 text-xs text-muted">Leave blank to show customers an &quot;ask us on WhatsApp&quot; note. Only enter verified information.</p>
            <div className="grid gap-4">
              <div><label className="label" htmlFor="ing">Ingredients</label><textarea id="ing" name="ingredients" rows={3} defaultValue={p?.ingredients ?? ""} className={field} /></div>
              <div><label className="label" htmlFor="all">Allergens</label><textarea id="all" name="allergens" rows={2} defaultValue={p?.allergens ?? ""} className={field} /></div>
              <div><label className="label" htmlFor="nut">Nutritional information (per 100 g)</label><textarea id="nut" name="nutrition" rows={3} defaultValue={p?.nutrition ?? ""} className={field} /></div>
              <div className="grid gap-4 sm:grid-cols-[1fr_10rem]">
                <div><label className="label" htmlFor="sto">Storage</label><input id="sto" name="storage" defaultValue={p?.storage ?? ""} className={field} /></div>
                <div><label className="label" htmlFor="shelf">Shelf life (days)</label><input id="shelf" name="shelfLifeDays" type="number" min={0} defaultValue={p?.shelfLifeDays ?? ""} className={field} /></div>
              </div>
            </div>
          </Panel>
          <Panel title="SEO">
            <div className="grid gap-4">
              <div><label className="label" htmlFor="seot">Page title</label><input id="seot" name="seoTitle" defaultValue={p?.seoTitle ?? ""} placeholder="Defaults to product name" className={field} /></div>
              <div><label className="label" htmlFor="seod">Meta description</label><textarea id="seod" name="seoDescription" rows={2} maxLength={300} defaultValue={p?.seoDescription ?? ""} className={field} /></div>
            </div>
          </Panel>
        </div>
        <div className="space-y-6">
          <Panel title="Visibility">
            <div className="grid gap-3 text-sm">
              {[
                ["active", "Published (visible in store)", p?.active ?? true],
                ["bestseller", "Bestseller badge", p?.bestseller],
                ["featured", "Featured", p?.featured],
                ["giftable", "Show in gifting", p?.giftable],
                ["veg", "Vegetarian", p?.veg ?? true],
                ["garlicOption", "Offer with / without garlic", p?.garlicOption],
              ].map(([k, l, v]) => (
                <label key={k as string} className="flex items-center gap-2.5"><input type="checkbox" name={k as string} defaultChecked={Boolean(v)} className="h-4 w-4 accent-[#2e1a10]" /> {l as string}</label>
              ))}
              <div className="flex items-center gap-2.5">
                <input type="checkbox" id="jarOption" name="jarOption" defaultChecked={p?.jarExtra != null} className="h-4 w-4 accent-[#2e1a10]" />
                <label htmlFor="jarOption">Offer glass jar for +₹</label>
                <input name="jarExtra" type="number" min={0} defaultValue={p?.jarExtra ?? 20} className="input h-9 min-h-9 w-20 px-2" aria-label="Jar extra price" />
              </div>
            </div>
          </Panel>
          <Panel title="Images">
            {images.length > 0 ? (
              <ul className="grid grid-cols-3 gap-3">
                {images.map((img, i) => (
                  <li key={img.id} className="relative">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={img.url} alt="" className="aspect-square w-full rounded-xl object-cover" />
                    {i === 0 && <span className="absolute left-1.5 top-1.5 rounded bg-cocoa px-1.5 text-[0.6rem] font-bold text-ivory">MAIN</span>}
                    <div className="mt-1 flex justify-between text-xs">
                      {i > 0 ? (
                        <button formAction={makeImagePrimary} name="imageId" value={img.id} className="font-semibold text-saffron-deep">Make main</button>
                      ) : <span />}
                      <button formAction={deleteImage} name="imageId" value={img.id} formNoValidate className="font-semibold text-chilli">Delete</button>
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              <div className="flex items-center gap-3">
                <span className="h-20 w-20 overflow-hidden rounded-xl"><ProductArt art={p?.art ?? "laddu:boondi"} className="h-full w-full" /></span>
                <p className="text-xs text-muted">No photos yet: the store shows this illustration. Upload real product photography for best results.</p>
              </div>
            )}
            {p && <input type="hidden" name="productId" value={p.id} />}
            <label className="label mt-4" htmlFor="images">Upload photos (JPG, PNG, WebP · max 5 MB each)</label>
            <input id="images" name="images" type="file" accept="image/jpeg,image/png,image/webp,image/avif" multiple className="block w-full text-sm file:mr-3 file:rounded-full file:border-0 file:bg-cocoa file:px-4 file:py-2 file:text-sm file:font-semibold file:text-ivory" />
            <label className="label mt-4" htmlFor="art">Fallback illustration</label>
            <select id="art" name="art" defaultValue={p?.art ?? "laddu:boondi"} className="input">
              {[...new Set([p?.art, ...ART_KEYS].filter(Boolean))].map((a) => <option key={a!} value={a!}>{a}</option>)}
            </select>
          </Panel>
          <button className="btn btn-saffron h-14 w-full text-base">{isNew ? "Create product" : "Save changes"}</button>
          {p && (
            <ConfirmButton formAction={deleteProduct} message={`Delete ${p.name}? This can't be undone.`} className="w-full py-2 text-sm font-semibold text-chilli">
              Delete product
            </ConfirmButton>
          )}
        </div>
      </form>
    </>
  );
}
