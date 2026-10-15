import mixpanel from "mixpanel-browser";

const rawToken = (process.env.NEXT_PUBLIC_MIXPANEL_TOKEN || "").trim();

export const isMixpanelConfigured = Boolean(
  rawToken &&
  !rawToken.toLowerCase().includes("your_") &&
  !rawToken.toLowerCase().includes("here") &&
  rawToken.length >= 10,
);

// Client-side initialization
if (typeof window !== "undefined") {
  // Clean up any stale mutex locks or dummy queues from localStorage
  try {
    if (typeof localStorage !== "undefined") {
      for (let i = localStorage.length - 1; i >= 0; i--) {
        const key = localStorage.key(i);
        if (
          key &&
          (key.toLowerCase().includes("your_mixpanel") ||
            key.toLowerCase().includes("your_project") ||
            key.toLowerCase().includes("token_here"))
        ) {
          localStorage.removeItem(key);
        }
      }
    }
  } catch {}

  // Only initialize if a valid real token is configured
  if (isMixpanelConfigured && rawToken) {
    try {
      mixpanel.init(rawToken, {
        debug: process.env.NODE_ENV !== "production",
        track_pageview: false, // Handled explicitly in MixpanelTracker
        persistence: "localStorage",
        ignore_dnt: true,
      });
    } catch (err) {
      if (process.env.NODE_ENV !== "production") {
        console.warn("[Mixpanel] Initialization failed:", err);
      }
    }
  }
}

// Events ka time measure karne ke liye helper function (Mixpanel duration)
export const timeEvent = (eventName: string) => {
  if (typeof window !== "undefined" && isMixpanelConfigured) {
    try {
      mixpanel.time_event(eventName);
    } catch {}
  }
};

// Events track karne ke liye helper function
export const trackEvent = (
  eventName: string,
  properties?: Record<string, unknown>,
  options?: { transport?: "sendBeacon" | "xhr" },
) => {
  if (typeof window !== "undefined" && isMixpanelConfigured) {
    try {
      if (options?.transport) {
        mixpanel.track(eventName, properties, { transport: options.transport });
      } else {
        mixpanel.track(eventName, properties);
      }
    } catch (err) {
      if (process.env.NODE_ENV !== "production") {
        console.warn(`[Mixpanel] Track failed for "${eventName}":`, err);
      }
    }
  }
};

// Jab user login/signup kare, toh usko identify karne ke liye
export const identifyUser = (
  userId: string,
  userTraits?: Record<string, unknown>,
) => {
  if (typeof window !== "undefined" && isMixpanelConfigured) {
    try {
      mixpanel.identify(userId);
      if (userTraits) {
        mixpanel.people.set(userTraits);
      }
    } catch (err) {
      if (process.env.NODE_ENV !== "production") {
        console.warn(`[Mixpanel] Identify failed for "${userId}":`, err);
      }
    }
  }
};

// User profile properties update karne ke liye (people.set)
export const setUserProperties = (properties: Record<string, unknown>) => {
  if (typeof window !== "undefined" && isMixpanelConfigured) {
    try {
      mixpanel.people.set(properties);
    } catch (err) {
      if (process.env.NODE_ENV !== "production") {
        console.warn("[Mixpanel] Set properties failed:", err);
      }
    }
  }
};

// User profile counters increment karne ke liye (people.increment)
export const incrementUserProperties = (properties: Record<string, number>) => {
  if (typeof window !== "undefined" && isMixpanelConfigured) {
    try {
      mixpanel.people.increment(properties);
    } catch (err) {
      if (process.env.NODE_ENV !== "production") {
        console.warn("[Mixpanel] Increment failed:", err);
      }
    }
  }
};

export default mixpanel;
