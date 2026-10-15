"use client";

import React, { memo } from "react";
import { useSudokuStore } from "@/store/useSudokuStore";
import { Board, getRow, getCol, getBlock } from "@/lib/sudokuEngine";
import { Play } from "lucide-react";
import { CellPopupKeypad } from "./CellPopupKeypad";

export interface SudokuBoardProps {
  board?: Board;
  initialBoard?: Board;
  selectedCell?: number | null;
  status?: string;
  notes?: Record<number, number[]>;
  errorCells?: number[];
  onSelectCell?: (idx: number | null) => void;
  overlay?: React.ReactNode;
  showPopupKeypad?: boolean;
  isRounded?: boolean;
  className?: string;
}

interface CellProps {
  index: number;
  value: number;
  isInitial: boolean;
  isSelected: boolean;
  isInSelectedHouse: boolean;
  isSameNumber: boolean;
  isError: boolean;
  notes: number[];
  onClick: () => void;
}

const Cell = memo(function Cell({
  index,
  value,
  isInitial,
  isSelected,
  isInSelectedHouse,
  isSameNumber,
  isError,
  notes,
  onClick,
}: CellProps) {
  const r = getRow(index);
  const c = getCol(index);

  let bgClass = "bg-white hover:bg-[#f0f6fc] transition-colors";
  let textClass = isInitial
    ? "text-[#344861] font-normal"
    : "text-[#0066cc] font-normal";

  if (isError) {
    bgClass =
      "bg-rose-100 ring-2 ring-rose-500 ring-inset text-rose-600 animate-pulse";
    textClass = "text-rose-600 font-medium";
  } else if (isSelected) {
    // Sky blue selected cell like in screenshot
    bgClass = "bg-[#b3d8f8]";
    textClass = isInitial
      ? "text-[#344861] font-medium"
      : "text-[#0055b3] font-medium";
  } else if (isSameNumber) {
    // Muted blue highlight for matching digits
    bgClass = "bg-[#c2d7eb]";
    textClass = isInitial
      ? "text-[#28384d] font-medium"
      : "text-[#0055b3] font-medium";
  } else if (isInSelectedHouse) {
    // Soft ice-blue tint for row, column, and 3x3 block
    bgClass = "bg-[#eaf2fa]";
  }

  return (
    <button
      onClick={onClick}
      role="gridcell"
      data-cell-index={index}
      aria-selected={isSelected}
      tabIndex={isSelected ? 0 : -1}
      suppressHydrationWarning
      className={`relative aspect-square flex items-center justify-center text-2xl sm:text-3xl lg:text-[34px] xl:text-[36px] select-none cursor-pointer transition-colors duration-100 touch-manipulation font-[family-name:var(--font-inter)] ${bgClass} ${textClass}`}
      aria-label={`Row ${r + 1}, Col ${c + 1}: ${
        value !== 0
          ? value
          : notes.length > 0
            ? `Notes ${notes.join(", ")}`
            : "empty"
      }${isInitial ? ", given clue" : ""}`}
    >
      {value !== 0 ? (
        <span
          suppressHydrationWarning
          className="leading-none font-[family-name:var(--font-inter)]"
        >
          {value}
        </span>
      ) : notes.length > 0 ? (
        <div className="grid grid-cols-3 gap-0 w-full h-full p-[2px] pointer-events-none text-[9px] sm:text-[11px] leading-none text-[#627d98]">
          {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => (
            <span
              key={n}
              className="flex items-center justify-center font-medium"
            >
              {notes.includes(n) ? n : ""}
            </span>
          ))}
        </div>
      ) : null}
    </button>
  );
});

export function SudokuBoard({
  board: propBoard,
  initialBoard: propInitialBoard,
  selectedCell: propSelectedCell,
  status: propStatus,
  notes: propNotes,
  errorCells: propErrorCells,
  onSelectCell,
  overlay,
  showPopupKeypad: propShowPopupKeypad,
  isRounded: propIsRounded,
  className = "",
}: SudokuBoardProps = {}) {
  const storeBoard = useSudokuStore((s) => s.board);
  const storeInitialBoard = useSudokuStore((s) => s.initialBoard);
  const storeSelectedCell = useSudokuStore((s) => s.selectedCell);
  const storeStatus = useSudokuStore((s) => s.status);
  const storeNotes = useSudokuStore((s) => s.notes);
  const storeErrorCells = useSudokuStore((s) => s.errorCells);
  const settings = useSudokuStore((s) => s.settings);
  const storeSelectCell = useSudokuStore((s) => s.selectCell);
  const togglePause = useSudokuStore((s) => s.togglePause);

  const board = propBoard ?? storeBoard;
  const initialBoard = propInitialBoard ?? storeInitialBoard;
  const selectedCell =
    propSelectedCell !== undefined ? propSelectedCell : storeSelectedCell;
  const status = propStatus ?? storeStatus;
  const notes = propNotes ?? storeNotes;
  const errorCells = propErrorCells ?? storeErrorCells;
  const selectCell = onSelectCell ?? storeSelectCell;

  const isCustomMode = propBoard !== undefined;
  const isRounded = propIsRounded !== undefined ? propIsRounded : true;
  const showPopupKeypad =
    propShowPopupKeypad !== undefined
      ? propShowPopupKeypad
      : !isCustomMode && settings.layoutMode !== "sidebar";

  const selectedVal = selectedCell !== null ? board[selectedCell] : 0;
  const selectedR = selectedCell !== null ? getRow(selectedCell) : -1;
  const selectedC = selectedCell !== null ? getCol(selectedCell) : -1;
  const selectedB = selectedCell !== null ? getBlock(selectedCell) : -1;

  // Pre-calculate duplicates if setting is enabled
  const duplicateCells = React.useMemo(() => {
    const dups = new Set<number>();
    if (!settings.highlightDuplicates) return dups;

    for (let i = 0; i < 81; i++) {
      const val = board[i];
      if (val === 0) continue;
      const r = getRow(i);
      const c = getCol(i);
      const b = getBlock(i);

      for (let j = 0; j < 81; j++) {
        if (i !== j && board[j] === val) {
          if (getRow(j) === r || getCol(j) === c || getBlock(j) === b) {
            if (initialBoard[i] === 0) dups.add(i);
            if (initialBoard[j] === 0) dups.add(j);
          }
        }
      }
    }
    return dups;
  }, [board, initialBoard, settings.highlightDuplicates]);

  const handleCellClick = React.useCallback(
    (idx: number) => {
      if (selectedCell === idx) {
        selectCell(null);
      } else {
        selectCell(idx);
      }
    },
    [selectCell, selectedCell],
  );

  return (
    <div
      className={`relative w-full max-w-full mx-auto aspect-square bg-white border-[1px] border-[#344861] select-none font-[family-name:var(--font-inter)] ${
        isRounded ? "rounded-[10px]" : "rounded-none"
      } shadow-none ${className}`}
    >
      {/* 9x9 Grid */}
      <div
        role="grid"
        aria-label="Sudoku Board 9 by 9"
        suppressHydrationWarning
        className="grid grid-cols-9 w-full h-full bg-white overflow-hidden rounded-[9px]"
      >
        {Array.from({ length: 9 }, (_, row) => (
          <div key={row} role="row" className="contents">
            {board.slice(row * 9, row * 9 + 9).map((val, column) => {
              const idx = row * 9 + column;
              const r = getRow(idx);
              const c = getCol(idx);
              const b = getBlock(idx);

              const isInitial = initialBoard[idx] !== 0;
              const isSelected = selectedCell === idx;
              const isInSelectedHouse =
                settings.highlightArea &&
                selectedCell !== null &&
                (r === selectedR || c === selectedC || b === selectedB);
              const isSameNumber =
                settings.highlightSameNumbers &&
                selectedVal !== 0 &&
                val === selectedVal;

              const isError =
                !isInitial &&
                (errorCells.includes(idx) || duplicateCells.has(idx));
              const cellNotes = notes[idx] || [];

              return (
                <Cell
                  key={idx}
                  index={idx}
                  value={val}
                  isInitial={isInitial}
                  isSelected={isSelected}
                  isInSelectedHouse={isInSelectedHouse}
                  isSameNumber={isSameNumber}
                  isError={isError}
                  notes={cellNotes}
                  onClick={() => handleCellClick(idx)}
                />
              );
            })}
          </div>
        ))}
      </div>

      {/* Continuous Seamless Grid Lines Overlay (eliminates all cuts & broken lines) */}
      <svg
        className="absolute inset-0 w-full h-full pointer-events-none z-[12]"
        viewBox="0 0 900 900"
        preserveAspectRatio="none"
      >
        {/* Thin Single-Cell Dividers */}
        {[100, 200, 400, 500, 700, 800].map((pos) => (
          <React.Fragment key={pos}>
            <line
              x1={pos}
              y1={0}
              x2={pos}
              y2={900}
              stroke="#dbe4ed"
              strokeWidth="1.2"
              shapeRendering="crispEdges"
            />
            <line
              x1={0}
              y1={pos}
              x2={900}
              y2={pos}
              stroke="#dbe4ed"
              strokeWidth="1.2"
              shapeRendering="crispEdges"
            />
          </React.Fragment>
        ))}

        {/* Thick 3x3 Block Dividers (Continuous Unbroken Lines) */}
        {[300, 600].map((pos) => (
          <React.Fragment key={pos}>
            <line
              x1={pos}
              y1={0}
              x2={pos}
              y2={900}
              stroke="#344861"
              strokeWidth="2.5"
              shapeRendering="crispEdges"
            />
            <line
              x1={0}
              y1={pos}
              x2={900}
              y2={pos}
              stroke="#344861"
              strokeWidth="2.5"
              shapeRendering="crispEdges"
            />
          </React.Fragment>
        ))}
      </svg>

      {/* Custom Overlay (e.g. countdown in versus mode) */}
      {overlay}

      {/* Paused Overlay */}
      {!isCustomMode && status === "paused" && (
        <div className="absolute inset-0 bg-white/95 rounded-[10px] flex flex-col items-center justify-center p-6 text-center z-30 transition-all">
          <button
            className="h-16 w-16 rounded-full bg-slate-950 text-white flex items-center justify-center shadow-lg shadow-slate-950/20 mb-4 hover:scale-105 apple-press cursor-pointer border border-white/20"
            onClick={togglePause}
            aria-label="Resume Game"
          >
            <Play className="h-7 w-7 fill-current ml-1 text-white" />
          </button>
          <h3 className="text-xl font-extrabold tracking-tight text-slate-950">
            Game Paused
          </h3>
          <p className="text-sm text-slate-600 mt-1 max-w-xs font-normal">
            Click to resume or press{" "}
            <kbd className="px-1.5 py-0.5 bg-slate-100 rounded-[9px] border border-slate-300 text-xs font-mono font-bold text-slate-800 shadow-2xs">
              P
            </kbd>{" "}
            to continue solving.
          </p>
        </div>
      )}

      {/* Cell Keypad Popup anchored to selected cell (only in popup mode) */}
      {showPopupKeypad && <CellPopupKeypad />}
    </div>
  );
}
