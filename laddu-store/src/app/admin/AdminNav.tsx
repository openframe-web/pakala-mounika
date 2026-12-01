"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BarChart3, Boxes, FolderTree, Image as ImageIcon, LayoutDashboard, Mail, MessageSquareQuote, Settings, ShoppingCart, TicketPercent, Users } from "lucide-react";

const NAV = [
  { href: "/admin", label: "Dashboard", Icon: LayoutDashboard },
  { href: "/admin/orders", label: "Orders", Icon: ShoppingCart },
  { href: "/admin/products", label: "Products", Icon: Boxes },
  { href: "/admin/categories", label: "Categories", Icon: FolderTree },
  { href: "/admin/customers", label: "Customers", Icon: Users },
  { href: "/admin/coupons", label: "Coupons", Icon: TicketPercent },
  { href: "/admin/reviews", label: "Reviews", Icon: MessageSquareQuote },
  { href: "/admin/banners", label: "Banners", Icon: ImageIcon },
  { href: "/admin/reports", label: "Reports", Icon: BarChart3 },
  { href: "/admin/emails", label: "Emails", Icon: Mail },
  { href: "/admin/settings", label: "Settings", Icon: Settings },
];

export function AdminNav() {
  const path = usePathname();
  return (
    <nav className="no-scrollbar flex gap-1 overflow-x-auto px-3 pb-3 lg:flex-col lg:overflow-visible lg:pb-0" aria-label="Admin">
      {NAV.map(({ href, label, Icon }) => {
        const active = href === "/admin" ? path === "/admin" : path.startsWith(href);
        return (
          <Link
            key={href}
            href={href}
            className={`flex shrink-0 items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition ${active ? "bg-ivory/12 text-white" : "text-ivory/65 hover:bg-ivory/5 hover:text-white"}`}
          >
            <Icon className="h-4 w-4" /> {label}
          </Link>
        );
      })}
    </nav>
  );
}
