"use client";

import { useEffect, useRef, useState } from "react";

interface GoogleAdProps {
  slot?: string;
  format?: "auto" | "horizontal" | "rectangle" | "vertical";
  responsive?: boolean;
  className?: string;
  label?: string;
}

export function GoogleAd({
  slot = "1234567890",
  format = "auto",
  responsive = true,
  className = "",
  label = "Advertisement",
}: GoogleAdProps) {
  const adRef = useRef<HTMLModElement | null>(null);
  const [, setAdLoaded] = useState(false);
  const [isBlockedOrDev, setIsBlockedOrDev] = useState(false);

  const clientId =
    process.env.NEXT_PUBLIC_ADSENSE_CLIENT_ID || "ca-pub-6128782678213076";
  const isRealAdSense =
    clientId && !clientId.includes("XXXX") && process.env.NODE_ENV === "production";

  useEffect(() => {
    if (!isRealAdSense) {
      setTimeout(() => setIsBlockedOrDev(true), 0);
      return;
    }
    
    if (isBlockedOrDev) return;

    try {
      if (typeof window !== "undefined") {
        const adsbygoogle = (window as unknown as { adsbygoogle?: unknown[] })
          .adsbygoogle;
        if (adRef.current && !adRef.current.getAttribute("data-ad-status")) {
          if (Array.isArray(adsbygoogle)) {
            adsbygoogle.push({});
            setTimeout(() => setAdLoaded(true), 0);
          }
        }
      }
    } catch (e) {
      console.warn("Google AdSense push ignored:", e);
      setTimeout(() => setIsBlockedOrDev(true), 0);
    }
  }, [isRealAdSense, isBlockedOrDev]);

  // Clean responsive heights based on format
  const formatHeight =
    format === "horizontal"
      ? "min-h-[60px] sm:min-h-[90px]"
      : format === "rectangle"
      ? "min-h-[250px]"
      : "min-h-[90px]";

  return (
    <div
      className={`w-full flex flex-col items-center justify-center my-4 overflow-hidden select-none ${className}`}
    >
      {/* Google-compliant micro label */}
      <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">
        {label}
      </span>

      <div
        className={`w-full max-w-full flex items-center justify-center rounded-2xl border border-dashed border-slate-200/90 bg-slate-50/70 p-2 sm:p-3 text-center transition-all ${formatHeight}`}
      >
        {isRealAdSense ? (
          <ins
            ref={adRef}
            className="adsbygoogle w-full block text-center"
            style={{ display: "block" }}
            data-ad-client={clientId}
            data-ad-slot={slot}
            data-ad-format={format}
            data-full-width-responsive={responsive ? "true" : "false"}
          />
        ) : (
          /* Subtle preview placeholder for development & unconfigured client IDs */
          <div className="flex flex-col items-center justify-center py-3 px-4 text-slate-400">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-500">
              <span className="inline-block w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <span>Google AdSense Slot</span>
            </div>
            <p className="text-[11px] text-slate-400 mt-0.5">
              Live ads display automatically once your AdSense Client ID is activated.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
