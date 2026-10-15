/**
 * Google Analytics 4 (GA4) Integration Helper
 * Safely manages Measurement ID, custom events, pageviews, and user properties.
 */

export const GA_MEASUREMENT_ID = (
  process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID ||
  process.env.NEXT_PUBLIC_GA_ID ||
  process.env.NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID ||
  "G-WR1HB6NYG0"
).trim();

export const isGAConfigured = Boolean(
  GA_MEASUREMENT_ID &&
  GA_MEASUREMENT_ID.startsWith("G-") &&
  !GA_MEASUREMENT_ID.toLowerCase().includes("your_") &&
  !GA_MEASUREMENT_ID.toLowerCase().includes("here"),
);

/**
 * Tracks route / pageview changes in Google Analytics
 */
export function pageview(url: string, title?: string): void {
  if (typeof window === "undefined" || !isGAConfigured) return;

  try {
    if (typeof window.gtag === "function") {
      window.gtag("config", GA_MEASUREMENT_ID, {
        page_path: url,
        page_title:
          title ||
          (typeof document !== "undefined" ? document.title : undefined),
      });
    }
  } catch (err) {
    if (process.env.NODE_ENV !== "production") {
      console.warn("[Google Analytics] Failed to track pageview:", err);
    }
  }
}

/**
 * Sends custom events to Google Analytics
 */
export function trackGAEvent(
  action: string,
  params?: Record<string, unknown>,
): void {
  if (typeof window === "undefined" || !isGAConfigured) return;

  try {
    if (typeof window.gtag === "function") {
      window.gtag("event", action, params);
    } else if (Array.isArray(window.dataLayer)) {
      window.dataLayer.push({
        event: action,
        ...params,
      });
    }
  } catch (err) {
    if (process.env.NODE_ENV !== "production") {
      console.warn(
        `[Google Analytics] Failed to track event "${action}":`,
        err,
      );
    }
  }
}

/**
 * Links user ID to Google Analytics session
 */
export function setGAUserId(userId: string): void {
  if (typeof window === "undefined" || !isGAConfigured) return;

  try {
    if (typeof window.gtag === "function") {
      window.gtag("config", GA_MEASUREMENT_ID, {
        user_id: userId,
      });
    }
  } catch (err) {
    if (process.env.NODE_ENV !== "production") {
      console.warn("[Google Analytics] Failed to set user_id:", err);
    }
  }
}

/**
 * Sets user properties in Google Analytics
 */
export function setGAUserProperties(properties: Record<string, unknown>): void {
  if (typeof window === "undefined" || !isGAConfigured) return;

  try {
    if (typeof window.gtag === "function") {
      window.gtag("set", "user_properties", properties);
    }
  } catch (err) {
    if (process.env.NODE_ENV !== "production") {
      console.warn("[Google Analytics] Failed to set user_properties:", err);
    }
  }
}
