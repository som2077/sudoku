"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import confetti from "canvas-confetti";
import { useSudokuStore } from "@/store/useSudokuStore";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import {
  Trophy,
  Clock,
  Sparkles,
  Flame,
  Swords,
  Calendar,
  ArrowRight,
} from "lucide-react";

export function VictoryModal() {
  const router = useRouter();
  const {
    activeModal,
    difficulty,
    timer,
    score,
    mistakes,
    dailyDate,
    closeModal,
    startNewGame,
  } = useSudokuStore();

  const isOpen = activeModal === "victory";
  const [countdown, setCountdown] = useState(5);
  const [autoRedirectPaused, setAutoRedirectPaused] = useState(false);

  useEffect(() => {
    try {
      confetti({
        particleCount: 80,
        spread: 70,
        origin: { y: 0.6 },
        colors: ["#f59e0b", "#fbbf24", "#eab308", "#10b981", "#3b82f6"],
      });
    } catch {}
  }, []);

  // Auto-redirect to 1 vs 1 Duel when Daily Challenge is completed
  useEffect(() => {
    if (!isOpen || autoRedirectPaused || !dailyDate) return;

    if (countdown <= 0) {
      closeModal();
      router.push("/versus");
      return;
    }

    const timerId = setTimeout(() => {
      setCountdown((prev) => prev - 1);
    }, 1000);

    return () => clearTimeout(timerId);
  }, [isOpen, countdown, autoRedirectPaused, dailyDate, closeModal, router]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  };

  const handleGoToVersus = () => {
    setAutoRedirectPaused(true);
    closeModal();
    router.push("/versus");
  };

  const handleGoToChallenges = () => {
    setAutoRedirectPaused(true);
    closeModal();
    router.push("/challenges");
  };

  const handlePlayNext = () => {
    setAutoRedirectPaused(true);
    startNewGame(difficulty);
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && closeModal()}>
      <DialogContent className="sm:max-w-md bg-white/95 backdrop-blur-2xl border border-black/[0.08] shadow-[0_20px_50px_rgba(0,0,0,0.14)] rounded-3xl text-center">
        <DialogHeader className="items-center text-center">
          <div className="h-16 w-16 rounded-3xl bg-gradient-to-tr from-amber-400 to-yellow-300 text-slate-950 flex items-center justify-center mb-1 shadow-sm border border-amber-300/80">
            <Trophy className="h-8 w-8 fill-current" />
          </div>
          <DialogTitle className="text-2xl font-extrabold text-slate-950 tracking-tight">
            {dailyDate
              ? "Daily Challenge Conquered!"
              : "Victory! Puzzle Solved"}
          </DialogTitle>
          <DialogDescription className="text-xs text-slate-500 font-normal tracking-tight">
            {dailyDate ? (
              <span className="text-blue-700 font-mono font-bold">
                Daily Challenge for {dailyDate} successfully completed!
              </span>
            ) : (
              <span>
                You conquered the {difficulty} board with pure mathematical
                deduction.
              </span>
            )}
          </DialogDescription>
        </DialogHeader>

        {/* Stats Row */}
        <div className="grid grid-cols-3 gap-2 py-2">
          <div className="p-3 rounded-2xl bg-slate-50/80 border border-black/[0.06] flex flex-col items-center">
            <Clock className="h-4 w-4 text-blue-600 mb-1" />
            <span className="text-[10px] font-mono text-slate-400 uppercase font-bold">
              Time
            </span>
            <span className="font-mono font-bold text-sm text-slate-900 tabular-nums">
              {formatTime(timer)}
            </span>
          </div>

          <div className="p-3 rounded-2xl bg-slate-50/80 border border-black/[0.06] flex flex-col items-center">
            <Sparkles className="h-4 w-4 text-amber-500 fill-amber-500 mb-1" />
            <span className="text-[10px] font-mono text-slate-400 uppercase font-bold">
              Score
            </span>
            <span className="font-mono font-bold text-sm text-slate-900 tabular-nums">
              {score}
            </span>
          </div>

          <div className="p-3 rounded-2xl bg-slate-50/80 border border-black/[0.06] flex flex-col items-center">
            <Flame className="h-4 w-4 text-emerald-600 mb-1" />
            <span className="text-[10px] font-mono text-slate-400 uppercase font-bold">
              Fails
            </span>
            <span className="font-mono font-bold text-sm text-emerald-700 tabular-nums">
              {mistakes}/3
            </span>
          </div>
        </div>

        {/* Action Buttons for Daily Challenge vs Normal Game */}
        {dailyDate ? (
          <div className="flex flex-col gap-2.5 pt-1">
            {/* Primary Action: 1 vs 1 Online Player Duel */}
            <Button
              size="lg"
              onClick={handleGoToVersus}
              className="w-full bg-gradient-to-r from-indigo-600 via-blue-600 to-indigo-700 hover:from-indigo-700 hover:to-indigo-800 text-white font-bold rounded-2xl h-12 gap-2 shadow-lg shadow-indigo-500/20 active:scale-[0.98] transition cursor-pointer border border-white/20"
            >
              <Swords className="h-5 w-5 text-amber-300 stroke-[2.3]" />
              <span>Play 1 vs 1 Duel</span>
              {!autoRedirectPaused ? (
                <span className="ml-1 px-2 py-0.5 rounded-full bg-white/20 text-xs font-mono font-bold">
                  {countdown}s
                </span>
              ) : null}
              <ArrowRight className="h-4 w-4 ml-auto text-white/80" />
            </Button>

            {/* Secondary Action: Daily Challenges Calendar & Streak */}
            <Button
              size="lg"
              variant="outline"
              onClick={handleGoToChallenges}
              className="w-full bg-slate-50 hover:bg-slate-100 text-slate-800 font-semibold rounded-2xl h-11 gap-2 border border-slate-200/90 active:scale-[0.98] transition cursor-pointer"
            >
              <Calendar className="h-4 w-4 text-blue-600" />
              <span>View Daily Calendar & Streak</span>
            </Button>

            {/* Footer controls: Pause auto-redirect & Play Another */}
            <div className="flex items-center justify-between pt-1 px-1 text-xs">
              {!autoRedirectPaused ? (
                <button
                  type="button"
                  onClick={() => setAutoRedirectPaused(true)}
                  className="text-slate-400 hover:text-slate-600 underline font-medium transition cursor-pointer"
                >
                  Cancel redirect
                </button>
              ) : (
                <span className="text-slate-400 italic">
                  Redirect cancelled
                </span>
              )}

              <button
                type="button"
                onClick={handlePlayNext}
                className="text-slate-500 hover:text-slate-900 font-medium ml-auto flex items-center gap-1 transition cursor-pointer"
              >
                <Sparkles className="h-3.5 w-3.5 text-amber-500" />
                <span>Play Another Puzzle</span>
              </button>
            </div>
          </div>
        ) : (
          <div className="flex flex-col gap-2 pt-1">
            <Button
              size="lg"
              onClick={handlePlayNext}
              className="w-full bg-slate-950 hover:bg-slate-900 text-white font-semibold rounded-full h-11 gap-2 shadow-xs apple-press cursor-pointer border border-white/10"
            >
              <Sparkles className="h-4 w-4 text-amber-400 fill-amber-400" />
              <span>Play Next Puzzle</span>
            </Button>

            <Button
              size="lg"
              variant="outline"
              onClick={handleGoToVersus}
              className="w-full bg-slate-50 hover:bg-slate-100 text-slate-800 font-semibold rounded-full h-11 gap-2 border border-slate-200/90 active:scale-[0.98] transition cursor-pointer"
            >
              <Swords className="h-4 w-4 text-indigo-600" />
              <span>Try 1 vs 1 Duel</span>
            </Button>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
