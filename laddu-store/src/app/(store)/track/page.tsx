import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getOrderByNumber } from "@/lib/orders";
import { rateLimit } from "@/lib/ratelimit";

export const metadata: Metadata = { title: "Track your order", description: "Check the status of your order with your order number and mobile number." };

async function track(formData: FormData) {
  "use server";
  const number = String(formData.get("number") ?? "").trim().toUpperCase();
  const contact = String(formData.get("contact") ?? "").trim().toLowerCase();
  if (!(await rateLimit("track", 15, 10 * 60 * 1000))) redirect("/track?e=limit");
  const data = number ? await getOrderByNumber(number.startsWith("MD-") ? number : `MD-${number}`) : null;
  const o = data?.order;
  const phone = contact.replace(/\D/g, "").slice(-10);
  if (!o || !(o.email === contact || (phone.length === 10 && o.phone === phone))) redirect("/track?e=1");
  redirect(`/orders/${o.number}?t=${o.accessToken}`);
}

export default async function TrackPage({ searchParams }: { searchParams: Promise<{ e?: string }> }) {
  const { e } = await searchParams;
  return (
    <div className="container-x grid min-h-[60vh] place-items-center py-16">
      <div className="w-full max-w-md">
        <p className="eyebrow text-center">Order tracking</p>
        <h1 className="mt-3 text-center text-[2.6rem]">Where&apos;s my order?</h1>
        <p className="mt-3 text-center text-brown-soft">Enter your order number (it&apos;s in your confirmation email) and the mobile number or email you ordered with.</p>
        <form action={track} className="card mt-8 space-y-4 p-6">
          <div>
            <label className="label" htmlFor="number">Order number</label>
            <input id="number" name="number" required placeholder="MD-XXXXXX" className="input uppercase" />
          </div>
          <div>
            <label className="label" htmlFor="contact">Mobile number or email</label>
            <input id="contact" name="contact" required className="input" />
          </div>
          {e && <p role="alert" className="text-sm text-chilli">{e === "limit" ? "Too many attempts. Please wait a few minutes." : "We couldn't find an order with those details. Please check and try again."}</p>}
          <button className="btn btn-primary w-full">Track order</button>
        </form>
      </div>
    </div>
  );
}
