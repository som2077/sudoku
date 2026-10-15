"use client";

import React, { useEffect, useState } from "react";
import { Mail, ArrowUpRight } from "lucide-react";

interface TocItem {
  id: string;
  label: string;
}

interface LegalTableOfContentsProps {
  items: TocItem[];
  title?: string;
  supportEmail?: string;
}

export function LegalTableOfContents({
  items,
  title = "On this page",
  supportEmail = "privacy@sudokuking.app",
}: LegalTableOfContentsProps) {
  const [activeId, setActiveId] = useState<string>(items[0]?.id || "");

  useEffect(() => {
    const handleScroll = () => {
      const scrollPosition = window.scrollY + 180;
      let currentId = items[0]?.id || "";

      for (const item of items) {
        const el = document.getElementById(item.id);
        if (el) {
          const top = el.offsetTop;
          if (scrollPosition >= top) {
            currentId = item.id;
          }
        }
      }
      setActiveId(currentId);
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener("scroll", handleScroll);
  }, [items]);

  const scrollTo = (id: string, e: React.MouseEvent) => {
    e.preventDefault();
    const el = document.getElementById(id);
    if (el) {
      const yOffset = -100;
      const y = el.getBoundingClientRect().top + window.pageYOffset + yOffset;
      window.scrollTo({ top: y, behavior: "smooth" });
      setActiveId(id);
    }
  };

  return (
    <aside className="hidden lg:block w-full">
      <div className="sticky top-28 max-h-[calc(100vh-8rem)] overflow-y-auto pr-2 flex flex-col gap-6">
        <div>
          <h3 className="text-xs font-semibold tracking-wider uppercase text-slate-400 mb-3.5">
            {title}
          </h3>
          <nav className="flex flex-col space-y-1 relative border-l border-slate-200">
            {items.map((item) => {
              const isActive = activeId === item.id;
              return (
                <a
                  key={item.id}
                  href={`#${item.id}`}
                  onClick={(e) => scrollTo(item.id, e)}
                  className={`group relative flex items-center pl-3.5 py-1.5 text-xs transition-all text-left ${
                    isActive
                      ? "text-slate-950 font-semibold border-l-2 border-slate-900 -ml-[1px]"
                      : "text-slate-500 hover:text-slate-900 hover:border-l-2 hover:border-slate-300 -ml-[1px]"
                  }`}
                >
                  <span className="leading-snug truncate">{item.label}</span>
                </a>
              );
            })}
          </nav>
        </div>

        {/* Support Callout Box */}
        <div className="rounded-2xl border border-slate-200/80 bg-slate-50/80 p-4 flex flex-col gap-2">
          <p className="text-xs font-semibold text-slate-900">
            Have questions?
          </p>
          <p className="text-[11px] text-slate-500 leading-relaxed">
            Reach out directly to our privacy officer for data requests.
          </p>
          <a
            href={`mailto:${supportEmail}`}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-900 hover:text-blue-600 transition-colors mt-1"
          >
            <Mail className="w-3.5 h-3.5 text-slate-600" />
            <span>{supportEmail}</span>
            <ArrowUpRight className="w-3 h-3 text-slate-400" />
          </a>
        </div>
      </div>
    </aside>
  );
}
