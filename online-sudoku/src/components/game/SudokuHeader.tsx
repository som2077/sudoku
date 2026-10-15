"use client";

import { useSudokuStore } from "@/store/useSudokuStore";
import {
  Calendar,
  Zap,
  Heart,
  Trophy,
} from "lucide-react";

export function SudokuHeader() {
  const {
    difficulty,
    dailyDate,
    mistakes,
    score,
    timer,
    settings,
    openModal,
  } = useSudokuStore();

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
    <header className="w-full text-white select-none bg-[#344861] px-4 py-2.5 sm:px-6 sm:py-3 border-x-[2.5px] border-t-[2.5px] border-[#344861] rounded-t-[10px]">
      <div className="mx-auto flex w-full items-center justify-between">
        {/* Date or Difficulty */}
        <button
          onClick={() => openModal(dailyDate ? "daily" : "new-game")}
          className="flex items-center gap-1.5 sm:gap-2 hover:opacity-80 transition cursor-pointer whitespace-nowrap active:scale-95 text-[13px] sm:text-sm font-medium text-white"
          title={
            dailyDate
              ? `Daily Challenge: ${dailyDate}`
              : `Difficulty: ${difficulty}`
          }
        >
          {dailyDate ? (
            <Calendar className="h-4 w-4 text-white shrink-0" />
          ) : (
            <Zap className="h-4 w-4 text-white shrink-0 fill-white" />
          )}
          <span
            suppressHydrationWarning
            className="font-medium text-white whitespace-nowrap"
          >
            {formatDisplayDate(dailyDate)}
          </span>
        </button>

        <div className="h-4 w-px bg-white/20 shrink-0" />

        {/* Mistakes / Lives */}
        <div
          className="flex items-center gap-1.5 sm:gap-2 whitespace-nowrap text-[13px] sm:text-sm font-medium text-white"
          title={`Mistakes: ${mistakes}/3`}
        >
          <Heart className="h-4 w-4 fill-white text-white shrink-0" />
          <span
            suppressHydrationWarning
            className="font-medium text-white whitespace-nowrap tabular-nums"
          >
            {mistakes} / 3
          </span>
        </div>

        <div className="h-4 w-px bg-white/20 shrink-0" />

        {/* Score / Points */}
        <div
          className="flex items-center gap-1.5 sm:gap-2 whitespace-nowrap text-[13px] sm:text-sm font-medium text-white"
          title={`Score: ${score}`}
        >
          <Trophy className="h-4 w-4 text-white shrink-0" />
          <span
            suppressHydrationWarning
            className="font-medium text-white tabular-nums whitespace-nowrap"
          >
            {score}
          </span>
        </div>

        {/* Timer */}
        {settings.timerVisible && (
          <>
            <div className="h-4 w-px bg-white/20 shrink-0" />
            <div
              className="flex items-center gap-1.5 sm:gap-2 font-medium text-white whitespace-nowrap text-[13px] sm:text-sm tabular-nums"
              title="Timer"
            >
              <span suppressHydrationWarning>{formatTime(timer)}</span>
            </div>
          </>
        )}
      </div>
    </header>
  );
}
