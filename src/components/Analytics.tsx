"use client";

import Script from "next/script";
import { usePathname, useSearchParams } from "next/navigation";
import { Suspense, useEffect } from "react";

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
    dataLayer?: unknown[];
  }
}

/** Sends a GA4 event (no-op when GA isn't configured). */
export function track(event: string, params: Record<string, unknown> = {}) {
  if (typeof window !== "undefined" && window.gtag) window.gtag("event", event, params);
}

function PageViews({ id }: { id: string }) {
  const pathname = usePathname();
  const search = useSearchParams();
  useEffect(() => {
    window.gtag?.("config", id, { page_path: pathname + (search.toString() ? `?${search}` : "") });
  }, [pathname, search, id]);
  return null;
}

export function Analytics({ id }: { id: string }) {
  if (!id) return null;
  return (
    <>
      <Script src={`https://www.googletagmanager.com/gtag/js?id=${id}`} strategy="afterInteractive" />
      <Script id="ga-init" strategy="afterInteractive">
        {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}window.gtag=gtag;gtag('js',new Date());gtag('config','${id}',{send_page_view:false});`}
      </Script>
      <Suspense fallback={null}>
        <PageViews id={id} />
      </Suspense>
    </>
  );
}
