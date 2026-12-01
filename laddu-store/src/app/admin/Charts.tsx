import { inr } from "@/lib/brand";

/** Single-series bar chart (revenue by day). Hover/focus shows a tooltip; a table view sits beside it. */
export function BarChart({ data, label = "Revenue" }: { data: { day: string; revenue: number; orders: number }[]; label?: string }) {
  const max = Math.max(1, ...data.map((d) => d.revenue));
  const nice = Math.ceil(max / 500) * 500 || 500;
  const ticks = [0, 0.5, 1].map((t) => Math.round(nice * t));
  const fmtDay = (d: string) => new Date(d + "T00:00:00").toLocaleDateString("en-IN", { day: "numeric", month: "short" });
  return (
    <figure>
      <div className="relative flex h-56 gap-2">
        <div className="flex w-12 flex-col justify-between pb-6 text-right text-[0.68rem] text-muted" aria-hidden>
          {[...ticks].reverse().map((t) => <span key={t}>{t >= 1000 ? `₹${t / 1000}k` : `₹${t}`}</span>)}
        </div>
        <div className="relative flex-1">
          <div className="absolute inset-x-0 top-0 bottom-6 flex flex-col justify-between" aria-hidden>
            {ticks.map((t) => <div key={t} className="border-t border-line/70" />)}
          </div>
          <ul className="absolute inset-x-0 top-0 bottom-6 flex items-end gap-[2px]" aria-label={`${label} by day`}>
            {data.map((d) => (
              <li key={d.day} className="group relative flex h-full flex-1 items-end" tabIndex={0} aria-label={`${fmtDay(d.day)}: ${inr(d.revenue)}, ${d.orders} orders`}>
                <span className="block w-full rounded-t-[4px] bg-saffron-deep/85 transition group-hover:bg-saffron-deep group-focus:bg-saffron-deep" style={{ height: `${(d.revenue / nice) * 100}%`, minHeight: d.revenue ? 2 : 0 }} />
                <span className="pointer-events-none absolute bottom-full left-1/2 z-10 mb-2 hidden -translate-x-1/2 whitespace-nowrap rounded-lg bg-cocoa px-2.5 py-1.5 text-xs text-ivory shadow-lift group-hover:block group-focus:block">
                  <b>{fmtDay(d.day)}</b> · {inr(d.revenue)} · {d.orders} order{d.orders === 1 ? "" : "s"}
                </span>
              </li>
            ))}
          </ul>
          <div className="absolute inset-x-0 bottom-0 flex justify-between text-[0.68rem] text-muted" aria-hidden>
            <span>{fmtDay(data[0].day)}</span>
            <span>{fmtDay(data[Math.floor(data.length / 2)].day)}</span>
            <span>{fmtDay(data[data.length - 1].day)}</span>
          </div>
        </div>
      </div>
    </figure>
  );
}

/** Ranked horizontal bars with the value written in text ink. */
export function RankBars({ rows }: { rows: { name: string; value: number; sub?: string }[] }) {
  const max = Math.max(1, ...rows.map((r) => r.value));
  if (!rows.length) return <p className="text-sm text-muted">No sales in this period yet.</p>;
  return (
    <ul className="space-y-3">
      {rows.map((r) => (
        <li key={r.name}>
          <div className="flex justify-between gap-3 text-sm">
            <span className="truncate font-semibold">{r.name}</span>
            <span className="shrink-0 tabular-nums">
              {inr(r.value)} {r.sub && <span className="text-muted">· {r.sub}</span>}
            </span>
          </div>
          <div className="mt-1.5 h-2 rounded-full bg-sand/70">
            <div className="h-full rounded-full bg-saffron-deep/85" style={{ width: `${(r.value / max) * 100}%` }} />
          </div>
        </li>
      ))}
    </ul>
  );
}

export function Stat({ label, value, delta }: { label: string; value: string; delta?: number | null }) {
  return (
    <div className="rounded-2xl border border-line bg-white p-5">
      <p className="text-xs font-bold uppercase tracking-wider text-muted">{label}</p>
      <p className="mt-2 font-display text-[2rem] leading-none tabular-nums">{value}</p>
      {delta != null && Number.isFinite(delta) && (
        <p className={`mt-2 text-xs font-semibold ${delta >= 0 ? "text-leaf" : "text-chilli"}`}>
          {delta >= 0 ? "▲" : "▼"} {Math.abs(Math.round(delta))}% vs previous period
        </p>
      )}
    </div>
  );
}
