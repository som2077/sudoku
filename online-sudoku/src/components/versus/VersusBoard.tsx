"use client";

import React from "react";
import { useVersusStore } from "@/store/useVersusStore";
import { SudokuBoard } from "@/components/game/SudokuBoard";

export function VersusBoard() {
  const {
    board,
    initialBoard,
    notes,
    selectedCell,
    selectCell,
    errorCells,
    status,
    countdown,
  } = useVersusStore();

  return (
    <div className="relative w-full max-w-[500px] sm:max-w-[520px] aspect-square mx-auto">
      <SudokuBoard
        board={board}
        initialBoard={initialBoard}
        selectedCell={selectedCell}
        onSelectCell={selectCell}
        notes={notes}
        errorCells={errorCells}
        status={status}
        isRounded={true}
        showPopupKeypad={false}
        overlay={
          status === "countdown" ? (
            <div className="absolute inset-0 z-30 bg-white/85 backdrop-blur-md flex flex-col items-center justify-center animate-in fade-in duration-200 rounded-[9px]">
              <span className="font-sans text-8xl sm:text-9xl font-black text-indigo-600 tracking-tighter animate-in zoom-in-50 duration-300">
                {countdown}
              </span>
              <div className="mt-4 px-4 py-1.5 rounded-full bg-indigo-50 border border-indigo-200/60 text-xs font-bold text-indigo-700 tracking-wider uppercase">
                Get Ready to Duel
              </div>
            </div>
          ) : null
        }
      />
    </div>
  );
}
