"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";

export type CartLine = {
  variantId: number;
  qty: number;
  options?: { garlic?: "with" | "without"; packing?: "pouch" | "jar" };
  // display hints only; prices are always recalculated on the server
  name?: string;
  slug?: string;
  variantLabel?: string;
  art?: string | null;
  image?: string | null;
  unitPrice?: number;
};

type Toast = { id: number; message: string; action?: { label: string; onClick: () => void } };

type StoreCtx = {
  lines: CartLine[];
  count: number;
  ready: boolean;
  add: (line: CartLine) => void;
  setQty: (key: string, qty: number) => void;
  remove: (key: string) => void;
  clear: () => void;
  replace: (lines: CartLine[]) => void;
  drawerOpen: boolean;
  openDrawer: () => void;
  closeDrawer: () => void;
  coupon: string;
  setCoupon: (c: string) => void;
  pincode: string;
  setPincode: (p: string) => void;
  wishlist: number[];
  toggleWishlist: (productId: number, name?: string) => void;
  toast: (message: string, action?: Toast["action"]) => void;
  toasts: Toast[];
  dismissToast: (id: number) => void;
  loggedIn: boolean;
};

const Ctx = createContext<StoreCtx | null>(null);

export const lineKey = (l: Pick<CartLine, "variantId" | "options">) =>
  `${l.variantId}|${l.options?.garlic ?? ""}|${l.options?.packing ?? ""}`;

function readLS<T>(key: string, fallback: T): T {
  try {
    const v = localStorage.getItem(key);
    return v ? (JSON.parse(v) as T) : fallback;
  } catch {
    return fallback;
  }
}
function writeLS(key: string, v: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(v));
  } catch {
    /* storage unavailable */
  }
}

export function StoreProvider({ children, loggedIn }: { children: React.ReactNode; loggedIn: boolean }) {
  const [lines, setLines] = useState<CartLine[]>([]);
  const [ready, setReady] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [coupon, setCouponState] = useState("");
  const [pincode, setPincodeState] = useState("");
  const [wishlist, setWishlist] = useState<number[]>([]);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const toastId = useRef(0);

  // Hydrate from localStorage after mount (server HTML has an empty cart).
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setLines(readLS<CartLine[]>("cart:v1", []));
    setCouponState(readLS<string>("cart:coupon", ""));
    setPincodeState(readLS<string>("cart:pincode", ""));
    const local = readLS<number[]>("wishlist:v1", []);
    setWishlist(local);
    setReady(true);
    if (loggedIn) {
      fetch("/api/wishlist", { method: local.length ? "POST" : "GET", body: local.length ? JSON.stringify({ merge: local }) : undefined })
        .then((r) => (r.ok ? r.json() : null))
        .then((d) => {
          if (d?.ids) {
            setWishlist(d.ids);
            writeLS("wishlist:v1", d.ids);
          }
        })
        .catch(() => {});
    }
  }, [loggedIn]);

  useEffect(() => {
    if (ready) writeLS("cart:v1", lines);
  }, [lines, ready]);

  const toast = useCallback((message: string, action?: Toast["action"]) => {
    const id = ++toastId.current;
    setToasts((t) => [...t.slice(-2), { id, message, action }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 4200);
  }, []);

  const add = useCallback((line: CartLine) => {
    setLines((prev) => {
      const k = lineKey(line);
      const existing = prev.find((l) => lineKey(l) === k);
      if (existing) return prev.map((l) => (lineKey(l) === k ? { ...l, ...line, qty: Math.min(50, l.qty + line.qty) } : l));
      return [...prev, line];
    });
  }, []);

  const setQty = useCallback((key: string, qty: number) => {
    setLines((prev) => (qty <= 0 ? prev.filter((l) => lineKey(l) !== key) : prev.map((l) => (lineKey(l) === key ? { ...l, qty: Math.min(50, qty) } : l))));
  }, []);

  const remove = useCallback((key: string) => setLines((prev) => prev.filter((l) => lineKey(l) !== key)), []);
  const clear = useCallback(() => setLines([]), []);
  const replace = useCallback((l: CartLine[]) => setLines(l), []);

  const setCoupon = useCallback((c: string) => {
    setCouponState(c);
    writeLS("cart:coupon", c);
  }, []);
  const setPincode = useCallback((p: string) => {
    setPincodeState(p);
    writeLS("cart:pincode", p);
  }, []);

  const toggleWishlist = useCallback(
    (productId: number, name?: string) => {
      setWishlist((prev) => {
        const has = prev.includes(productId);
        const next = has ? prev.filter((x) => x !== productId) : [...prev, productId];
        writeLS("wishlist:v1", next);
        if (loggedIn)
          fetch("/api/wishlist", { method: has ? "DELETE" : "PUT", body: JSON.stringify({ productId }) }).catch(() => {});
        toast(has ? `Removed${name ? ` ${name}` : ""} from your wishlist` : `Saved${name ? ` ${name}` : ""} to your wishlist`);
        return next;
      });
    },
    [loggedIn, toast],
  );

  const value = useMemo<StoreCtx>(
    () => ({
      lines,
      count: lines.reduce((s, l) => s + l.qty, 0),
      ready,
      add,
      setQty,
      remove,
      clear,
      replace,
      drawerOpen,
      openDrawer: () => setDrawerOpen(true),
      closeDrawer: () => setDrawerOpen(false),
      coupon,
      setCoupon,
      pincode,
      setPincode,
      wishlist,
      toggleWishlist,
      toast,
      toasts,
      dismissToast: (id) => setToasts((t) => t.filter((x) => x.id !== id)),
      loggedIn,
    }),
    [lines, ready, add, setQty, remove, clear, replace, drawerOpen, coupon, setCoupon, pincode, setPincode, wishlist, toggleWishlist, toast, toasts, loggedIn],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useStore() {
  const c = useContext(Ctx);
  if (!c) throw new Error("useStore must be used inside StoreProvider");
  return c;
}
