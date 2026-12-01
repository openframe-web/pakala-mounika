import Link from "next/link";

export function PageTitle({ title, sub, action }: { title: string; sub?: React.ReactNode; action?: React.ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="text-[2rem] leading-tight">{title}</h1>
        {sub && <p className="mt-1 text-sm text-muted">{sub}</p>}
      </div>
      {action}
    </div>
  );
}

export function Panel({ title, children, className = "", action }: { title?: string; children: React.ReactNode; className?: string; action?: React.ReactNode }) {
  return (
    <section className={`rounded-2xl border border-line bg-white p-5 ${className}`}>
      {title && (
        <div className="mb-4 flex items-center justify-between gap-2">
          <h2 className="font-display text-lg">{title}</h2>
          {action}
        </div>
      )}
      {children}
    </section>
  );
}

export function Saved({ show, text = "Saved" }: { show?: boolean; text?: string }) {
  if (!show) return null;
  return <p role="status" className="mb-4 rounded-xl bg-leaf/10 px-4 py-2.5 text-sm font-semibold text-leaf">{text}</p>;
}

export function Badge({ status }: { status: string }) {
  const tone: Record<string, string> = {
    pending_payment: "bg-parchment/60 text-brown",
    paid: "bg-turmeric/25 text-brown",
    preparing: "bg-saffron/15 text-saffron-deep",
    shipped: "bg-sky-100 text-sky-800",
    delivered: "bg-leaf/10 text-leaf",
    cancelled: "bg-chilli/10 text-chilli",
    refunded: "bg-chilli/10 text-chilli",
  };
  const label: Record<string, string> = { pending_payment: "Awaiting payment", paid: "Paid", preparing: "Preparing", shipped: "Shipped", delivered: "Delivered", cancelled: "Cancelled", refunded: "Refunded" };
  return <span className={`inline-block whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-bold ${tone[status] ?? "bg-sand"}`}>{label[status] ?? status}</span>;
}

export const th = "px-3 py-2.5 text-left text-xs font-bold uppercase tracking-wider text-muted";
export const td = "px-3 py-3 align-middle";
export const btnSm = "inline-flex min-h-9 items-center gap-1.5 rounded-full px-3.5 text-sm font-semibold";

export function NewButton({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link href={href} className="btn btn-primary min-h-11">
      {children}
    </Link>
  );
}
