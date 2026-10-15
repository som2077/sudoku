"use client";

import { useEffect } from "react";

if (typeof window !== "undefined") {
  const origError = console.error;
  console.error = function (...args: unknown[]) {
    for (let i = 0; i < args.length; i++) {
      const arg = args[i];
      if (
        typeof arg === "string" &&
        (arg.includes("bis_skin_checked") ||
          arg.includes("Timeout waiting for mutex on __mpq_"))
      ) {
        return;
      }
    }
    return origError.apply(console, args);
  };
}

export function ExtensionFix() {
  useEffect(() => {
    try {
      const clean = (el: Element) => {
        if (el && el.removeAttribute) el.removeAttribute("bis_skin_checked");
      };

      // Clean existing nodes injected by browser extensions before hydration
      document.querySelectorAll("[bis_skin_checked]").forEach(clean);

      const observer = new MutationObserver((mutations) => {
        for (let i = 0; i < mutations.length; i++) {
          const m = mutations[i];
          if (
            m.type === "attributes" &&
            m.attributeName === "bis_skin_checked" &&
            m.target instanceof Element
          ) {
            clean(m.target);
          }
        }
      });
      observer.observe(document.documentElement, {
        attributes: true,
        subtree: true,
        attributeFilter: ["bis_skin_checked"],
      });

      // Browser extensions inject attributes during initial load.
      // Disconnecting after 3.5s saves continuous CPU cycles during Sudoku gameplay.
      const timer = setTimeout(() => {
        observer.disconnect();
      }, 3500);

      return () => {
        clearTimeout(timer);
        observer.disconnect();
      };
    } catch {
      // Ignore errors if MutationObserver is not supported
    }
  }, []);

  return null;
}
