import { desc } from "drizzle-orm";
import { getDb, schema } from "@/lib/db";
import { deleteCoupon, saveCoupon } from "@/lib/admin-actions";
import type { Coupon } from "@/lib/db/schema";
import { PageTitle, Panel } from "../ui";

export const metadata = { title: "Coupons" };
const d = (x: Date | null) => (x ? x.toISOString().slice(0, 10) : "");

function CouponForm({ c }: { c?: Coupon }) {
  return (
    <form action={saveCoupon} className="grid gap-3 sm:grid-cols-4">
      {c && <input type="hidden" name="id" value={c.id} />}
      <div><label className="label">Code</label><input name="code" required defaultValue={c?.code} className="input h-10 min-h-10 uppercase" /></div>
      <div><label className="label">Type</label>
        <select name="type" defaultValue={c?.type ?? "percent"} className="input h-10 min-h-10 py-0">
          <option value="percent">% off</option><option value="flat">₹ off</option><option value="free_shipping">Free delivery</option>
        </select>
      </div>
      <div><label className="label">Value</label><input name="value" type="number" min={0} defaultValue={c?.value ?? 10} className="input h-10 min-h-10" /></div>
      <div><label className="label">Min. order ₹</label><input name="minSubtotal" type="number" min={0} defaultValue={c?.minSubtotal ?? 0} className="input h-10 min-h-10" /></div>
      <div><label className="label">Max discount ₹</label><input name="maxDiscount" type="number" min={0} defaultValue={c?.maxDiscount ?? ""} className="input h-10 min-h-10" /></div>
      <div><label className="label">Usage limit</label><input name="usageLimit" type="number" min={0} defaultValue={c?.usageLimit ?? ""} placeholder="unlimited" className="input h-10 min-h-10" /></div>
      <div><label className="label">Starts</label><input name="startsAt" type="date" defaultValue={d(c?.startsAt ?? null)} className="input h-10 min-h-10" /></div>
      <div><label className="label">Ends</label><input name="endsAt" type="date" defaultValue={d(c?.endsAt ?? null)} className="input h-10 min-h-10" /></div>
      <div className="sm:col-span-2"><label className="label">Description (shown to customers)</label><input name="description" defaultValue={c?.description ?? ""} className="input h-10 min-h-10" /></div>
      <div className="flex items-end gap-4 text-sm sm:col-span-2">
        <label className="flex h-10 items-center gap-2"><input type="checkbox" name="firstOrderOnly" defaultChecked={c?.firstOrderOnly} className="h-4 w-4 accent-[#2e1a10]" /> First order only</label>
        <label className="flex h-10 items-center gap-2"><input type="checkbox" name="active" defaultChecked={c?.active ?? true} className="h-4 w-4 accent-[#2e1a10]" /> Active</label>
        <button className="btn btn-primary ml-auto min-h-10">{c ? "Save" : "Create coupon"}</button>
      </div>
    </form>
  );
}

export default async function CouponsAdmin() {
  const db = await getDb();
  const coupons = await db.select().from(schema.coupons).orderBy(desc(schema.coupons.id));
  return (
    <>
      <PageTitle title="Coupons" sub="Discount codes customers enter at checkout" />
      <div className="space-y-4">
        <Panel title="New coupon"><CouponForm /></Panel>
        {coupons.map((c) => (
          <Panel key={c.id} title={`${c.code} · used ${c.usedCount}${c.usageLimit ? ` / ${c.usageLimit}` : ""} times${c.active ? "" : " · inactive"}`} action={
            <form action={deleteCoupon}><input type="hidden" name="id" value={c.id} /><button className="text-sm font-semibold text-chilli">Delete</button></form>
          }>
            <CouponForm c={c} />
          </Panel>
        ))}
      </div>
    </>
  );
}
