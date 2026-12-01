import { getPaymentSettings, getShippingSettings } from "@/lib/catalog";
import { saveSettings } from "@/lib/admin-actions";
import { razorpayConfigured } from "@/lib/payments";
import { brand } from "@/lib/brand";
import { PageTitle, Panel, Saved } from "../ui";

export const metadata = { title: "Settings" };

export default async function SettingsAdmin({ searchParams }: { searchParams: Promise<{ saved?: string }> }) {
  const [s, p] = await Promise.all([getShippingSettings(), getPaymentSettings()]);
  const n = (name: string, label: string, v: number) => (
    <div><label className="label" htmlFor={name}>{label}</label><input id={name} name={name} type="number" min={0} defaultValue={v} className="input" /></div>
  );
  return (
    <>
      <PageTitle title="Settings" />
      <Saved show={Boolean((await searchParams).saved)} />
      <form action={saveSettings} className="grid gap-6 xl:grid-cols-2">
        <Panel title="Delivery charges (₹)">
          <div className="grid gap-4 sm:grid-cols-2">
            {n("zone_city", "Your city (origin PIN prefixes)", s.zones.city)}
            {n("zone_state", "Telangana & Andhra Pradesh", s.zones.state)}
            {n("zone_south", "Rest of South India", s.zones.south)}
            {n("zone_national", "Rest of India", s.zones.national)}
            {n("freeAbove", "Free delivery above ₹", s.freeAbove)}
            <div><label className="label" htmlFor="originPrefixes">Origin PIN prefixes</label><input id="originPrefixes" name="originPrefixes" defaultValue={s.originPrefixes.join(", ")} className="input" /></div>
            {n("prepMin", "Preparation days (min)", s.prepDays[0])}
            {n("prepMax", "Preparation days (max)", s.prepDays[1])}
          </div>
        </Panel>
        <div className="space-y-6">
          <Panel title="Payments">
            <p className="text-sm">Gateway: <b>{razorpayConfigured() ? "Razorpay (live keys configured)" : "Not configured: test mode"}</b></p>
            <p className="mt-1 text-xs text-muted">Set RAZORPAY_KEY_ID, RAZORPAY_KEY_SECRET and RAZORPAY_WEBHOOK_SECRET in your hosting environment.</p>
            <label className="mt-4 flex items-center gap-2 text-sm"><input type="checkbox" name="cod" defaultChecked={p.cod} className="h-4 w-4 accent-[#2e1a10]" /> Offer cash on delivery</label>
            <div className="mt-3 max-w-40">{n("codFee", "COD fee ₹", p.codFee)}</div>
          </Panel>
          <Panel title="Store details">
            <dl className="grid grid-cols-[8rem_1fr] gap-y-2 text-sm">
              <dt className="text-muted">Name</dt><dd>{brand.name}</dd>
              <dt className="text-muted">Email</dt><dd>{brand.email}</dd>
              <dt className="text-muted">WhatsApp</dt><dd>{brand.whatsapp}</dd>
              <dt className="text-muted">FSSAI</dt><dd>{brand.fssai || <span className="text-chilli">Not set</span>}</dd>
              <dt className="text-muted">Analytics</dt><dd>{brand.gaId || "Not set"}</dd>
            </dl>
            <p className="mt-3 text-xs text-muted">Change these with the NEXT_PUBLIC_* environment variables (see README).</p>
          </Panel>
          <button className="btn btn-saffron h-13 w-full">Save settings</button>
        </div>
      </form>
    </>
  );
}
