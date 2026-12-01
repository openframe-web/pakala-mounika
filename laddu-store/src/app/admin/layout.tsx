import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth";
import { logout } from "@/lib/account-actions";
import { LogoMark } from "@/components/ui/Logo";
import { brand } from "@/lib/brand";
import { AdminNav } from "./AdminNav";

export const metadata: Metadata = { title: { default: "Admin", template: `%s · ${brand.name} Admin` }, robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const user = await getSessionUser();
  if (!user) redirect("/account?next=/admin");
  if (user.role !== "admin") redirect("/account");
  return (
    <div className="min-h-dvh bg-[#f7f2e9] lg:grid lg:grid-cols-[15.5rem_1fr]">
      <aside className="border-b border-line bg-cocoa text-ivory lg:sticky lg:top-0 lg:h-dvh lg:border-b-0">
        <div className="flex items-center justify-between gap-3 px-5 py-4 lg:py-6">
          <Link href="/admin" className="flex items-center gap-2.5">
            <LogoMark className="h-8 w-8" />
            <span className="font-display text-xl">{brand.name}</span>
            <span className="rounded bg-ivory/10 px-1.5 py-0.5 text-[0.6rem] font-bold uppercase tracking-widest text-gold-soft">Admin</span>
          </Link>
        </div>
        <AdminNav />
        <div className="hidden border-t border-ivory/10 px-5 py-4 text-xs text-ivory/60 lg:absolute lg:inset-x-0 lg:bottom-0 lg:block">
          <p className="truncate">{user.email}</p>
          <div className="mt-2 flex gap-3">
            <Link href="/" className="font-semibold text-ivory/80 hover:text-white">View store ↗</Link>
            <form action={logout}><button className="font-semibold text-ivory/80 hover:text-white">Sign out</button></form>
          </div>
        </div>
      </aside>
      <div className="min-w-0 px-4 py-6 sm:px-8 lg:py-10">{children}</div>
    </div>
  );
}
