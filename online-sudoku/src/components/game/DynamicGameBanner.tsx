"use client";

import { useState, useEffect } from "react";
import { useSudokuStore } from "@/store/useSudokuStore";

export function DynamicGameBanner() {
  const dailyDate = useSudokuStore((s) => s.dailyDate);

  const formatDisplayDate = (dateStr: string | null) => {
    if (!dateStr) return "Today";
    try {
      const [y, m, d] = dateStr.split("-").map(Number);
      const date = new Date(y, m - 1, d);
      return date.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
      });
    } catch {
      return dateStr;
    }
  };

  const displayDate = formatDisplayDate(dailyDate);

  const banners = [
    {
      title: `📅 ${displayDate}'s Daily Challenge is Live!`,
      subtitle: "Solve today's puzzle, then jump into 1 vs 1 Duel! ⚔️",
    },
    {
      title: "🌍 World's #1 Sudoku Online",
      subtitle: "Play, Duel & Dominate Solvers Worldwide",
    },
    {
      title: "⚔️ Real-Time 1 vs 1 Sudoku Battles",
      subtitle: "Warm up with today's board, then race live players!",
    },
    {
      title: "🔥 Daily Streak & Monthly Trophies",
      subtitle: "Conquer today's challenge to build your streak & rank up!",
    },
  ];

  const [currentIndex, setCurrentIndex] = useState(0);
  const [isVisible, setIsVisible] = useState(true);

  useEffect(() => {
    const interval = setInterval(() => {
      // Smooth fade out
      setIsVisible(false);

      // Switch message and fade in
      setTimeout(() => {
        setCurrentIndex((prev) => (prev + 1) % banners.length);
        setIsVisible(true);
      }, 300);
    }, 4500); // Rotates every 4.5 seconds

    return () => clearInterval(interval);
  }, [banners.length]);

  const current = banners[currentIndex];

  return (
    <div className="text-center mb-2 -mt-7 min-h-[78px] sm:min-h-[88px] flex flex-col items-center justify-center select-none">
      <div
        className={`transition-all duration-300 ease-out transform ${
          isVisible
            ? "opacity-100 translate-y-0 scale-100"
            : "opacity-0 -translate-y-1.5 scale-[0.98]"
        }`}
      >
        <h1 className="text-[22px] sm:text-[30px] font-extrabold text-white tracking-tight leading-snug drop-shadow-[0_2px_8px_rgba(15,23,42,0.35)]">
          {current.title}
        </h1>
        <p className="text-[13px] sm:text-[20px] font-bold text-white/95 mt-0.5 tracking-tight drop-shadow-[0_1px_4px_rgba(15,23,42,0.3)]">
          {current.subtitle}
        </p>
      </div>
    </div>
  );
}
