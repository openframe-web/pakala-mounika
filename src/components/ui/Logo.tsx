import { brand } from "@/lib/brand";

// Trig rounded so server- and client-rendered SVG markup match exactly.
const cos = (a: number) => Math.round(Math.cos(a) * 1e4) / 1e4;
const sin = (a: number) => Math.round(Math.sin(a) * 1e4) / 1e4;

export function LogoMark({ className = "h-9 w-9" }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
      <defs>
        <radialGradient id="lm" cx="38%" cy="32%" r="70%">
          <stop offset="0%" stopColor="#ffd57e" />
          <stop offset="60%" stopColor="#e3891f" />
          <stop offset="100%" stopColor="#a8510c" />
        </radialGradient>
      </defs>
      <circle cx="24" cy="24" r="22.5" fill="none" stroke="#b08439" strokeWidth="1" />
      {Array.from({ length: 16 }).map((_, i) => {
        const a = (i / 16) * Math.PI * 2;
        return <circle key={i} cx={24 + cos(a) * 19.5} cy={24 + sin(a) * 19.5} r="0.9" fill="#b08439" />;
      })}
      <circle cx="24" cy="25" r="13" fill="url(#lm)" />
      <ellipse cx="19.5" cy="19.5" rx="4" ry="2.2" fill="#fff" opacity="0.35" transform="rotate(-30 19.5 19.5)" />
    </svg>
  );
}

export function Logo({ light = false }: { light?: boolean }) {
  return (
    <span className="flex items-center gap-2.5">
      <LogoMark />
      <span className="leading-none">
        <span className={`block font-display text-[1.6rem] font-semibold tracking-tight ${light ? "text-ivory" : "text-cocoa"}`}>{brand.name}</span>
        <span className={`hidden text-[0.58rem] sm:block font-bold uppercase tracking-[0.28em] ${light ? "text-gold-soft" : "text-gold"}`}>{brand.descriptor}</span>
      </span>
    </span>
  );
}
