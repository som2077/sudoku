export {};

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (
      command: "config" | "event" | "set" | "js",
      targetOrAction: string | Date,
      params?: Record<string, unknown> | string | number | boolean,
    ) => void;
  }
}
