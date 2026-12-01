"use client";

import { useState } from "react";
import { Plus, Trash2 } from "lucide-react";

type V = { id?: number; key: string; label: string; price: number | ""; compareAt: number | null | ""; stock: number | ""; sku: string | null };

export function VariantsEditor({ initial }: { initial: Omit<V, "key">[] }) {
  const [rows, setRows] = useState<V[]>(
    initial.length ? initial.map((v, i) => ({ ...v, key: `e${i}` })) : [{ key: "n0", label: "250 g", price: "", compareAt: "", stock: 50, sku: "" }],
  );
  const update = (k: string, patch: Partial<V>) => setRows((r) => r.map((x) => (x.key === k ? { ...x, ...patch } : x)));
  return (
    <div>
      <div className="hidden grid-cols-[1.2fr_1fr_1fr_0.8fr_1.2fr_2rem] gap-2 px-1 text-xs font-bold uppercase tracking-wider text-muted sm:grid">
        <span>Size</span><span>Price ₹</span><span>MRP ₹</span><span>Stock</span><span>SKU</span><span />
      </div>
      <ul className="mt-2 space-y-3 sm:space-y-2">
        {rows.map((v) => (
          <li key={v.key} className="grid grid-cols-2 gap-2 rounded-xl bg-cream/60 p-2 sm:grid-cols-[1.2fr_1fr_1fr_0.8fr_1.2fr_2rem] sm:bg-transparent sm:p-0">
            {v.id && <input type="hidden" name={`variant.${v.key}.id`} value={v.id} />}
            <input name={`variant.${v.key}.label`} value={v.label} onChange={(e) => update(v.key, { label: e.target.value })} placeholder="e.g. 500 g" className="input h-10 min-h-10" aria-label="Size" required />
            <input name={`variant.${v.key}.price`} type="number" min={0} value={v.price} onChange={(e) => update(v.key, { price: e.target.value === "" ? "" : Number(e.target.value) })} className="input h-10 min-h-10" aria-label="Price" required />
            <input name={`variant.${v.key}.compareAt`} type="number" min={0} value={v.compareAt ?? ""} onChange={(e) => update(v.key, { compareAt: e.target.value === "" ? "" : Number(e.target.value) })} placeholder="optional" className="input h-10 min-h-10" aria-label="Compare-at price" />
            <input name={`variant.${v.key}.stock`} type="number" min={0} value={v.stock} onChange={(e) => update(v.key, { stock: e.target.value === "" ? "" : Number(e.target.value) })} className="input h-10 min-h-10" aria-label="Stock" />
            <input name={`variant.${v.key}.sku`} value={v.sku ?? ""} onChange={(e) => update(v.key, { sku: e.target.value })} className="input h-10 min-h-10" aria-label="SKU" />
            <button type="button" onClick={() => setRows((r) => r.filter((x) => x.key !== v.key))} className="grid h-10 w-10 place-items-center rounded-full text-muted hover:text-chilli" aria-label="Remove size">
              <Trash2 className="h-4 w-4" />
            </button>
          </li>
        ))}
      </ul>
      <button type="button" onClick={() => setRows((r) => [...r, { key: `n${Date.now()}`, label: "", price: "", compareAt: "", stock: 50, sku: "" }])} className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-saffron-deep">
        <Plus className="h-4 w-4" /> Add size
      </button>
    </div>
  );
}
