"use client";

import React, { useRef, useEffect } from "react";
import { useSudokuStore } from "@/store/useSudokuStore";
import { getRow, getCol } from "@/lib/sudokuEngine";
import { Undo2, Eraser, Pencil, Lightbulb } from "lucide-react";
import { analytics } from "@/lib/analytics";

export function CellPopupKeypad() {
  const popupRef = useRef<HTMLDivElement>(null);

  const board = useSudokuStore((s) => s.board);
  const initialBoard = useSudokuStore((s) => s.initialBoard);
  const solution = useSudokuStore((s) => s.solution);
  const selectedCell = useSudokuStore((s) => s.selectedCell);
  const status = useSudokuStore((s) => s.status);
  const notesMode = useSudokuStore((s) => s.notesMode);
  const hintsLeft = useSudokuStore((s) => s.hintsLeft);
  const historyIndex = useSudokuStore((s) => s.historyIndex);
  const inputDigit = useSudokuStore((s) => s.inputDigit);
  const erase = useSudokuStore((s) => s.erase);
  const toggleNotesMode = useSudokuStore((s) => s.toggleNotesMode);
  const getHint = useSudokuStore((s) => s.getHint);
  const undo = useSudokuStore((s) => s.undo);
  const selectCell = useSudokuStore((s) => s.selectCell);

  const isGameActive = status === "playing";

  // Show popup whenever a playable (non-initial) cell is selected
  const showPopup =
    selectedCell !== null && initialBoard[selectedCell] === 0 && isGameActive;

  // Dismiss on outside click (unless clicking another board cell) or Escape key
  useEffect(() => {
    if (!showPopup) return;

    const handleClickOutside = (e: MouseEvent) => {
      if (popupRef.current && !popupRef.current.contains(e.target as Node)) {
        const target = e.target as HTMLElement;
        if (!target.closest('[role="gridcell"]')) {
          selectCell(null);
        }
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        selectCell(null);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [showPopup, selectCell]);

  if (!showPopup || selectedCell === null) return null;

  const r = getRow(selectedCell);
  const c = getCol(selectedCell);

  // Exact center of the selected column in percentage
  const colPercent = ((c + 0.5) / 9) * 100;
  const isUpperHalf = r <= 4;

  // Calculate remaining count for each digit (1-9) based on correctly placed numbers
  const digitCounts: Record<number, number> = {};
  for (let num = 1; num <= 9; num++) {
    digitCounts[num] = 0;
  }
  board.forEach((val, idx) => {
    if (val === solution[idx] && val >= 1 && val <= 9) {
      digitCounts[val] = (digitCounts[val] || 0) + 1;
    }
  });

  const handleNumberClick = (num: number) => {
    inputDigit(num);
    if (!notesMode) {
      // Normal placement complete; close popup so user sees their board unobstructed
      selectCell(null);
    }
  };

  const handleHintClick = () => {
    if (hintsLeft > 0) {
      getHint();
      analytics.trackGameAction("hint", {
        hintsRemaining: hintsLeft - 1,
      });
      selectCell(null);
    } else {
      getHint();
      selectCell(null);
    }
  };

  return (
    <>
      {/* Arrow / Pointer pointing at the selected cell's edge */}
      <div
        className="absolute w-3.5 h-3.5 bg-white border-l border-t border-slate-200/80 pointer-events-none z-[52]"
        style={{
          left: `${colPercent}%`,
          transform: isUpperHalf
            ? "translateX(-50%) rotate(45deg)"
            : "translateX(-50%) rotate(225deg)",
          ...(isUpperHalf
            ? { top: `calc(${((r + 1) / 9) * 100}% + 4px)` }
            : { bottom: `calc(${((8 - r + 1) / 9) * 100}% + 4px)` }),
        }}
      />

      {/* Main Popup Keypad Card */}
      <div
        ref={popupRef}
        role="dialog"
        aria-label="Cell Keypad"
        className="absolute z-50 flex flex-col gap-2 p-2.5 sm:p-3 rounded-2xl bg-white backdrop-blur-xl border border-slate-200/90 shadow-[0_16px_40px_rgba(0,0,0,0.18)] select-none w-[275px] sm:w-[305px] animate-in fade-in zoom-in-95 duration-100"
        style={{
          left: `clamp(142px, ${colPercent}%, calc(100% - 142px))`,
          transform: "translateX(-50%)",
          ...(isUpperHalf
            ? { top: `calc(${((r + 1) / 9) * 100}% + 9px)` }
            : { bottom: `calc(${((8 - r + 1) / 9) * 100}% + 9px)` }),
        }}
      >
        {/* Action Tools Horizontal Bar */}
        <div className="grid grid-cols-4 gap-1.5 sm:gap-2">
          {/* Undo */}
          <button
            type="button"
            onClick={() => {
              undo();
              analytics.trackGameAction("undo");
            }}
            disabled={!isGameActive || historyIndex <= 0}
            className="flex flex-col items-center justify-center p-1.5 sm:p-2 rounded-xl sm:rounded-2xl border border-black/[0.06] bg-white hover:bg-slate-50 disabled:opacity-35 disabled:cursor-not-allowed shadow-[0_1px_3px_rgba(0,0,0,0.03)] active:scale-95 transition-all cursor-pointer group"
            title="Undo (Ctrl+Z or U)"
          >
            <div className="h-7 w-7 sm:h-8 sm:w-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-800 group-hover:bg-slate-200/80 transition-colors">
              <Undo2 className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
            </div>
            <span className="text-[10px] sm:text-[11px] font-semibold mt-1 text-slate-600 group-hover:text-slate-900 tracking-tight leading-none">
              Undo
            </span>
          </button>

          {/* Erase */}
          <button
            type="button"
            onClick={() => {
              erase();
              analytics.trackGameAction("erase");
            }}
            disabled={!isGameActive}
            className="flex flex-col items-center justify-center p-1.5 sm:p-2 rounded-xl sm:rounded-2xl border border-black/[0.06] bg-white hover:bg-slate-50 disabled:opacity-35 disabled:cursor-not-allowed shadow-[0_1px_3px_rgba(0,0,0,0.03)] active:scale-95 transition-all cursor-pointer group"
            title="Erase (Backspace or 0)"
          >
            <div className="h-7 w-7 sm:h-8 sm:w-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-800 group-hover:bg-slate-200/80 transition-colors">
              <Eraser className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
            </div>
            <span className="text-[10px] sm:text-[11px] font-semibold mt-1 text-slate-600 group-hover:text-slate-900 tracking-tight leading-none">
              Erase
            </span>
          </button>

          {/* Notes (Pencil) */}
          <button
            type="button"
            onClick={() => {
              toggleNotesMode();
              analytics.trackGameAction("pencil_mode", { enabled: !notesMode });
            }}
            disabled={!isGameActive}
            className={`relative flex flex-col items-center justify-center p-1.5 sm:p-2 rounded-xl sm:rounded-2xl border transition-all active:scale-95 cursor-pointer shadow-[0_1px_3px_rgba(0,0,0,0.03)] ${
              notesMode
                ? "border-blue-600 bg-blue-50/80 text-blue-700 font-semibold"
                : "border-black/[0.06] bg-white hover:bg-slate-50 text-slate-700"
            }`}
            title="Toggle Notes (N or Space)"
          >
            <div
              className={`h-7 w-7 sm:h-8 sm:w-8 rounded-full flex items-center justify-center transition-colors ${
                notesMode
                  ? "bg-blue-600 text-white font-bold"
                  : "bg-slate-100 text-slate-800"
              }`}
            >
              <Pencil className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
            </div>
            <span className="text-[10px] sm:text-[11px] font-semibold mt-1 tracking-tight leading-none">
              Notes
            </span>
          </button>

          {/* Hint */}
          <button
            type="button"
            onClick={handleHintClick}
            disabled={!isGameActive}
            className="relative flex flex-col items-center justify-center p-1.5 sm:p-2 rounded-xl sm:rounded-2xl border border-black/[0.06] bg-white hover:bg-slate-50 disabled:opacity-35 disabled:cursor-not-allowed shadow-[0_1px_3px_rgba(0,0,0,0.03)] active:scale-95 transition-all cursor-pointer group"
            title={hintsLeft > 0 ? "Hint (H)" : "Watch short ad to unlock 1 Hint"}
          >
            <div className="h-7 w-7 sm:h-8 sm:w-8 rounded-full bg-amber-50 text-amber-600 flex items-center justify-center group-hover:bg-amber-100/80 transition-colors">
              <Lightbulb className="h-3.5 w-3.5 sm:h-4 sm:w-4 fill-current" />
            </div>
            <div className="flex items-center gap-1 mt-1">
              <span className="text-[10px] sm:text-[11px] font-semibold text-slate-600 group-hover:text-slate-900 tracking-tight leading-none">
                Hint
              </span>
              {hintsLeft > 0 ? (
                <span className="text-[8px] font-mono font-bold px-1 rounded-full bg-amber-400 text-amber-950 border border-amber-500/30">
                  {hintsLeft}
                </span>
              ) : (
                <span className="text-[7.5px] font-bold px-1 py-0.5 rounded-full bg-amber-500 text-white uppercase leading-none tracking-tight">
                  Ad
                </span>
              )}
            </div>
          </button>
        </div>

        {/* Number Keypad 1-9 */}
        <div className="flex flex-col gap-1.5 sm:gap-2 pt-0.5">
          {/* Row 1: 1, 2, 3, 4, 5 */}
          <div className="flex justify-center gap-1.5 sm:gap-2">
            {[1, 2, 3, 4, 5].map((num) => {
              const count = digitCounts[num];
              const remaining = Math.max(0, 9 - count);
              const isComplete = remaining === 0;

              return (
                <button
                  key={num}
                  type="button"
                  onClick={() => handleNumberClick(num)}
                  disabled={!isGameActive || (!notesMode && isComplete)}
                  className={`flex-1 aspect-square max-w-[48px] rounded-xl sm:rounded-2xl border flex items-center justify-center transition-all cursor-pointer ${
                    !notesMode && isComplete
                      ? "opacity-25 border-slate-100 bg-slate-50 cursor-not-allowed"
                      : "border-slate-200/90 bg-white hover:bg-slate-900 hover:text-white hover:border-slate-900 active:scale-90 shadow-xs"
                  }`}
                >
                  <span className="text-lg sm:text-xl font-extrabold font-[family-name:var(--font-inter)] leading-none text-inherit">
                    {num}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Row 2: 6, 7, 8, 9 */}
          <div className="flex justify-center gap-1.5 sm:gap-2 px-3 sm:px-4">
            {[6, 7, 8, 9].map((num) => {
              const count = digitCounts[num];
              const remaining = Math.max(0, 9 - count);
              const isComplete = remaining === 0;

              return (
                <button
                  key={num}
                  type="button"
                  onClick={() => handleNumberClick(num)}
                  disabled={!isGameActive || (!notesMode && isComplete)}
                  className={`flex-1 aspect-square max-w-[48px] rounded-xl sm:rounded-2xl border flex items-center justify-center transition-all cursor-pointer ${
                    !notesMode && isComplete
                      ? "opacity-25 border-slate-100 bg-slate-50 cursor-not-allowed"
                      : "border-slate-200/90 bg-white hover:bg-slate-900 hover:text-white hover:border-slate-900 active:scale-90 shadow-xs"
                  }`}
                >
                  <span className="text-lg sm:text-xl font-extrabold font-[family-name:var(--font-inter)] leading-none text-inherit">
                    {num}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </>
  );
}
