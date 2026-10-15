"use client";

import React from "react";
import { useSudokuStore } from "@/store/useSudokuStore";
import { Pause, Play, Settings } from "lucide-react";

export function PopupBottomBar() {
  const status      = useSudokuStore((s) => s.status);
  const togglePause = useSudokuStore((s) => s.togglePause);
  const openModal   = useSudokuStore((s) => s.openModal);

  return (
    <div className="w-full flex items-center justify-between bg-[#5271b4] text-white px-4 sm:px-5 h-[48px] rounded-[12px] shadow-xs select-none mt-2">
      {/* Left: New Game */}
      <button
        type="button"
        onClick={() => openModal("new-game")}
        className="flex items-center gap-1.5 text-white hover:text-white/90 active:scale-95 text-[15px] font-medium tracking-tight transition cursor-pointer"
      >
        <Play className="h-4 w-4 fill-white text-white" />
        New Game
      </button>

      {/* Right: [ Pause | Settings ] */}
      <div className="flex items-center gap-2 sm:gap-2.5">
        {/* Pause / Resume */}
        <button
          type="button"
          onClick={togglePause}
          className="text-white hover:text-white/80 active:scale-90 transition cursor-pointer flex items-center justify-center p-1"
          title={status === "paused" ? "Resume Game (P)" : "Pause Game (P)"}
          aria-label={status === "paused" ? "Resume Game" : "Pause Game"}
        >
          {status === "paused" ? (
            <Play className="h-5 w-5 fill-white text-white ml-0.5" />
          ) : (
            <Pause className="h-5 w-5 fill-white text-white" />
          )}
        </button>

        {/* White vertical divider line */}
        <div className="h-4 w-px bg-white/40 my-auto" />

        {/* Settings gear */}
        <button
          type="button"
          onClick={() => openModal("settings")}
          className="text-white hover:text-white/80 active:scale-90 transition cursor-pointer flex items-center justify-center p-1"
          title="Game Settings"
          aria-label="Game Settings"
        >
          <Settings className="h-5 w-5 text-white stroke-[2]" />
        </button>
      </div>
    </div>
  );
}
