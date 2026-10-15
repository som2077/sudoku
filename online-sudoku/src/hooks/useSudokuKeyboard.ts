"use client";

import { useEffect } from "react";
import { useSudokuStore } from "@/store/useSudokuStore";
import { getRow, getCol } from "@/lib/sudokuEngine";

export function useSudokuKeyboard() {
  const status = useSudokuStore((s) => s.status);
  const selectedCell = useSudokuStore((s) => s.selectedCell);
  const selectCell = useSudokuStore((s) => s.selectCell);
  const inputDigit = useSudokuStore((s) => s.inputDigit);
  const erase = useSudokuStore((s) => s.erase);
  const toggleNotesMode = useSudokuStore((s) => s.toggleNotesMode);
  const getHint = useSudokuStore((s) => s.getHint);
  const undo = useSudokuStore((s) => s.undo);
  const redo = useSudokuStore((s) => s.redo);
  const togglePause = useSudokuStore((s) => s.togglePause);
  const tickTimer = useSudokuStore((s) => s.tickTimer);

  // 1. Timer effect (every 1s while playing)
  useEffect(() => {
    if (status !== "playing") return;
    const interval = setInterval(() => {
      tickTimer();
    }, 1000);
    return () => clearInterval(interval);
  }, [status, tickTimer]);

  // 2. Keyboard listeners
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Skip if user is inside an input/textarea
      const target = e.target as HTMLElement;
      if (target?.tagName === "INPUT" || target?.tagName === "TEXTAREA") {
        return;
      }

      // Prevent repeat spam for action keys
      if (
        e.repeat &&
        ![
          "ArrowUp",
          "ArrowDown",
          "ArrowLeft",
          "ArrowRight",
          "w",
          "a",
          "s",
          "d",
        ].includes(e.key)
      ) {
        return;
      }

      // Escape: deselect cell / close popup if active, else toggle pause
      if (e.key === "Escape") {
        e.preventDefault();
        if (selectedCell !== null) {
          selectCell(null);
        } else {
          togglePause();
        }
        return;
      }

      // Pause toggle with P
      if (e.key === "p" || e.key === "P") {
        e.preventDefault();
        togglePause();
        return;
      }

      if (status !== "playing") return;

      // Undo / Redo
      if (
        ((e.ctrlKey || e.metaKey) && e.key === "z") ||
        ((e.key === "u" || e.key === "U") && !e.ctrlKey && !e.metaKey)
      ) {
        e.preventDefault();
        if (e.shiftKey) {
          redo();
        } else {
          undo();
        }
        return;
      }
      if (
        ((e.ctrlKey || e.metaKey) && e.key === "y") ||
        ((e.key === "r" || e.key === "R") && !e.ctrlKey && !e.metaKey)
      ) {
        e.preventDefault();
        redo();
        return;
      }

      // Hint
      if (e.key === "h" || e.key === "H") {
        e.preventDefault();
        getHint();
        return;
      }

      // Notes Mode toggle
      if (e.key === "n" || e.key === "N" || e.code === "Space") {
        e.preventDefault();
        toggleNotesMode();
        return;
      }

      // Erase (0, Numpad 0, Backspace, Delete, e/E)
      if (
        e.key === "Backspace" ||
        e.key === "Delete" ||
        e.key === "0" ||
        e.code === "Numpad0" ||
        ((e.key === "e" || e.key === "E") && !e.ctrlKey && !e.metaKey)
      ) {
        e.preventDefault();
        erase();
        return;
      }

      // 1-9 Number inputs (Main keyboard row and Numpad)
      let digit = parseInt(e.key, 10);
      if (isNaN(digit) && e.code.startsWith("Numpad")) {
        digit = parseInt(e.code.replace("Numpad", ""), 10);
      }
      if (digit >= 1 && digit <= 9) {
        e.preventDefault();
        inputDigit(digit);
        return;
      }

      // Arrow navigation
      const isArrowKey = [
        "ArrowUp",
        "ArrowDown",
        "ArrowLeft",
        "ArrowRight",
        "w",
        "W",
        "a",
        "A",
        "s",
        "S",
        "d",
        "D",
      ].includes(e.key);

      if (isArrowKey) {
        e.preventDefault();
        if (selectedCell === null) {
          selectCell(0);
        } else {
          const r = getRow(selectedCell);
          const c = getCol(selectedCell);

          if (e.key === "ArrowUp" || e.key === "w" || e.key === "W") {
            selectCell(Math.max(0, r - 1) * 9 + c);
          } else if (e.key === "ArrowDown" || e.key === "s" || e.key === "S") {
            selectCell(Math.min(8, r + 1) * 9 + c);
          } else if (e.key === "ArrowLeft" || e.key === "a" || e.key === "A") {
            selectCell(r * 9 + Math.max(0, c - 1));
          } else if (e.key === "ArrowRight" || e.key === "d" || e.key === "D") {
            selectCell(r * 9 + Math.min(8, c + 1));
          }
        }
        return;
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [
    erase,
    getHint,
    inputDigit,
    redo,
    selectCell,
    selectedCell,
    status,
    toggleNotesMode,
    togglePause,
    undo,
  ]);
}
