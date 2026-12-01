import type { Metadata } from "next";
import { eq } from "drizzle-orm";
import { getSessionUser } from "@/lib/auth";
import { getDb, schema } from "@/lib/db";
import { getPaymentSettings } from "@/lib/catalog";
import { demoPaymentsAllowed, razorpayConfigured } from "@/lib/payments";
import { CheckoutForm } from "./CheckoutForm";

export const metadata: Metadata = { title: "Checkout", robots: { index: false } };

export default async function CheckoutPage() {
  const user = await getSessionUser();
  const db = await getDb();
  const [addresses, account] = user
    ? await Promise.all([
        db.select().from(schema.addresses).where(eq(schema.addresses.userId, user.id)),
        db.select({ phone: schema.users.phone }).from(schema.users).where(eq(schema.users.id, user.id)),
      ])
    : [[], []];
  const pay = await getPaymentSettings();
  return (
    <CheckoutForm
      user={user ? { name: user.name, email: user.email, phone: account[0]?.phone ?? "" } : null}
      addresses={addresses.map((a) => ({ id: a.id, name: a.name, phone: a.phone, line1: a.line1, line2: a.line2 ?? "", city: a.city, state: a.state, pincode: a.pincode, isDefault: a.isDefault }))}
      cod={pay.cod}
      codFee={pay.codFee}
      gateway={razorpayConfigured() ? "razorpay" : demoPaymentsAllowed() ? "demo" : "none"}
    />
  );
}
