import type { Metadata } from "next";
import Link from "next/link";
import { desc, eq } from "drizzle-orm";
import { Heart, LayoutDashboard, LogOut, MapPin, Package } from "lucide-react";
import { getSessionUser } from "@/lib/auth";
import { getDb, schema } from "@/lib/db";
import { deleteAddress, logout } from "@/lib/account-actions";
import { inr } from "@/lib/brand";
import { STATUS_LABEL } from "@/lib/order-status";
import { AuthForms } from "./AuthForms";

export const metadata: Metadata = { title: "My account", robots: { index: false } };

export default async function AccountPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const { next } = await searchParams;
  const user = await getSessionUser();
  if (!user)
    return (
      <div className="container-x py-14 sm:py-20">
        <div className="mx-auto max-w-md text-center">
          <p className="eyebrow">Your account</p>
          <h1 className="mt-3 text-[2.6rem]">Welcome back</h1>
          <p className="mt-3 text-brown-soft">Track orders, reorder favourites and save your addresses.</p>
        </div>
        <div className="mt-8">
          <AuthForms next={next} />
        </div>
      </div>
    );

  const db = await getDb();
  const [orders, addresses] = await Promise.all([
    db.select().from(schema.orders).where(eq(schema.orders.userId, user.id)).orderBy(desc(schema.orders.createdAt)),
    db.select().from(schema.addresses).where(eq(schema.addresses.userId, user.id)),
  ]);

  return (
    <div className="container-x py-12 sm:py-16">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow">My account</p>
          <h1 className="mt-2 text-[2.6rem] leading-none">Namaste, {user.name.split(" ")[0]}</h1>
          <p className="mt-2 text-brown-soft">{user.email}</p>
        </div>
        <div className="flex gap-2">
          {user.role === "admin" && (
            <Link href="/admin" className="btn btn-primary min-h-11"><LayoutDashboard className="h-4 w-4" /> Admin</Link>
          )}
          <Link href="/wishlist" className="btn btn-outline min-h-11"><Heart className="h-4 w-4" /> Wishlist</Link>
          <form action={logout}>
            <button className="btn min-h-11 border border-line bg-white"><LogOut className="h-4 w-4" /> Sign out</button>
          </form>
        </div>
      </div>

      <div className="mt-10 grid gap-8 lg:grid-cols-[1fr_20rem]">
        <section className="card p-6 sm:p-8">
          <h2 className="flex items-center gap-2 font-display text-2xl"><Package className="h-5 w-5 text-saffron-deep" /> Order history</h2>
          {orders.length === 0 ? (
            <p className="mt-4 text-brown-soft">No orders yet. <Link href="/shop" className="font-semibold text-saffron-deep underline">Start shopping</Link></p>
          ) : (
            <ul className="mt-5 divide-y divide-line">
              {orders.map((o) => (
                <li key={o.id}>
                  <Link href={`/orders/${o.number}?t=${o.accessToken}`} className="flex flex-wrap items-center justify-between gap-2 py-4 hover:text-saffron-deep">
                    <span>
                      <b>{o.number}</b>
                      <span className="block text-sm text-muted">{o.createdAt.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}</span>
                    </span>
                    <span className={`rounded-full px-3 py-1 text-xs font-bold ${o.status === "delivered" ? "bg-leaf/10 text-leaf" : o.status === "pending_payment" || o.status === "cancelled" ? "bg-chilli/10 text-chilli" : "bg-turmeric/20 text-brown"}`}>
                      {STATUS_LABEL[o.status] ?? o.status}
                    </span>
                    <span className="font-bold">{inr(o.total)}</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>
        <section className="card h-fit p-6">
          <h2 className="flex items-center gap-2 font-display text-xl"><MapPin className="h-5 w-5 text-saffron-deep" /> Saved addresses</h2>
          {addresses.length === 0 ? (
            <p className="mt-3 text-sm text-brown-soft">Addresses you save at checkout appear here.</p>
          ) : (
            <ul className="mt-4 space-y-3">
              {addresses.map((a) => (
                <li key={a.id} className="rounded-2xl bg-cream p-4 text-sm">
                  <b>{a.name}</b>{a.isDefault && <span className="ml-2 text-xs text-leaf">Default</span>}
                  <p className="mt-1 text-brown-soft">{a.line1}{a.line2 && `, ${a.line2}`}, {a.city}, {a.state} {a.pincode}</p>
                  <form action={deleteAddress} className="mt-2">
                    <input type="hidden" name="id" value={a.id} />
                    <button className="text-xs font-semibold text-chilli underline">Remove</button>
                  </form>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
