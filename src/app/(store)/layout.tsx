import { getBanners, getCategories } from "@/lib/catalog";
import { getSessionUser } from "@/lib/auth";
import { StoreProvider } from "@/components/store/StoreProvider";
import { AnnouncementBar } from "@/components/AnnouncementBar";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { CartDrawer } from "@/components/CartDrawer";
import { Toasts } from "@/components/Toasts";
import { WhatsAppFab } from "@/components/WhatsAppFab";

export const dynamic = "force-dynamic";

export default async function StoreLayout({ children }: { children: React.ReactNode }) {
  const [announcements, categories, user] = await Promise.all([getBanners("announcement"), getCategories(), getSessionUser()]);
  return (
    <StoreProvider loggedIn={Boolean(user)}>
      <a href="#main" className="sr-only z-[100] rounded-full bg-cocoa px-4 py-2 text-ivory focus:not-sr-only focus:fixed focus:left-4 focus:top-4">
        Skip to content
      </a>
      <AnnouncementBar messages={announcements.map((a) => a.title)} />
      <Header categories={categories.map((c) => ({ slug: c.slug, name: c.name, teluguName: c.teluguName, count: c.count }))} />
      <main id="main">{children}</main>
      <Footer categories={categories.map((c) => ({ slug: c.slug, name: c.name }))} />
      <CartDrawer />
      <Toasts />
      <WhatsAppFab />
    </StoreProvider>
  );
}
