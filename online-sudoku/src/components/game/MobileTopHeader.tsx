"use client";

import React from "react";
import { useSudokuStore } from "@/store/useSudokuStore";
import { ChevronDown } from "lucide-react";

export function MobileTopHeader() {
  const difficulty = useSudokuStore((s) => s.difficulty);
  const dailyDate = useSudokuStore((s) => s.dailyDate);
  const mistakes = useSudokuStore((s) => s.mistakes);
  const timer = useSudokuStore((s) => s.timer);
  const openModal = useSudokuStore((s) => s.openModal);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  };

  const formatDisplayDate = (dateStr: string | null) => {
    if (!dateStr) return difficulty;
    try {
      const [y, m, d] = dateStr.split("-").map(Number);
      const date = new Date(y, m - 1, d);
      return date.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
      });
    } catch {
      return dateStr.slice(5);
    }
  };

  return (
    <div className="w-full flex items-center justify-between bg-black text-white rounded-[10px] border border-black/80 shadow-[0_12px_30px_rgba(0,0,0,0.22),0_2px_6px_rgba(0,0,0,0.12)] px-5 py-3 mb-2 select-none">
      {/* Left: Difficulty with Chevron */}
      <button
        type="button"
        onClick={() => openModal(dailyDate ? "daily" : "new-game")}
        className="flex items-center gap-1 text-sm sm:text-base font-bold text-white hover:text-white/80 transition cursor-pointer active:scale-95"
        title={dailyDate ? `Daily Challenge: ${dailyDate}` : "Change Difficulty"}
      >
        <span>{dailyDate ? formatDisplayDate(dailyDate) : difficulty}</span>
        <ChevronDown className="h-4 w-4 text-white/80 stroke-[2.5]" />
      </button>

      {/* Center: Mistakes */}
      <span className="text-sm sm:text-base font-bold text-white tracking-tight">
        {mistakes}/3
      </span>

      {/* Right: Time */}
      <span
        suppressHydrationWarning
        className="text-sm sm:text-base font-bold text-white tabular-nums tracking-tight"
      >
        {formatTime(timer)}
      </span>
    </div>
  );
}
