import { asc } from "drizzle-orm";
import { getDb, schema } from "@/lib/db";
import { deleteBanner, saveBanner } from "@/lib/admin-actions";
import type { Banner } from "@/lib/db/schema";
import { PageTitle, Panel } from "../ui";

export const metadata = { title: "Banners" };

function BannerForm({ b, placement }: { b?: Banner; placement: string }) {
  const promo = placement === "promo";
  return (
    <form action={saveBanner} className="grid gap-3 sm:grid-cols-6">
      {b && <input type="hidden" name="id" value={b.id} />}
      <input type="hidden" name="placement" value={placement} />
      <div className={promo ? "sm:col-span-3" : "sm:col-span-4"}><label className="label">{promo ? "Headline" : "Message"}</label><input name="title" required defaultValue={b?.title} className="input h-10 min-h-10" /></div>
      <div><label className="label">Order</label><input name="sort" type="number" defaultValue={b?.sort ?? 0} className="input h-10 min-h-10" /></div>
      <label className="flex items-end gap-2 pb-2.5 text-sm"><input type="checkbox" name="active" defaultChecked={b?.active ?? true} className="h-4 w-4 accent-[#2e1a10]" /> Active</label>
      {promo && (
        <>
          <div className="sm:col-span-6"><label className="label">Text</label><textarea name="subtitle" rows={2} defaultValue={b?.subtitle ?? ""} className="input" /></div>
          <div className="sm:col-span-2"><label className="label">Button label</label><input name="ctaLabel" defaultValue={b?.ctaLabel ?? ""} className="input h-10 min-h-10" /></div>
          <div className="sm:col-span-2"><label className="label">Button link</label><input name="ctaHref" defaultValue={b?.ctaHref ?? ""} placeholder="/gifting" className="input h-10 min-h-10" /></div>
          <div className="sm:col-span-2"><label className="label">Image (optional)</label><input name="image" type="file" accept="image/*" className="text-sm" /><input type="hidden" name="imageUrl" value={b?.imageUrl ?? ""} /></div>
        </>
      )}
      <div className="sm:col-span-6"><button className="btn btn-primary min-h-10">{b ? "Save" : "Add"}</button></div>
    </form>
  );
}

export default async function BannersAdmin() {
  const db = await getDb();
  const banners = await db.select().from(schema.banners).orderBy(asc(schema.banners.sort));
  const section = (placement: string, title: string, help: string) => (
    <div className="space-y-3">
      <h2 className="mt-6 font-display text-xl">{title}</h2>
      <p className="text-sm text-muted">{help}</p>
      {banners.filter((b) => b.placement === placement).map((b) => (
        <Panel key={b.id} action={<form action={deleteBanner}><input type="hidden" name="id" value={b.id} /><button className="text-sm font-semibold text-chilli">Delete</button></form>} title={b.active ? "Live" : "Hidden"}>
          <BannerForm b={b} placement={placement} />
        </Panel>
      ))}
      <Panel title="Add new"><BannerForm placement={placement} /></Panel>
    </div>
  );
  return (
    <>
      <PageTitle title="Homepage banners" sub="Offers in the announcement bar and the festive promotion on the homepage" />
      {section("announcement", "Announcement bar", "Short messages that rotate at the very top of every page.")}
      {section("promo", "Festive promotion", "The large gifting/promotion block on the homepage. The first active one is shown.")}
    </>
  );
}
