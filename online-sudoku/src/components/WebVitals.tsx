"use client";

import { useReportWebVitals } from "next/web-vitals";
import { isGAConfigured } from "@/lib/gtag";

export function WebVitals() {
  useReportWebVitals((metric) => {
    if (!isGAConfigured || typeof window === "undefined" || !window.gtag)
      return;

    try {
      window.gtag("event", metric.name, {
        value: Math.round(
          metric.name === "CLS" ? metric.value * 1000 : metric.value,
        ),
        event_label: metric.id,
        non_interaction: true,
      });
    } catch {
      // Vitals tracking must never disrupt the application.
    }
  });

  return null;
}
