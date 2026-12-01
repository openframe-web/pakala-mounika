import { Plus } from "lucide-react";

export function Accordion({ items, defaultOpen = 0 }: { items: { title: string; body: React.ReactNode }[]; defaultOpen?: number }) {
  return (
    <div className="divide-y divide-line border-y border-line">
      {items.map((it, i) => (
        <details key={it.title} open={i === defaultOpen} className="group">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-5 font-display text-[1.15rem] text-cocoa [&::-webkit-details-marker]:hidden">
            {it.title}
            <Plus className="h-5 w-5 shrink-0 text-gold transition-transform duration-300 group-open:rotate-45" />
          </summary>
          <div className="pb-6 text-[0.98rem] leading-relaxed text-brown-soft">{it.body}</div>
        </details>
      ))}
    </div>
  );
}
