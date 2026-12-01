import { NextResponse } from "next/server";
import { z } from "zod";
import { getOrderByNumber, markOrderPaid } from "@/lib/orders";
import { demoPaymentsAllowed } from "@/lib/payments";

/** Simulated gateway used only when no payment keys are configured (development / staging). */
export async function POST(req: Request) {
  if (!demoPaymentsAllowed()) return NextResponse.json({ error: "Demo payments are disabled" }, { status: 403 });
  const p = z
    .object({ number: z.string(), token: z.string(), method: z.enum(["upi", "card", "netbanking", "wallet"]) })
    .safeParse(await req.json().catch(() => null));
  if (!p.success) return NextResponse.json({ error: "Bad request" }, { status: 400 });
  const data = await getOrderByNumber(p.data.number);
  if (!data || data.order.accessToken !== p.data.token) return NextResponse.json({ error: "Order not found" }, { status: 404 });
  if (data.order.paymentProvider !== "demo") return NextResponse.json({ error: "Not a demo order" }, { status: 400 });
  await markOrderPaid(data.order.id, `DEMO-${Date.now()}`, p.data.method);
  return NextResponse.json({ ok: true });
}
