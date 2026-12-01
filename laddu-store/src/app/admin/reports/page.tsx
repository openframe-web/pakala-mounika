import Link from "next/link";
import { inr } from "@/lib/brand";
import { salesByCategory, salesByDay, salesSummary, topProducts } from "@/lib/reports";
import { BarChart, RankBars, Stat } from "../Charts";
import { PageTitle, Panel, td, th } from "../ui";

export const metadata = { title: "Sales reports" };
const RANGES = [7, 30, 90, 365];

export default async function Reports({ searchParams }: { searchParams: Promise<{ days?: string }> }) {
  const days = RANGES.includes(Number((await searchParams).days)) ? Number((await searchParams).days) : 30;
  const [s, daily, top, cats] = await Promise.all([salesSummary(days), salesByDay(days), topProducts(days, 15), salesByCategory(days)]);
  const pct = (a: number, b: number) => (b ? ((a - b) / b) * 100 : null);
  return (
    <>
      <PageTitle
        title="Sales reports"
        sub="Paid, preparing, shipped and delivered orders"
        action={
          <div className="flex flex-wrap gap-2">
            {RANGES.map((r) => (
              <Link key={r} href={`/admin/reports?days=${r}`} className={`rounded-full border px-3.5 py-1.5 text-sm font-semibold ${r === days ? "border-cocoa bg-cocoa text-ivory" : "border-line bg-white"}`}>
                {r === 365 ? "12 months" : `${r} days`}
              </Link>
            ))}
            <a href={`/admin/reports/export?days=${days}`} className="rounded-full border border-line bg-white px-3.5 py-1.5 text-sm font-semibold">Export CSV</a>
          </div>
        }
      />
      <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        <Stat label="Revenue" value={inr(s.revenue)} delta={pct(s.revenue, s.prevRevenue)} />
        <Stat label="Orders" value={String(s.orders)} delta={pct(s.orders, s.prevOrders)} />
        <Stat label="Avg. order value" value={inr(s.aov)} />
        <Stat label="Customers" value={String(s.customers)} />
      </div>
      <Panel title="Revenue by day" className="mt-6"><BarChart data={daily} /></Panel>
      <div className="mt-6 grid gap-6 xl:grid-cols-2">
        <Panel title="Revenue by category"><RankBars rows={cats.map((c) => ({ name: c.name, value: c.revenue }))} /></Panel>
        <Panel title="Top products">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead><tr><th className={th}>Product</th><th className={`${th} text-right`}>Units</th><th className={`${th} text-right`}>Revenue</th></tr></thead>
              <tbody className="divide-y divide-line">
                {top.map((t) => <tr key={t.name}><td className={td}>{t.name}</td><td className={`${td} text-right tabular-nums`}>{t.units}</td><td className={`${td} text-right font-bold tabular-nums`}>{inr(t.revenue)}</td></tr>)}
                {top.length === 0 && <tr><td colSpan={3} className="p-6 text-center text-muted">No sales in this period.</td></tr>}
              </tbody>
            </table>
          </div>
        </Panel>
      </div>
      <details className="mt-6 rounded-2xl border border-line bg-white p-5 text-sm">
        <summary className="cursor-pointer font-semibold">Daily figures (table view)</summary>
        <table className="mt-3 w-full">
          <thead><tr><th className={th}>Date</th><th className={`${th} text-right`}>Orders</th><th className={`${th} text-right`}>Revenue</th></tr></thead>
          <tbody className="divide-y divide-line">{[...daily].reverse().map((d) => <tr key={d.day}><td className={td}>{d.day}</td><td className={`${td} text-right`}>{d.orders}</td><td className={`${td} text-right`}>{inr(d.revenue)}</td></tr>)}</tbody>
        </table>
      </details>
    </>
  );
}
