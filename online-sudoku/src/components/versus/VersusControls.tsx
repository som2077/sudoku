"use client";

import { useEffect, useCallback } from "react";
import { useVersusStore } from "@/store/useVersusStore";
import { Undo2, Eraser, Edit3, Check } from "lucide-react";
import { getRow, getCol } from "@/lib/sudokuEngine";

export function VersusControls() {
  const {
    board,
    solution,
    status,
    selectedCell,
    selectCell,
    inputDigit,
    erase,
    undo,
    notesMode,
    toggleNotesMode,
  } = useVersusStore();

  // Keyboard navigation & inputs
  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      if (status !== "playing") return;

      if (
        document.activeElement?.tagName === "INPUT" ||
        document.activeElement?.tagName === "TEXTAREA"
      ) {
        return;
      }

      // Numbers 1-9
      if (
        (e.key >= "1" && e.key <= "9") ||
        (e.code.startsWith("Numpad") && e.key >= "1" && e.key <= "9")
      ) {
        e.preventDefault();
        inputDigit(parseInt(e.key, 10));
        return;
      }

      // Erase
      if (e.key === "Backspace" || e.key === "Delete" || e.key === "0") {
        e.preventDefault();
        erase();
        return;
      }

      // Undo
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "z") {
        e.preventDefault();
        undo();
        return;
      }

      // Toggle Notes
      if (e.key.toLowerCase() === "n" || e.key === " ") {
        e.preventDefault();
        toggleNotesMode();
        return;
      }

      // Arrow navigation
      if (
        e.key === "ArrowUp" ||
        e.key === "ArrowDown" ||
        e.key === "ArrowLeft" ||
        e.key === "ArrowRight"
      ) {
        e.preventDefault();
        if (selectedCell === null) {
          selectCell(40);
          return;
        }

        const r = getRow(selectedCell);
        const c = getCol(selectedCell);
        let newIndex = selectedCell;

        if (e.key === "ArrowUp") {
          newIndex = ((r - 1 + 9) % 9) * 9 + c;
        } else if (e.key === "ArrowDown") {
          newIndex = ((r + 1) % 9) * 9 + c;
        } else if (e.key === "ArrowLeft") {
          newIndex = r * 9 + ((c - 1 + 9) % 9);
        } else if (e.key === "ArrowRight") {
          newIndex = r * 9 + ((c + 1) % 9);
        }

        if (newIndex !== selectedCell) {
          selectCell(newIndex);
        }
      }
    },
    [status, selectedCell, inputDigit, erase, undo, toggleNotesMode, selectCell]
  );

  useEffect(() => {
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [handleKeyDown]);

  // Compute remaining counts for numbers 1-9
  const counts: Record<number, number> = {};
  for (let n = 1; n <= 9; n++) {
    counts[n] = 0;
  }
  board.forEach((val, idx) => {
    if (val !== 0 && val === solution[idx]) {
      counts[val] = (counts[val] || 0) + 1;
    }
  });

  return (
    <div className="w-full max-w-[500px] sm:max-w-[520px] flex flex-col gap-2.5 sm:gap-3">
      {/* Top Action Bar - Apple Minimalist */}
      <div className="grid grid-cols-3 gap-1.5 sm:gap-2">
        <button
          onClick={undo}
          disabled={status !== "playing"}
          className="flex items-center justify-center gap-1.5 py-2 sm:py-2.5 px-2 rounded-xl sm:rounded-full bg-white border border-slate-200 text-slate-800 font-semibold text-xs hover:bg-slate-50 active:scale-[0.96] transition-all duration-100 ease-out disabled:opacity-40 cursor-pointer shadow-2xs touch-manipulation"
        >
          <Undo2 className="w-3.5 h-3.5 text-slate-500" />
          <span>Undo</span>
        </button>

        <button
          onClick={erase}
          disabled={status !== "playing"}
          className="flex items-center justify-center gap-1.5 py-2 sm:py-2.5 px-2 rounded-xl sm:rounded-full bg-white border border-slate-200 text-slate-800 font-semibold text-xs hover:bg-slate-50 active:scale-[0.96] transition-all duration-100 ease-out disabled:opacity-40 cursor-pointer shadow-2xs touch-manipulation"
        >
          <Eraser className="w-3.5 h-3.5 text-slate-500" />
          <span>Erase</span>
        </button>

        <button
          onClick={toggleNotesMode}
          disabled={status !== "playing"}
          className={`flex items-center justify-center gap-1.5 py-2 sm:py-2.5 px-2 rounded-xl sm:rounded-full font-semibold text-xs active:scale-[0.96] transition-all duration-100 ease-out disabled:opacity-40 cursor-pointer border shadow-2xs touch-manipulation ${
            notesMode
              ? "bg-slate-900 border-slate-900 text-white"
              : "bg-white border-slate-200 text-slate-800 hover:bg-slate-50"
          }`}
        >
          <Edit3 className="w-3.5 h-3.5" />
          <span>Notes {notesMode ? "ON" : "OFF"}</span>
        </button>
      </div>

      {/* Number pad for touch and pointer input */}
      <div className="grid grid-cols-9 gap-1 sm:gap-2 py-1 sm:py-1.5">
        {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((num) => {
          const isComplete = counts[num] >= 9;
          const remaining = Math.max(0, 9 - (counts[num] || 0));

          return (
            <button
              key={num}
              onClick={() => inputDigit(num)}
              disabled={status !== "playing" || isComplete}
              className={`aspect-[4/5] sm:aspect-square flex flex-col items-center justify-center rounded-lg sm:rounded-xl select-none cursor-pointer transition-all duration-100 ease-out active:scale-[0.90] border shadow-2xs touch-manipulation ${
                isComplete
                  ? "bg-slate-100 text-slate-300 border-transparent cursor-not-allowed"
                  : "bg-white border-slate-200 text-slate-900 font-bold hover:bg-slate-50"
              }`}
            >
              <span className="text-base sm:text-2xl font-black leading-none tracking-tight">
                {num}
              </span>
              <span className="text-[9px] font-bold text-slate-400 mt-0.5 tabular-nums">
                {isComplete ? (
                  <Check className="w-2.5 h-2.5 text-emerald-500 stroke-[3]" />
                ) : (
                  remaining
                )}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
