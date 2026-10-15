"use client";

import React from "react";
import { useSudokuStore } from "@/store/useSudokuStore";
import { Play } from "lucide-react";

export function ClassicTopHeader() {
  const difficulty  = useSudokuStore((s) => s.difficulty);
  const mistakes    = useSudokuStore((s) => s.mistakes);
  const timer       = useSudokuStore((s) => s.timer);
  const status      = useSudokuStore((s) => s.status);
  const togglePause = useSudokuStore((s) => s.togglePause);
  const openModal   = useSudokuStore((s) => s.openModal);

  const formatTime = (s: number) => {
    const m = Math.floor(s / 60);
    const sec = s % 60;
    return `${m}:${sec.toString().padStart(2, "0")}`;
  };

  return (
    <div className="w-full select-none">
      {/* 3-Part Header: [ Difficulty ] [ Timer (Center) ] [ Mistakes (Right) ] */}
      <div className="w-full flex items-center justify-between bg-black text-white rounded-xl px-4 sm:px-5 py-2.5 shadow-sm tracking-tight">
        {/* Left: Difficulty (clickable to switch difficulty) */}
        <button
          type="button"
          onClick={() => openModal("new-game")}
          className="text-white/90 hover:text-white transition cursor-pointer text-sm font-medium"
        >
          {difficulty}
        </button>

        {/* Center: Large Timer */}
        <button
          type="button"
          onClick={togglePause}
          className="inline-flex items-center gap-1.5 text-white hover:text-white/90 transition cursor-pointer font-bold text-base sm:text-lg tabular-nums tracking-wide"
          title={status === "paused" ? "Resume (P)" : "Pause (P)"}
        >
          <span suppressHydrationWarning>{formatTime(timer)}</span>
          {status === "paused" && (
            <Play className="h-3 w-3 fill-white text-white ml-0.5" />
          )}
        </button>

        {/* Right: Mistakes 0/3 */}
        <span className="text-white/90 text-sm font-medium tabular-nums">
          Mistakes {mistakes}/3
        </span>
      </div>
    </div>
  );
}
