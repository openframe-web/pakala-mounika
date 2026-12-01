import { NextResponse } from "next/server";
import { z } from "zod";
import { buildQuote, cartLineSchema } from "@/lib/pricing";

const body = z.object({
  lines: z.array(cartLineSchema).max(60),
  couponCode: z.string().max(40).nullish(),
  pincode: z.string().max(10).nullish(),
  email: z.string().max(200).nullish(),
  phone: z.string().max(20).nullish(),
});

export async function POST(req: Request) {
  const parsed = body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Invalid cart" }, { status: 400 });
  const quote = await buildQuote(parsed.data);
  return NextResponse.json(quote);
}
