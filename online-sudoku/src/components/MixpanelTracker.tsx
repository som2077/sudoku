"use client";

import { useEffect, useRef, Suspense } from "react";
import { usePathname } from "next/navigation";
import { trackEvent, timeEvent } from "@/lib/mixpanel";
import { analytics } from "@/lib/analytics";
import { getPlayerProfile, subscribePlayerProfile } from "@/lib/playerProfile";

function formatPageName(pathname: string): string {
  if (!pathname || pathname === "/") return "Home";
  return pathname
    .split("/")
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" - ");
}

function Tracker() {
  const pathname = usePathname();

  // References for route time tracking
  const currentPathRef = useRef<string | null>(null);
  const pageStartTimeRef = useRef<number>(0);
  const activeStartTimeRef = useRef<number>(0);
  const accumulatedActiveTimeRef = useRef<number>(0);
  const isTabVisibleRef = useRef<boolean>(true);

  // 1. User identification: links all actions to the player profile
  useEffect(() => {
    const syncProfile = () => {
      try {
        const profile = getPlayerProfile();
        if (profile && profile.id) {
          analytics.identifyUser(profile.id, {
            $name: profile.username,
            username: profile.username,
            country: profile.countryName,
            country_code: profile.countryCode,
            avatar_seed: profile.avatarSeed,
          });
        }
      } catch {}
    };

    syncProfile();
    const unsubscribe = subscribePlayerProfile(syncProfile);
    return () => unsubscribe();
  }, []);

  // Helper to flush time spent on the current route
  const flushTimeSpent = (path: string, isLeavingWindow = false) => {
    if (!path || pageStartTimeRef.current === 0) return;
    const now = Date.now();
    const totalDurationSeconds = Math.max(
      1,
      Math.round((now - pageStartTimeRef.current) / 1000),
    );

    // Calculate active duration (excluding time when tab was minimized or inactive)
    let activeSeconds = accumulatedActiveTimeRef.current;
    if (isTabVisibleRef.current) {
      activeSeconds += (now - activeStartTimeRef.current) / 1000;
    }
    const finalActiveDurationSeconds = Math.max(1, Math.round(activeSeconds));

    trackEvent(
      "Page Leave",
      {
        page_name: formatPageName(path),
        page_path: path,
        duration_seconds: totalDurationSeconds,
        active_duration_seconds: finalActiveDurationSeconds,
        duration_minutes: +(totalDurationSeconds / 60).toFixed(2),
        active_duration_minutes: +(finalActiveDurationSeconds / 60).toFixed(2),
        url: window.location.href,
      },
      isLeavingWindow ? { transport: "sendBeacon" } : undefined,
    );
  };

  // 2. Track page views & time spent per route
  useEffect(() => {
    if (!pathname) return;

    // If navigating from an earlier page route, flush time spent on that previous page
    if (currentPathRef.current && currentPathRef.current !== pathname) {
      flushTimeSpent(currentPathRef.current);
    }

    // Initialize timer for the current route
    currentPathRef.current = pathname;
    pageStartTimeRef.current = Date.now();
    activeStartTimeRef.current = Date.now();
    accumulatedActiveTimeRef.current = 0;
    isTabVisibleRef.current =
      typeof document !== "undefined"
        ? document.visibilityState === "visible"
        : true;

    // Start Mixpanel native duration timer
    timeEvent("Page Leave");

    // Track Page Viewed
    trackEvent("Page Viewed", {
      page_name: formatPageName(pathname),
      page_path: pathname,
      url: window.location.href,
    });
  }, [pathname]);

  // 3. Tab visibility, pagehide and beforeunload lifecycle listeners
  useEffect(() => {
    const handleVisibilityChange = () => {
      const now = Date.now();
      if (document.visibilityState === "hidden") {
        if (isTabVisibleRef.current) {
          accumulatedActiveTimeRef.current +=
            (now - activeStartTimeRef.current) / 1000;
          isTabVisibleRef.current = false;
        }
      } else if (document.visibilityState === "visible") {
        activeStartTimeRef.current = now;
        isTabVisibleRef.current = true;
      }
    };

    const handleUnload = () => {
      if (currentPathRef.current) {
        flushTimeSpent(currentPathRef.current, true);
      }
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);
    window.addEventListener("pagehide", handleUnload);
    window.addEventListener("beforeunload", handleUnload);

    return () => {
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      window.removeEventListener("pagehide", handleUnload);
      window.removeEventListener("beforeunload", handleUnload);

      if (currentPathRef.current) {
        flushTimeSpent(currentPathRef.current);
      }
    };
  }, []);

  return null;
}

export default function MixpanelTracker() {
  return (
    <Suspense fallback={null}>
      <Tracker />
    </Suspense>
  );
}
