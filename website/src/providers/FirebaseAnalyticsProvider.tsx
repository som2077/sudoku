"use client";

import { useEffect, Suspense } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { logFirebasePageView } from "@/lib/firebaseAnalytics";

function FirebaseAnalyticsTracker() {
  const pathname = usePathname();
  const searchParams = useSearchParams();

  useEffect(() => {
    if (!pathname) return;
    const query = searchParams?.toString();
    const timeout = window.setTimeout(() => {
      logFirebasePageView(`${pathname}${query ? `?${query}` : ""}`);
    }, 3000);

    return () => window.clearTimeout(timeout);
  }, [pathname, searchParams]);

  return null;
}

/** Records SPA page views without placing analytics work on the initial render path. */
export function FirebaseAnalyticsProvider({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Suspense fallback={null}>
        <FirebaseAnalyticsTracker />
      </Suspense>
      {children}
    </>
  );
}
