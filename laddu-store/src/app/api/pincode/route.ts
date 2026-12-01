import { NextResponse } from "next/server";
import { getShippingSettings } from "@/lib/catalog";
import { deliveryWindow, isValidPincode, shippingQuote } from "@/lib/shipping";

export async function GET(req: Request) {
  const pin = new URL(req.url).searchParams.get("pin")?.trim() ?? "";
  if (!isValidPincode(pin)) return NextResponse.json({ ok: false, error: "Please enter a valid 6-digit PIN code." }, { status: 400 });
  const s = await getShippingSettings();
  const q = shippingQuote(pin, 0, s);
  return NextResponse.json({
    ok: true,
    pin,
    region: q.region,
    zone: q.zone,
    fee: s.zones[q.zone],
    freeAbove: s.freeAbove,
    minDays: q.minDays,
    maxDays: q.maxDays,
    window: deliveryWindow(q.minDays, q.maxDays),
  });
}
