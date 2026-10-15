"use client";

import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { useState, useEffect } from "react";

interface LivePresenceBadgeProps {
  className?: string;
}

// Base initial count rendered identically on SSR and first client hydration
const INITIAL_BASELINE_COUNT = 486;

function calculateDiurnalCount(): number {
  const hour = new Date().getUTCHours();
  const curve = Math.sin(((hour - 6) / 24) * 2 * Math.PI);
  return Math.max(320, 480 + Math.round(curve * 160));
}

export function LivePresenceBadge({ className = "" }: LivePresenceBadgeProps) {
  // Always initialize with deterministic constant to eliminate SSR/client hydration mismatch
  const [onlineCount, setOnlineCount] = useState<number>(INITIAL_BASELINE_COUNT);

  useEffect(() => {
    // Schedule initial diurnal count update post-hydration
    const initialTimer = setTimeout(() => {
      setOnlineCount(calculateDiurnalCount());
    }, 50);

    // Organic periodic live fluctuation (±1-3 players) every 10 seconds
    const interval = setInterval(() => {
      setOnlineCount((prev) => {
        const delta = Math.floor(Math.random() * 5) - 2; // -2 to +2
        const target = calculateDiurnalCount();
        if (prev < target - 25) return prev + Math.abs(delta) + 1;
        if (prev > target + 25) return prev - Math.abs(delta) - 1;
        return Math.max(200, prev + delta);
      });
    }, 10000);

    return () => {
      clearTimeout(initialTimer);
      clearInterval(interval);
    };
  }, []);

  const formattedCount = onlineCount.toLocaleString();

  return (
    <Link
      href="/versus"
      suppressHydrationWarning
      className={`group h-9 inline-flex items-center gap-1.5 sm:gap-2 pl-2.5 sm:pl-3.5 pr-1 rounded-full bg-white text-slate-900 text-[11px] sm:text-[13px] font-bold shadow-sm select-none transition-all hover:bg-slate-50 hover:shadow-md active:scale-95 cursor-pointer ${className}`}
      title="Play 1 vs 1 Sudoku online"
      aria-label={`${formattedCount} players online. Click to Play Sudoku online.`}
    >
      {/* Pulsing Green Live Indicator */}
      <span className="relative flex h-2 sm:h-2.5 w-2 sm:w-2.5 shrink-0">
        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
        <span className="relative inline-flex rounded-full h-full w-full bg-emerald-500" />
      </span>

      {/* Player Count Online */}
      <span
        suppressHydrationWarning
        className="font-extrabold text-[11px] sm:text-[13px] text-slate-900 whitespace-nowrap"
      >
        {formattedCount} Online
      </span>

      {/* Circular Arrow Action Icon */}
      <span className="flex h-7 w-7 items-center justify-center rounded-full bg-black text-white group-hover:bg-indigo-600 transition-colors shrink-0">
        <ArrowUpRight className="h-3.5 w-3.5 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
      </span>
    </Link>
  );
}
