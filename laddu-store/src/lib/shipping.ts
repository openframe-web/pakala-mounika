export type ShippingSettings = {
  freeAbove: number;
  zones: Record<Zone, number>;
  originPrefixes: string[];
  homeStatePrefixes: string[];
  southPrefixes: string[];
  prepDays: [number, number];
  transitDays: Record<Zone, [number, number]>;
};

export type Zone = "city" | "state" | "south" | "national";

export const DEFAULT_SHIPPING: ShippingSettings = {
  freeAbove: 1499,
  zones: { city: 50, state: 80, south: 100, national: 120 },
  originPrefixes: ["500", "501", "502"],
  homeStatePrefixes: ["50", "51", "52", "53"],
  southPrefixes: ["56", "57", "58", "59", "60", "61", "62", "63", "64", "67", "68", "69"],
  prepDays: [1, 2],
  transitDays: { city: [1, 2], state: [2, 3], south: [3, 4], national: [4, 6] },
};

// Indian postal circles by the first two digits of the PIN code.
const REGIONS: [number, number, string][] = [
  [11, 11, "Delhi"],
  [12, 13, "Haryana"],
  [14, 16, "Punjab & Chandigarh"],
  [17, 17, "Himachal Pradesh"],
  [18, 19, "Jammu & Kashmir / Ladakh"],
  [20, 28, "Uttar Pradesh & Uttarakhand"],
  [30, 34, "Rajasthan"],
  [36, 39, "Gujarat"],
  [40, 44, "Maharashtra & Goa"],
  [45, 48, "Madhya Pradesh"],
  [49, 49, "Chhattisgarh"],
  [50, 50, "Telangana"],
  [51, 53, "Andhra Pradesh"],
  [56, 59, "Karnataka"],
  [60, 64, "Tamil Nadu & Puducherry"],
  [67, 69, "Kerala & Lakshadweep"],
  [70, 74, "West Bengal & Sikkim"],
  [75, 77, "Odisha"],
  [78, 78, "Assam"],
  [79, 79, "North-East India"],
  [80, 85, "Bihar & Jharkhand"],
];

export function isValidPincode(pin: string) {
  return /^[1-9][0-9]{5}$/.test(pin);
}

export function regionFor(pin: string) {
  const two = Number(pin.slice(0, 2));
  return REGIONS.find(([a, b]) => two >= a && two <= b)?.[2] ?? null;
}

export function zoneFor(pin: string, s: ShippingSettings): Zone {
  if (s.originPrefixes.some((p) => pin.startsWith(p))) return "city";
  if (s.homeStatePrefixes.some((p) => pin.startsWith(p))) return "state";
  if (s.southPrefixes.some((p) => pin.startsWith(p))) return "south";
  return "national";
}

export function shippingQuote(pin: string, subtotalAfterDiscount: number, s: ShippingSettings) {
  const zone = zoneFor(pin, s);
  const fee = subtotalAfterDiscount >= s.freeAbove ? 0 : s.zones[zone];
  const minDays = s.prepDays[0] + s.transitDays[zone][0];
  const maxDays = s.prepDays[1] + s.transitDays[zone][1];
  return { zone, fee, minDays, maxDays, region: regionFor(pin) };
}

export function deliveryWindow(minDays: number, maxDays: number, from = new Date()) {
  const fmt = (d: Date) =>
    d.toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short", timeZone: "Asia/Kolkata" });
  const a = new Date(from.getTime() + minDays * 86400000);
  const b = new Date(from.getTime() + maxDays * 86400000);
  return `${fmt(a)} – ${fmt(b)}`;
}
