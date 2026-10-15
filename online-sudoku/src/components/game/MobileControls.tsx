"use client";

import React from "react";
import { useSudokuStore } from "@/store/useSudokuStore";
import {
  RotateCcw,
  Eraser,
  Pencil,
  Lightbulb,
  Pause,
  Play,
  Settings,
} from "lucide-react";
import { analytics } from "@/lib/analytics";

export function MobileControls() {
  const board = useSudokuStore((s) => s.board);
  const solution = useSudokuStore((s) => s.solution);
  const status = useSudokuStore((s) => s.status);
  const notesMode = useSudokuStore((s) => s.notesMode);
  const hintsLeft = useSudokuStore((s) => s.hintsLeft);
  const historyIndex = useSudokuStore((s) => s.historyIndex);

  const inputDigit = useSudokuStore((s) => s.inputDigit);
  const erase = useSudokuStore((s) => s.erase);
  const toggleNotesMode = useSudokuStore((s) => s.toggleNotesMode);
  const getHint = useSudokuStore((s) => s.getHint);
  const undo = useSudokuStore((s) => s.undo);
  const openModal = useSudokuStore((s) => s.openModal);
  const togglePause = useSudokuStore((s) => s.togglePause);

  const isGameActive = status === "playing";

  // Calculate completed count for each number 1-9
  const digitCounts: Record<number, number> = {};
  for (let num = 1; num <= 9; num++) {
    digitCounts[num] = 0;
  }
  board.forEach((val, idx) => {
    if (val === solution[idx] && val >= 1 && val <= 9) {
      digitCounts[val] = (digitCounts[val] || 0) + 1;
    }
  });

  return (
    <div className="w-full flex flex-col gap-3 bg-white rounded-[15px] border border-slate-200/90 shadow-[0_12px_30px_rgba(0,0,0,0.16),0_2px_6px_rgba(0,0,0,0.08)] p-3.5 mt-1 select-none">
      {/* 4 Action Buttons Row: Undo, Erase, Notes, Hint */}
      <div className="grid grid-cols-4 place-items-center py-0.5 w-full">
        {/* Undo */}
        <button
          type="button"
          onClick={() => {
            undo();
            analytics.trackGameAction("undo");
          }}
          disabled={!isGameActive || historyIndex <= 0}
          className="p-2 text-[#2c4a7c] hover:text-[#1a3668] disabled:opacity-30 disabled:cursor-not-allowed transition active:scale-90 cursor-pointer flex items-center justify-center"
          title="Undo (Ctrl+Z or U)"
        >
          <RotateCcw className="h-6 w-6 stroke-[2.2]" />
        </button>

        {/* Erase */}
        <button
          type="button"
          onClick={() => {
            erase();
            analytics.trackGameAction("erase");
          }}
          disabled={!isGameActive}
          className="p-2 text-[#2c4a7c] hover:text-[#1a3668] disabled:opacity-30 disabled:cursor-not-allowed transition active:scale-90 cursor-pointer flex items-center justify-center"
          title="Erase (Backspace or 0)"
        >
          <Eraser className="h-6 w-6 stroke-[2.2]" />
        </button>

        {/* Notes (Pencil with OFF/ON badge) */}
        <div className="relative flex items-center justify-center">
          <button
            type="button"
            onClick={() => {
              toggleNotesMode();
              analytics.trackGameAction("pencil_mode", { enabled: !notesMode });
            }}
            disabled={!isGameActive}
            className={`p-2 transition active:scale-90 cursor-pointer flex items-center justify-center ${
              notesMode
                ? "text-blue-600"
                : "text-[#2c4a7c] hover:text-[#1a3668]"
            }`}
            title="Toggle Notes (N or Space)"
          >
            <Pencil className="h-6 w-6 stroke-[2.2]" />
          </button>
          <span
            className={`absolute -top-1 -right-1 text-[8px] font-bold px-1.5 py-0.5 rounded-full uppercase tracking-tight shadow-2xs pointer-events-none leading-none ${
              notesMode ? "bg-blue-600 text-white" : "bg-slate-400 text-white"
            }`}
          >
            {notesMode ? "ON" : "OFF"}
          </span>
        </div>

        {/* Hint (Lightbulb with count or +Ad badge) */}
        <div className="relative flex items-center justify-center">
          <button
            type="button"
            onClick={() => {
              if (hintsLeft > 0) {
                getHint();
                analytics.trackGameAction("hint", {
                  hintsRemaining: hintsLeft - 1,
                });
              } else {
                getHint();
              }
            }}
            disabled={!isGameActive}
            className={`p-2 disabled:opacity-30 disabled:cursor-not-allowed transition active:scale-90 cursor-pointer flex items-center justify-center ${
              hintsLeft > 0
                ? "text-[#2c4a7c] hover:text-[#1a3668]"
                : "text-amber-600 hover:text-amber-700"
            }`}
            title={
              hintsLeft > 0
                ? "Smart Hint (H)"
                : "Watch short ad to unlock 1 Hint"
            }
          >
            <Lightbulb
              className={`h-6 w-6 stroke-[2.2] ${
                hintsLeft <= 0 ? "fill-amber-400/20 text-amber-500" : ""
              }`}
            />
          </button>
          {hintsLeft > 0 ? (
            <span className="absolute -top-1 -right-1 text-[10px] font-bold h-4.5 w-4.5 rounded-full bg-[#2c4a7c] text-white flex items-center justify-center shadow-2xs pointer-events-none leading-none">
              {hintsLeft}
            </span>
          ) : (
            <span className="absolute -top-1 -right-2.5 text-[9px] font-bold px-1.5 py-0.5 rounded-full bg-amber-500 text-white shadow-2xs pointer-events-none leading-none uppercase tracking-tight">
              +Ad
            </span>
          )}
        </div>
      </div>

      {/* 1-9 Single Horizontal Row */}
      <div className="grid grid-cols-9 gap-1 place-items-center w-full py-0.5">
        {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((num) => {
          const count = digitCounts[num];
          const remaining = Math.max(0, 9 - count);
          const isComplete = !notesMode && remaining === 0;

          return (
            <button
              key={num}
              type="button"
              onClick={() => inputDigit(num)}
              disabled={!isGameActive || isComplete}
              className={`w-full flex flex-col items-center justify-center py-1.5 rounded-lg transition-all cursor-pointer select-none active:scale-90 ${
                isComplete
                  ? "opacity-20 cursor-not-allowed bg-slate-50 text-slate-400"
                  : "bg-slate-50/70 hover:bg-[#eef3f8] text-[#2c4a7c] border border-slate-200/60"
              }`}
            >
              <span className="text-xl sm:text-2xl font-medium font-[family-name:var(--font-inter)] leading-none text-inherit">
                {num}
              </span>
              <span className="text-[9px] font-normal text-slate-400 mt-0.5 leading-none">
                {remaining}
              </span>
            </button>
          );
        })}
      </div>

      {/* ── Single Unified Bar: New Game (Left) + [ Pause | Settings ] (Right) ──────── */}
      <div className="w-full flex items-center justify-between bg-[#5271b4] text-white px-4 sm:px-5 h-[48px] rounded-[12px] shadow-xs select-none mt-1">
        {/* Left: New Game */}
        <button
          type="button"
          onClick={() => openModal("new-game")}
          className="flex items-center gap-1.5 text-white hover:text-white/90 active:scale-95 text-[15px] font-medium tracking-tight transition cursor-pointer"
        >
          <Play className="h-4 w-4 fill-white text-white" />
          New Game
        </button>

        {/* Right: [ Pause | Divider | Settings ] */}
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

          {/* Settings */}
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
    </div>
  );
}
