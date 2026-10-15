"use client";

import React from "react";
import { useSudokuStore } from "@/store/useSudokuStore";
import { RotateCcw, Eraser, Pencil, Lightbulb, Pause, Play, Settings } from "lucide-react";
import { analytics } from "@/lib/analytics";

export function ClassicSidePanel() {
  const board          = useSudokuStore((s) => s.board);
  const solution       = useSudokuStore((s) => s.solution);
  const status         = useSudokuStore((s) => s.status);
  const notesMode      = useSudokuStore((s) => s.notesMode);
  const hintsLeft      = useSudokuStore((s) => s.hintsLeft);
  const historyIndex   = useSudokuStore((s) => s.historyIndex);

  const inputDigit     = useSudokuStore((s) => s.inputDigit);
  const erase          = useSudokuStore((s) => s.erase);
  const toggleNotesMode = useSudokuStore((s) => s.toggleNotesMode);
  const getHint        = useSudokuStore((s) => s.getHint);
  const undo           = useSudokuStore((s) => s.undo);
  const openModal      = useSudokuStore((s) => s.openModal);
  const togglePause    = useSudokuStore((s) => s.togglePause);

  const isGameActive = status === "playing";

  /* Count how many of each digit are correctly placed */
  const digitCounts: Record<number, number> = {};
  for (let n = 1; n <= 9; n++) digitCounts[n] = 0;
  board.forEach((val, idx) => {
    if (val === solution[idx] && val >= 1 && val <= 9)
      digitCounts[val] = (digitCounts[val] || 0) + 1;
  });

  return (
    <aside className="w-full flex flex-col gap-3.5 select-none">

      {/* ── 2 × 2 Tool Buttons Row (Matches screenshot layout) ─────────── */}
      <div className="grid grid-cols-2 gap-2 w-full">
        {/* Undo */}
        <button
          type="button"
          onClick={() => { undo(); analytics.trackGameAction("undo"); }}
          disabled={!isGameActive || historyIndex <= 0}
          className="h-[44px] rounded-xl flex items-center justify-center gap-2 bg-[#f8fafc] hover:bg-slate-100 text-[#344861] border border-slate-200/80 shadow-2xs active:scale-[0.98] transition cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed font-medium text-[13.5px]"
          title="Undo (Ctrl+Z)"
        >
          <RotateCcw className="h-4 w-4 stroke-[2]" />
          <span>Undo</span>
        </button>

        {/* Erase */}
        <button
          type="button"
          onClick={() => { erase(); analytics.trackGameAction("erase"); }}
          disabled={!isGameActive}
          className="h-[44px] rounded-xl flex items-center justify-center gap-2 bg-[#f8fafc] hover:bg-slate-100 text-[#344861] border border-slate-200/80 shadow-2xs active:scale-[0.98] transition cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed font-medium text-[13.5px]"
          title="Erase (Backspace)"
        >
          <Eraser className="h-4 w-4 stroke-[2]" />
          <span>Erase</span>
        </button>

        {/* Notes on/off */}
        <button
          type="button"
          onClick={() => { toggleNotesMode(); analytics.trackGameAction("pencil_mode", { enabled: !notesMode }); }}
          disabled={!isGameActive}
          className={`h-[44px] rounded-xl flex items-center justify-center gap-2 border shadow-2xs active:scale-[0.98] transition cursor-pointer font-medium text-[13.5px] ${
            notesMode
              ? "bg-[#344861] text-white border-[#344861]"
              : "bg-[#f8fafc] hover:bg-slate-100 text-[#344861] border-slate-200/80"
          }`}
          title="Toggle Notes (N)"
        >
          <Pencil className="h-4 w-4 stroke-[2]" />
          <span>Notes {notesMode ? "on" : "off"}</span>
        </button>

        {/* Hint (X) */}
        <button
          type="button"
          onClick={() => {
            if (hintsLeft > 0) {
              getHint();
              analytics.trackGameAction("hint", { hintsRemaining: hintsLeft - 1 });
            } else {
              getHint();
            }
          }}
          disabled={!isGameActive}
          className={`h-[44px] rounded-xl flex items-center justify-center gap-2 border shadow-2xs active:scale-[0.98] transition cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed font-medium text-[13.5px] ${
            hintsLeft > 0
              ? "bg-[#f8fafc] hover:bg-slate-100 text-[#344861] border-slate-200/80"
              : "bg-amber-50/80 hover:bg-amber-100/80 text-amber-900 border-amber-300"
          }`}
          title={hintsLeft > 0 ? "Hint (H)" : "Watch short ad to unlock 1 Hint"}
        >
          <Lightbulb className={`h-4 w-4 stroke-[2] ${hintsLeft <= 0 ? "text-amber-500 fill-amber-400/30" : ""}`} />
          {hintsLeft > 0 ? (
            <span>Hint ({hintsLeft})</span>
          ) : (
            <span className="flex items-center gap-1.5">
              <span>+1 Hint</span>
              <span className="text-[10px] font-bold uppercase bg-amber-500 text-white px-1.5 py-0.5 rounded-full leading-none">
                Ad
              </span>
            </span>
          )}
        </button>
      </div>

      {/* ── 3 × 3 Number Pad with remaining count ───────────────────────── */}
      <div className="grid grid-cols-3 gap-2">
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
              className={`flex flex-col items-center justify-center py-2 sm:py-2.5 rounded-xl transition-all duration-100 cursor-pointer ${
                isComplete
                  ? "opacity-25 bg-slate-50 text-slate-300 cursor-not-allowed border border-slate-100"
                  : "bg-[#f8fafc] hover:bg-[#eef3f8] active:scale-95 text-[#344861] shadow-2xs border border-slate-200/70"
              }`}
            >
              <span className="text-[1.5rem] sm:text-[1.7rem] font-medium font-[family-name:var(--font-inter)] leading-none text-inherit select-none">
                {num}
              </span>
              <span className="text-[10px] sm:text-[11px] font-normal text-slate-400 mt-1 leading-none select-none">
                {remaining} left
              </span>
            </button>
          );
        })}
      </div>

      {/* ── Single Unified Bar: New Game (Left) + [ Pause | Settings ] (Right) ──────── */}
      <div className="w-full flex items-center justify-between bg-[#5271b4] text-white px-4 sm:px-5 h-[48px] rounded-xl shadow-xs select-none">
        {/* Left: New Game */}
        <button
          type="button"
          onClick={() => openModal("new-game")}
          className="text-white hover:text-white/90 active:scale-95 text-[15px] font-medium tracking-tight transition cursor-pointer"
        >
          New Game
        </button>

        {/* Right: [ Pause | Divider | Settings ] */}
        <div className="flex items-center gap-2 sm:gap-2.5">
          {/* Pause / Resume button */}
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

          {/* Settings button */}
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
    </aside>
  );
}
