/**
 * SVG sources for the art-directed product illustrations (served as files by
 * /art/[key]; see components/ProductArt.tsx).
 * Art-directed product illustrations, used whenever a product has no
 * uploaded photograph. Each product's `art` field ("kind:variant") picks the
 * composition and palette. Rendered as inline SVG: crisp, tiny, no requests.
 */
import type { ReactNode } from "react";

// Trig rounded so server- and client-rendered SVG markup match exactly.
const cos = (a: number) => Math.round(Math.cos(a) * 1e4) / 1e4;
const sin = (a: number) => Math.round(Math.sin(a) * 1e4) / 1e4;

type P = { base: string; dark: string; light: string; speck: string; bg: string };

const LADDU: Record<string, P> = {
  boondi: { base: "#f0a02c", dark: "#c2650f", light: "#ffd57e", speck: "#fff1cf", bg: "#fbe6c8" },
  ravva: { base: "#ecdcb1", dark: "#c3a46d", light: "#fff7df", speck: "#7d3c22", bg: "#f6ecd8" },
  nuvvula: { base: "#8d5b2b", dark: "#583414", light: "#c48d50", speck: "#f6e6c4", bg: "#f1e1c7" },
  ragi: { base: "#6f4a3d", dark: "#45281e", light: "#a07767", speck: "#dcbc8f", bg: "#efe0cf" },
  dryfruit: { base: "#5c3321", dark: "#381c10", light: "#8f5a3a", speck: "#ecca8e", bg: "#f2e2cc" },
  sunnundalu: { base: "#c99c5d", dark: "#93663a", light: "#ecca90", speck: "#f8e8c6", bg: "#f5e7d0" },
};

const JAR: Record<string, string> = {
  amla: "#7d8f2c",
  avakaya: "#b5311a",
  "nuvvula-avakaya": "#9c3b1c",
  gongura: "#5b2a18",
  pandumirchi: "#8c2414",
  lemon: "#d8a020",
  tomato: "#b73a20",
  garlic: "#a2532a",
  ginger: "#7b4019",
  chicken: "#7f2a13",
  mutton: "#5e1e10",
  prawns: "#a83c1f",
};

const POWDER: Record<string, string> = {
  "idly-karam-podi": "#b4481f",
  "kandi-podi": "#c99a52",
  "karvepaku-podi": "#5d6b2f",
  "kobbari-karam-podi": "#c8784a",
  "munagaku-podi": "#6a7a35",
  "nuvvula-karam-podi": "#7b4b2a",
  "palli-karam-podi": "#a9662f",
  "kakarakaya-karam-podi": "#6b5b2b",
  "avisa-karam-podi-flax-seeds-powder": "#7b502f",
  "vellulli-karam": "#b5572a",
  "sambar-powder": "#a8471e",
  "garam-masala": "#6e3c22",
  "biryani-masala": "#7a3a1e",
  "chicken-masala": "#8e3418",
};

function rng(seedStr: string) {
  let h = 2166136261;
  for (let i = 0; i < seedStr.length; i++) h = Math.imul(h ^ seedStr.charCodeAt(i), 16777619);
  return () => {
    h += 0x6d2b79f5;
    let t = h;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const idOf = (s: string) => s.replace(/[^a-z0-9]/gi, "");

function Backdrop({ id, bg }: { id: string; bg: string }) {
  return (
    <>
      <defs>
        <radialGradient id={`bg-${id}`} cx="50%" cy="38%" r="75%">
          <stop offset="0%" stopColor="#fffaf0" />
          <stop offset="70%" stopColor={bg} />
          <stop offset="100%" stopColor={bg} stopOpacity="0.9" />
        </radialGradient>
        <radialGradient id={`plate-${id}`} cx="50%" cy="35%" r="70%">
          <stop offset="0%" stopColor="#f3d68c" />
          <stop offset="55%" stopColor="#c99a43" />
          <stop offset="100%" stopColor="#8a6220" />
        </radialGradient>
        <radialGradient id={`plateIn-${id}`} cx="50%" cy="40%" r="65%">
          <stop offset="0%" stopColor="#f8e3a6" />
          <stop offset="100%" stopColor="#c69a48" />
        </radialGradient>
        <filter id={`soft-${id}`} x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="8" />
        </filter>
      </defs>
      <rect width="400" height="400" fill={`url(#bg-${id})`} />
      {/* faint kolam dots */}
      <g fill="#b08439" opacity="0.13">
        {Array.from({ length: 7 }).map((_, i) => (
          <circle key={i} cx={52 + i * 49} cy={40} r={2.2} />
        ))}
        {Array.from({ length: 7 }).map((_, i) => (
          <circle key={`b${i}`} cx={52 + i * 49} cy={372} r={2.2} />
        ))}
      </g>
    </>
  );
}

function BrassPlate({ id, cy = 282, rx = 168, ry = 56 }: { id: string; cy?: number; rx?: number; ry?: number }) {
  return (
    <g>
      <ellipse cx="200" cy={cy + 22} rx={rx * 0.92} ry={ry * 0.55} fill="#2e1a10" opacity="0.22" filter={`url(#soft-${id})`} />
      <ellipse cx="200" cy={cy + 6} rx={rx} ry={ry} fill="#7c561b" />
      <ellipse cx="200" cy={cy} rx={rx} ry={ry} fill={`url(#plate-${id})`} />
      <ellipse cx="200" cy={cy + 2} rx={rx * 0.8} ry={ry * 0.72} fill={`url(#plateIn-${id})`} />
      <ellipse cx="200" cy={cy} rx={rx - 6} ry={ry - 4} fill="none" stroke="#fff3c4" strokeOpacity="0.45" strokeWidth="1.5" />
    </g>
  );
}

function Laddu({ x, y, r, p, gid, kind }: { x: number; y: number; r: number; p: P; gid: string; kind: string }) {
  const rand = rng(`${kind}${x}${y}`);
  const dots: ReactNode[] = [];
  if (kind === "boondi") {
    // pearl texture
    for (let i = 0; i < 70; i++) {
      const a = rand() * Math.PI * 2;
      const d = Math.sqrt(rand()) * r * 0.92;
      const cx = x + cos(a) * d;
      const cy = y + sin(a) * d;
      const s = 3 + rand() * 2.4;
      dots.push(<circle key={i} cx={cx} cy={cy} r={s} fill={rand() > 0.5 ? p.light : p.dark} opacity={0.35 + rand() * 0.3} />);
    }
  } else {
    for (let i = 0; i < 26; i++) {
      const a = rand() * Math.PI * 2;
      const d = Math.sqrt(rand()) * r * 0.85;
      dots.push(
        <ellipse
          key={i}
          cx={x + cos(a) * d}
          cy={y + sin(a) * d}
          rx={kind === "dryfruit" ? 4 + rand() * 3 : 2.2 + rand()}
          ry={kind === "dryfruit" ? 2.5 + rand() * 2 : 1.2}
          transform={`rotate(${rand() * 180} ${x + cos(a) * d} ${y + sin(a) * d})`}
          fill={p.speck}
          opacity={0.75}
        />,
      );
    }
  }
  return (
    <g>
      <ellipse cx={x + r * 0.15} cy={y + r * 0.9} rx={r * 0.85} ry={r * 0.22} fill="#2e1a10" opacity="0.28" />
      <circle cx={x} cy={y} r={r} fill={`url(#ld-${gid})`} />
      <g clipPath={undefined}>{dots}</g>
      {kind === "boondi" && (
        <path
          d={`M ${x - r * 0.25} ${y - r * 0.55} q ${r * 0.1} ${-r * 0.22} ${r * 0.32} ${-r * 0.06} l ${-r * 0.08} ${r * 0.22} z`}
          fill="#fff1cf"
          opacity="0.95"
        />
      )}
      <circle cx={x} cy={y} r={r} fill={`url(#ldShade-${gid})`} />
      <ellipse cx={x - r * 0.35} cy={y - r * 0.42} rx={r * 0.28} ry={r * 0.16} fill="#fff" opacity="0.28" transform={`rotate(-30 ${x - r * 0.35} ${y - r * 0.42})`} />
    </g>
  );
}

function LadduArt({ variant, id }: { variant: string; id: string }) {
  const p = LADDU[variant] ?? LADDU.boondi;
  const gid = id;
  return (
    <>
      <Backdrop id={id} bg={p.bg} />
      <defs>
        <radialGradient id={`ld-${gid}`} cx="38%" cy="32%" r="75%">
          <stop offset="0%" stopColor={p.light} />
          <stop offset="55%" stopColor={p.base} />
          <stop offset="100%" stopColor={p.dark} />
        </radialGradient>
        <radialGradient id={`ldShade-${gid}`} cx="35%" cy="30%" r="80%">
          <stop offset="60%" stopColor="#000" stopOpacity="0" />
          <stop offset="100%" stopColor="#2e1a10" stopOpacity="0.35" />
        </radialGradient>
      </defs>
      <BrassPlate id={id} />
      <Laddu x={146} y={224} r={52} p={p} gid={gid} kind={variant} />
      <Laddu x={256} y={224} r={52} p={p} gid={gid} kind={variant} />
      <Laddu x={201} y={176} r={54} p={p} gid={gid} kind={variant} />
      <Laddu x={104} y={268} r={50} p={p} gid={gid} kind={variant} />
      <Laddu x={200} y={276} r={56} p={p} gid={gid} kind={variant} />
      <Laddu x={296} y={268} r={50} p={p} gid={gid} kind={variant} />
      <Marigold x={340} y={118} s={1} />
      <Marigold x={66} y={150} s={0.7} />
    </>
  );
}

function Marigold({ x, y, s }: { x: number; y: number; s: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {Array.from({ length: 14 }).map((_, i) => (
        <ellipse key={i} cx="0" cy="-14" rx="7" ry="13" fill={i % 2 ? "#f29b16" : "#f7b62e"} transform={`rotate(${i * 25.7})`} />
      ))}
      {Array.from({ length: 10 }).map((_, i) => (
        <ellipse key={`i${i}`} cx="0" cy="-8" rx="5" ry="8" fill="#e8820c" transform={`rotate(${i * 36 + 10})`} />
      ))}
      <circle r="5" fill="#b8540a" />
      <path d="M 10 18 q 18 6 26 22" stroke="#4d6b2f" strokeWidth="3" fill="none" strokeLinecap="round" />
      <ellipse cx="30" cy="30" rx="10" ry="4" fill="#5f8038" transform="rotate(40 30 30)" />
    </g>
  );
}

function SnackArt({ kind, variant, id }: { kind: string; variant: string; id: string }) {
  const rand = rng(kind + variant);
  const golden = variant === "ragi" ? ["#7a5141", "#4c2e22", "#a47b68"] : variant === "jonna" ? ["#d9b37a", "#a7783e", "#f1d9a6"] : ["#e5ad55", "#b9761f", "#f8d897"];
  const items: ReactNode[] = [];
  const spots = [
    [200, 236], [140, 250], [260, 250], [170, 200], [235, 196], [110, 222], [292, 220], [200, 276], [150, 284], [252, 284],
  ];
  if (kind === "ring") {
    spots.forEach(([x, y], i) =>
      items.push(
        <g key={i} transform={`rotate(${rand() * 40 - 20} ${x} ${y})`}>
          <ellipse cx={x} cy={y + 4} rx="34" ry="22" fill="none" stroke="#7d4e14" strokeWidth="15" opacity="0.5" />
          <ellipse cx={x} cy={y} rx="34" ry="22" fill="none" stroke={`url(#gold-${id})`} strokeWidth="14" />
          <ellipse cx={x} cy={y} rx="34" ry="22" fill="none" stroke="#fff3cf" strokeWidth="2" strokeDasharray="3 7" opacity="0.6" />
        </g>,
      ),
    );
  } else if (kind === "spiral") {
    spots.slice(0, 6).forEach(([x, y], i) => {
      let d = `M ${x} ${y}`;
      for (let t = 0; t < 4 * Math.PI; t += 0.3) {
        const rr = 4 + t * 3.4;
        d += ` L ${x + cos(t) * rr} ${y + sin(t) * rr * 0.62}`;
      }
      items.push(
        <g key={i}>
          <path d={d} transform="translate(0 4)" stroke={golden[1]} strokeWidth="10" fill="none" strokeLinecap="round" opacity="0.6" />
          <path d={d} stroke={`url(#gold-${id})`} strokeWidth="9" fill="none" strokeLinecap="round" strokeLinejoin="round" />
          <path d={d} stroke="#fff4d6" strokeWidth="1.5" fill="none" strokeDasharray="2 6" opacity="0.5" />
        </g>,
      );
    });
  } else if (kind === "disc") {
    spots.slice(0, 7).forEach(([x, y], i) =>
      items.push(
        <g key={i}>
          <ellipse cx={x} cy={y + 6} rx="44" ry="20" fill="#2a130a" opacity="0.4" />
          <ellipse cx={x} cy={y} rx="44" ry="20" fill="#6a3417" />
          <ellipse cx={x - 4} cy={y - 3} rx="36" ry="14" fill="#83451f" />
          {Array.from({ length: 14 }).map((_, k) => (
            <ellipse key={k} cx={x + (rand() - 0.5) * 66} cy={y + (rand() - 0.5) * 24} rx="2.4" ry="1.2" fill="#f5e3bd" />
          ))}
        </g>,
      ),
    );
  } else if (kind === "shell") {
    for (let i = 0; i < 22; i++) {
      const x = 110 + rand() * 180;
      const y = 190 + rand() * 100;
      const rot = rand() * 360;
      items.push(
        <g key={i} transform={`rotate(${rot} ${x} ${y})`}>
          <ellipse cx={x} cy={y} rx="20" ry="14" fill={`url(#gold-${id})`} stroke="#a56a1d" strokeWidth="1.2" />
          {[-10, -5, 0, 5, 10].map((o) => (
            <line key={o} x1={x + o} y1={y - 12} x2={x + o * 0.6} y2={y + 12} stroke="#a56a1d" strokeWidth="1.2" opacity="0.7" />
          ))}
          <ellipse cx={x - 5} cy={y - 5} rx="6" ry="3" fill="#fff4c9" opacity="0.5" />
        </g>,
      );
    }
  } else if (kind === "cracker") {
    spots.slice(0, 7).forEach(([x, y], i) =>
      items.push(
        <g key={i} transform={`rotate(${rand() * 30 - 15} ${x} ${y})`}>
          <ellipse cx={x} cy={y + 5} rx="46" ry="22" fill="#8a5a1c" opacity="0.45" />
          <ellipse cx={x} cy={y} rx="46" ry="22" fill={`url(#gold-${id})`} />
          {Array.from({ length: 12 }).map((_, k) => (
            <circle key={k} cx={x + (rand() - 0.5) * 70} cy={y + (rand() - 0.5) * 28} r={1.6 + rand() * 1.6} fill={k % 3 ? "#a3561d" : "#4f7a2c"} />
          ))}
        </g>,
      ),
    );
  } else {
    // mixture
    for (let i = 0; i < 150; i++) {
      const a = rand() * Math.PI * 2;
      const d = Math.sqrt(rand());
      const x = 200 + cos(a) * d * 120;
      const y = 238 + sin(a) * d * 52 - (1 - d) * 26;
      const t = rand();
      if (t < 0.12) items.push(<ellipse key={i} cx={x} cy={y} rx="7" ry="4.5" fill="#c98b4c" stroke="#8a5428" strokeWidth="0.8" />);
      else if (t < 0.18) items.push(<ellipse key={i} cx={x} cy={y} rx="7" ry="3" fill="#4f7a2c" transform={`rotate(${rand() * 180} ${x} ${y})`} />);
      else if (t < 0.3 && variant === "poha") items.push(<ellipse key={i} cx={x} cy={y} rx="7" ry="3.5" fill="#f4e3b6" transform={`rotate(${rand() * 180} ${x} ${y})`} />);
      else if (t < 0.3 && variant === "cornflakes") items.push(<path key={i} d={`M ${x - 7} ${y} q 7 -8 14 0 q -7 5 -14 0`} fill="#e9b75a" />);
      else items.push(<circle key={i} cx={x} cy={y} r={variant === "boondi" ? 4.5 : 3.2} fill={t < 0.6 ? "#e2a043" : "#c66c1d"} />);
    }
  }
  return (
    <>
      <Backdrop id={id} bg="#f6e7cc" />
      <defs>
        <linearGradient id={`gold-${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={golden[2]} />
          <stop offset="60%" stopColor={golden[0]} />
          <stop offset="100%" stopColor={golden[1]} />
        </linearGradient>
      </defs>
      <BananaLeaf />
      {kind === "mix" && <ellipse cx="200" cy="252" rx="150" ry="62" fill="#c5862f" opacity="0.18" />}
      {items}
      <CurryLeaves x={330} y={112} />
    </>
  );
}

function BananaLeaf() {
  return (
    <g>
      <path d="M 18 300 C 60 200, 300 170, 392 214 C 380 300, 160 352, 18 300 Z" fill="#2e1a10" opacity="0.14" transform="translate(0 14)" />
      <path d="M 18 300 C 60 200, 300 170, 392 214 C 380 300, 160 352, 18 300 Z" fill="#4f7d3a" />
      <path d="M 18 300 C 60 200, 300 170, 392 214" stroke="#a7c77e" strokeWidth="3" fill="none" opacity="0.8" />
      {Array.from({ length: 12 }).map((_, i) => (
        <path key={i} d={`M ${50 + i * 28} ${262 - i * 4} q 10 30 ${-6 + i} 60`} stroke="#6e9a52" strokeWidth="1.2" fill="none" opacity="0.7" />
      ))}
    </g>
  );
}

function CurryLeaves({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d="M -30 30 Q 0 0 30 -26" stroke="#3f5f26" strokeWidth="2.5" fill="none" />
      {[-22, -10, 2, 14].map((o, i) => (
        <g key={i}>
          <ellipse cx={o} cy={18 - (o + 22) * 0.9} rx="11" ry="5" fill="#4b7a2c" transform={`rotate(-50 ${o} ${18 - (o + 22) * 0.9})`} />
          <ellipse cx={o + 8} cy={26 - (o + 22) * 0.9} rx="11" ry="5" fill="#5f8f3a" transform={`rotate(20 ${o + 8} ${26 - (o + 22) * 0.9})`} />
        </g>
      ))}
    </g>
  );
}

function JarArt({ variant, id }: { variant: string; id: string }) {
  const c = JAR[variant] ?? JAR.avakaya;
  const rand = rng(variant);
  return (
    <>
      <Backdrop id={id} bg="#f4e2c6" />
      <defs>
        <linearGradient id={`glass-${id}`} x1="0" x2="1">
          <stop offset="0%" stopColor="#fff" stopOpacity="0.55" />
          <stop offset="18%" stopColor="#fff" stopOpacity="0.08" />
          <stop offset="80%" stopColor="#fff" stopOpacity="0.02" />
          <stop offset="100%" stopColor="#fff" stopOpacity="0.3" />
        </linearGradient>
        <linearGradient id={`fill-${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={c} stopOpacity="0.85" />
          <stop offset="100%" stopColor={c} />
        </linearGradient>
        <linearGradient id={`lid-${id}`} x1="0" x2="1">
          <stop offset="0%" stopColor="#8a6220" />
          <stop offset="45%" stopColor="#f0d38a" />
          <stop offset="100%" stopColor="#8a6220" />
        </linearGradient>
      </defs>
      <ellipse cx="200" cy="336" rx="130" ry="18" fill="#2e1a10" opacity="0.2" filter={`url(#soft-${id})`} />
      {/* jar */}
      <rect x="120" y="120" width="160" height="210" rx="34" fill={`url(#fill-${id})`} />
      {Array.from({ length: 40 }).map((_, i) => (
        <circle key={i} cx={132 + rand() * 136} cy={150 + rand() * 170} r={3 + rand() * 7} fill="#000" opacity={0.08 + rand() * 0.12} />
      ))}
      {variant === "garlic" &&
        Array.from({ length: 10 }).map((_, i) => (
          <ellipse key={i} cx={140 + rand() * 120} cy={160 + rand() * 150} rx="9" ry="6" fill="#f4ead2" opacity="0.85" />
        ))}
      {variant === "lemon" &&
        Array.from({ length: 8 }).map((_, i) => (
          <circle key={i} cx={145 + rand() * 110} cy={170 + rand() * 140} r="11" fill="#f2c94c" stroke="#b88512" strokeWidth="2" />
        ))}
      <rect x="120" y="138" width="160" height="10" fill="#f6c25a" opacity="0.35" />
      <rect x="120" y="120" width="160" height="210" rx="34" fill={`url(#glass-${id})`} />
      <rect x="120" y="120" width="160" height="210" rx="34" fill="none" stroke="#fff" strokeOpacity="0.5" strokeWidth="2" />
      {/* lid */}
      <rect x="128" y="88" width="144" height="40" rx="10" fill={`url(#lid-${id})`} />
      <rect x="128" y="112" width="144" height="6" fill="#6d4b14" opacity="0.4" />
      {/* label */}
      <rect x="138" y="196" width="124" height="78" rx="8" fill="#fbf3e2" />
      <rect x="144" y="202" width="112" height="66" rx="5" fill="none" stroke="#b08439" strokeWidth="1.2" />
      <circle cx="200" cy="224" r="9" fill="none" stroke="#b5311a" strokeWidth="1.5" />
      <circle cx="200" cy="224" r="3" fill="#e3891f" />
      <rect x="166" y="242" width="68" height="4" rx="2" fill="#4a2c1c" opacity="0.7" />
      <rect x="178" y="252" width="44" height="3" rx="1.5" fill="#4a2c1c" opacity="0.35" />
      {/* small bowl */}
      <ellipse cx="318" cy="318" rx="52" ry="16" fill="#2e1a10" opacity="0.18" />
      <path d="M 268 300 Q 318 350 368 300 Z" fill="#c99a43" />
      <ellipse cx="318" cy="300" rx="50" ry="12" fill={c} />
      <ellipse cx="310" cy="297" rx="20" ry="4" fill="#fff" opacity="0.18" />
      {/* chillies */}
      <path d="M 52 318 q 40 -30 86 -6" stroke="#b5221a" strokeWidth="10" fill="none" strokeLinecap="round" />
      <path d="M 136 312 l 10 -6" stroke="#3f6b2a" strokeWidth="5" strokeLinecap="round" />
      <path d="M 60 338 q 36 -18 74 2" stroke="#c9301e" strokeWidth="9" fill="none" strokeLinecap="round" />
    </>
  );
}

function PowderArt({ variant, id }: { variant: string; id: string }) {
  const c = POWDER[variant] ?? "#a8471e";
  const rand = rng(variant);
  return (
    <>
      <Backdrop id={id} bg="#f4e4ca" />
      <defs>
        <radialGradient id={`mound-${id}`} cx="45%" cy="25%" r="80%">
          <stop offset="0%" stopColor="#fff" stopOpacity="0.25" />
          <stop offset="40%" stopColor={c} />
          <stop offset="100%" stopColor="#2e1a10" stopOpacity="0.35" />
        </radialGradient>
      </defs>
      <BrassPlate id={id} cy={290} rx={150} ry={50} />
      {/* bowl */}
      <path d="M 92 236 Q 200 360 308 236 Z" fill="#9b7026" />
      <path d="M 92 236 Q 200 340 308 236 Z" fill="#d6ae5b" />
      <ellipse cx="200" cy="236" rx="108" ry="28" fill="#b98b37" />
      <path d="M 104 236 Q 200 120 296 236 Z" fill={`url(#mound-${id})`} />
      {Array.from({ length: 90 }).map((_, i) => {
        const x = 115 + rand() * 170;
        const top = 236 - (1 - Math.abs(x - 200) / 92) * 100;
        const y = top + rand() * (236 - top);
        return <circle key={i} cx={x} cy={y} r={0.8 + rand() * 1.6} fill={rand() > 0.5 ? "#2e1a10" : "#fff3d6"} opacity="0.35" />;
      })}
      <ellipse cx="200" cy="236" rx="108" ry="28" fill="none" stroke="#f3d68c" strokeWidth="2" opacity="0.6" />
      {/* spoon */}
      <path d="M 300 170 L 360 118" stroke="#c99a43" strokeWidth="7" strokeLinecap="round" />
      <ellipse cx="292" cy="178" rx="18" ry="11" fill="#d6ae5b" transform="rotate(-40 292 178)" />
      <ellipse cx="292" cy="178" rx="13" ry="7" fill={c} transform="rotate(-40 292 178)" />
      <path d="M 50 318 q 32 -22 70 -4" stroke="#b5221a" strokeWidth="9" fill="none" strokeLinecap="round" />
      <CurryLeaves x={74} y={122} />
    </>
  );
}

function PouchArt({ variant, id }: { variant: string; id: string }) {
  const accent = variant === "pulihora" ? "#d8a020" : "#e8d7aa";
  return (
    <>
      <Backdrop id={id} bg="#f3e5cb" />
      <defs>
        <linearGradient id={`kraft-${id}`} x1="0" x2="1">
          <stop offset="0%" stopColor="#a87a48" />
          <stop offset="35%" stopColor="#c99d68" />
          <stop offset="100%" stopColor="#9d6f3e" />
        </linearGradient>
      </defs>
      <ellipse cx="200" cy="344" rx="110" ry="14" fill="#2e1a10" opacity="0.2" filter={`url(#soft-${id})`} />
      <path d="M 120 90 L 280 90 L 292 336 Q 200 350 108 336 Z" fill={`url(#kraft-${id})`} />
      <rect x="120" y="90" width="160" height="14" fill="#7e5528" />
      <rect x="140" y="160" width="120" height="120" rx="10" fill="#fbf3e2" />
      <circle cx="200" cy="200" r="22" fill={accent} />
      <circle cx="200" cy="200" r="22" fill="none" stroke="#b08439" strokeWidth="1.5" />
      <rect x="160" y="236" width="80" height="5" rx="2" fill="#4a2c1c" opacity="0.7" />
      <rect x="172" y="250" width="56" height="4" rx="2" fill="#4a2c1c" opacity="0.35" />
      <CurryLeaves x={330} y={290} />
    </>
  );
}

export function ArtSvg({ art, title, className }: { art: string | null; title?: string; className?: string }) {
  const [kind, variant = ""] = (art ?? "mix:mixture").split(":");
  const id = idOf(art ?? "mix");
  let body: ReactNode;
  switch (kind) {
    case "laddu":
      body = <LadduArt variant={variant} id={id} />;
      break;
    case "jar":
      body = <JarArt variant={variant} id={id} />;
      break;
    case "powder":
      body = <PowderArt variant={variant} id={id} />;
      break;
    case "pouch":
      body = <PouchArt variant={variant} id={id} />;
      break;
    default:
      body = <SnackArt kind={kind} variant={variant} id={id} />;
  }
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400" className={className} role="img" aria-label={title ?? "Product illustration"} preserveAspectRatio="xMidYMid slice">
      {body}
    </svg>
  );
}

export function HeroSvg({ className }: { className?: string }) {
  const id = "hero";
  const p = LADDU.boondi;
  const n = LADDU.nuvvula;
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400" className={className} role="img" aria-label="A brass plate piled high with golden boondi laddus, sesame laddus and marigolds">
      <defs>
        <radialGradient id={`ld-${id}`} cx="38%" cy="32%" r="75%">
          <stop offset="0%" stopColor={p.light} />
          <stop offset="55%" stopColor={p.base} />
          <stop offset="100%" stopColor={p.dark} />
        </radialGradient>
        <radialGradient id={`ld-${id}n`} cx="38%" cy="32%" r="75%">
          <stop offset="0%" stopColor={n.light} />
          <stop offset="55%" stopColor={n.base} />
          <stop offset="100%" stopColor={n.dark} />
        </radialGradient>
        <radialGradient id={`ldShade-${id}`} cx="35%" cy="30%" r="80%">
          <stop offset="60%" stopColor="#000" stopOpacity="0" />
          <stop offset="100%" stopColor="#2e1a10" stopOpacity="0.35" />
        </radialGradient>
        <radialGradient id={`ldShade-${id}n`} cx="35%" cy="30%" r="80%">
          <stop offset="60%" stopColor="#000" stopOpacity="0" />
          <stop offset="100%" stopColor="#2e1a10" stopOpacity="0.35" />
        </radialGradient>
        <radialGradient id={`plate-${id}`} cx="50%" cy="35%" r="70%">
          <stop offset="0%" stopColor="#f3d68c" />
          <stop offset="55%" stopColor="#c99a43" />
          <stop offset="100%" stopColor="#8a6220" />
        </radialGradient>
        <radialGradient id={`plateIn-${id}`} cx="50%" cy="40%" r="65%">
          <stop offset="0%" stopColor="#f8e3a6" />
          <stop offset="100%" stopColor="#c69a48" />
        </radialGradient>
        <filter id={`soft-${id}`} x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="8" />
        </filter>
        <radialGradient id="flame" cx="50%" cy="70%" r="60%">
          <stop offset="0%" stopColor="#fff6c2" />
          <stop offset="50%" stopColor="#ffb53b" />
          <stop offset="100%" stopColor="#e3561f" stopOpacity="0" />
        </radialGradient>
      </defs>
      <BrassPlate id={id} cy={296} rx={178} ry={60} />
      <Laddu x={140} y={236} r={50} p={n} gid={`${id}n`} kind="nuvvula" />
      <Laddu x={262} y={236} r={50} p={n} gid={`${id}n`} kind="nuvvula" />
      <Laddu x={201} y={186} r={56} p={p} gid={id} kind="boondi" />
      <Laddu x={96} y={286} r={50} p={p} gid={id} kind="boondi" />
      <Laddu x={200} y={292} r={58} p={p} gid={id} kind="boondi" />
      <Laddu x={304} y={286} r={50} p={p} gid={id} kind="boondi" />
      <Marigold x={346} y={196} s={1.05} />
      <Marigold x={54} y={206} s={0.85} />
      <Marigold x={92} y={116} s={0.6} />
      {/* diya */}
      <g transform="translate(312 92)">
        <path d="M -30 0 Q 0 30 30 0 Z" fill="#b5602a" />
        <ellipse cx="0" cy="0" rx="30" ry="7" fill="#d98a4a" />
        <ellipse cx="0" cy="-18" rx="9" ry="20" fill="url(#flame)" />
        <ellipse cx="0" cy="-12" rx="3.5" ry="8" fill="#fff8d6" />
      </g>
    </svg>
  );
}

/** Every illustration key the store can use (generated into public/art). */
export const ART_KEYS: string[] = [
  ...Object.keys(LADDU).map((k) => `laddu:${k}`),
  ...Object.keys(JAR).map((k) => `jar:${k}`),
  ...Object.keys(POWDER).map((k) => `powder:${k}`),
  "pouch:pulihora",
  "pouch:upma",
  "disc:ariselu",
  "shell:gavvalu",
  "ring:chekodilu",
  "spiral:butter",
  "spiral:jonna",
  "spiral:ragi",
  "spiral:karapusa",
  "cracker:chekkalu",
  "mix:mixture",
  "mix:boondi",
  "mix:poha",
  "mix:cornflakes",
];
