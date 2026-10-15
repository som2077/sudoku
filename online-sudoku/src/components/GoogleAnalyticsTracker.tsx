"use client";

import { useEffect, useRef, Suspense } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { pageview, isGAConfigured } from "@/lib/gtag";

function GATracker() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const isInitialMount = useRef(true);

  useEffect(() => {
    if (!isGAConfigured || !pathname) return;

    // GA4 config automatically fires the first pageview on initial HTML document load.
    // We skip the initial mount to prevent duplicate pageview counts.
    if (isInitialMount.current) {
      isInitialMount.current = false;
      return;
    }

    const query = searchParams?.toString();
    const url = query ? `${pathname}?${query}` : pathname;

    pageview(url, typeof document !== "undefined" ? document.title : undefined);
  }, [pathname, searchParams]);

  return null;
}

export default function GoogleAnalyticsTracker() {
  return (
    <Suspense fallback={null}>
      <GATracker />
    </Suspense>
  );
}
