"use client";

import { useSudokuStore } from "@/store/useSudokuStore";
import { Difficulty } from "@/lib/sudokuEngine";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Sparkles, RotateCcw } from "lucide-react";

export function NewGameModal() {
  const {
    activeModal,
    difficulty: currentDiff,
    closeModal,
    startNewGame,
  } = useSudokuStore();

  const isOpen = activeModal === "new-game";

  const difficulties: {
    id: Difficulty;
    name: string;
    clues: number;
    desc: string;
    pillBg: string;
    pillText: string;
  }[] = [
    {
      id: "Fast",
      name: "Fast",
      clues: 45,
      desc: "Quick 2-minute sprint, perfect for a short break.",
      pillBg: "bg-sky-100",
      pillText: "text-sky-700",
    },
    {
      id: "Easy",
      name: "Easy",
      clues: 40,
      desc: "Straightforward scanning, relaxing flow.",
      pillBg: "bg-emerald-100",
      pillText: "text-emerald-700",
    },
    {
      id: "Medium",
      name: "Medium",
      clues: 34,
      desc: "Balanced challenge for daily casual players.",
      pillBg: "bg-blue-100",
      pillText: "text-blue-700",
    },
    {
      id: "Hard",
      name: "Hard",
      clues: 29,
      desc: "Requires candidate notes, pairs, and box-line cuts.",
      pillBg: "bg-amber-100",
      pillText: "text-amber-800",
    },
    {
      id: "Expert",
      name: "Expert",
      clues: 25,
      desc: "Advanced logic techniques: X-Wing, Swordfish, Chains.",
      pillBg: "bg-orange-100",
      pillText: "text-orange-800",
    },
    {
      id: "Master",
      name: "Master",
      clues: 23,
      desc: "The ultimate test for Grandmaster Sudoku solvers.",
      pillBg: "bg-rose-100",
      pillText: "text-rose-800",
    },
  ];

  const handleSelect = (diff: Difficulty) => {
    startNewGame(diff);
    closeModal();
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && closeModal()}>
      <DialogContent className="max-h-[calc(100vh-2rem)] overflow-y-auto bg-white border border-slate-200/90 shadow-[0_25px_70px_rgba(0,0,0,0.18)] rounded-[28px] sm:max-w-[460px] p-6 sm:p-7">
        {/* Header */}
        <DialogHeader className="space-y-1.5 pb-2 text-left">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center shrink-0 border border-blue-100">
              <Sparkles className="h-5 w-5 fill-blue-500/20" />
            </div>
            <DialogTitle className="text-xl font-bold text-slate-900 tracking-tight">
              Start New Game
            </DialogTitle>
          </div>
          <DialogDescription className="text-[13px] text-slate-500 font-normal leading-relaxed pt-1">
            Select your preferred difficulty tier to generate a brand new puzzle with a
            guaranteed unique mathematical solution.
          </DialogDescription>
        </DialogHeader>

        {/* Stack of Difficulty Cards */}
        <div className="flex flex-col gap-2.5 pt-2">
          {difficulties.map((diff) => {
            const isSelected = diff.id === currentDiff;
            return (
              <button
                key={diff.id}
                type="button"
                onClick={() => handleSelect(diff.id)}
                className={`group relative flex flex-col justify-center px-4 py-3 rounded-2xl border text-left transition-all duration-150 cursor-pointer ${
                  isSelected
                    ? "bg-blue-50/40 border-blue-500 ring-1 ring-blue-500"
                    : "bg-white hover:bg-slate-50/60 border-slate-200/80 hover:border-slate-300"
                }`}
              >
                {/* Top row: Name + Clues Badge + Active pill */}
                <div className="flex items-center justify-between w-full">
                  <div className="flex items-center gap-2">
                    <span className="text-[15px] font-bold text-slate-900 tracking-tight">
                      {diff.name}
                    </span>
                    <span
                      className={`text-[11px] font-semibold px-2 py-0.5 rounded-full font-mono ${diff.pillBg} ${diff.pillText}`}
                    >
                      {diff.clues} clues
                    </span>
                  </div>

                  {isSelected && (
                    <span className="text-[10px] font-bold tracking-wider uppercase px-2 py-0.5 rounded-full bg-blue-600 text-white shadow-xs">
                      ACTIVE
                    </span>
                  )}
                </div>

                {/* Bottom row: Description */}
                <p className="text-[12px] text-slate-500 mt-1 leading-snug">
                  {diff.desc}
                </p>
              </button>
            );
          })}
        </div>

        {/* Footer */}
        <div className="pt-4 mt-2 border-t border-slate-100 flex items-center justify-between">
          <button
            type="button"
            onClick={() => {
              startNewGame(currentDiff);
              closeModal();
            }}
            className="text-[13px] text-slate-600 hover:text-slate-950 flex items-center gap-2 cursor-pointer font-medium transition-colors"
          >
            <RotateCcw className="h-4 w-4 text-slate-500" />
            Restart Current Board
          </button>

          <Button
            variant="outline"
            size="sm"
            onClick={closeModal}
            className="text-xs rounded-full border-slate-200 text-slate-700 hover:bg-slate-50 cursor-pointer px-4 h-8"
          >
            Cancel
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
