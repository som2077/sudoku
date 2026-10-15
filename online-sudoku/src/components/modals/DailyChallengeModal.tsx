"use client";

import { useState } from "react";
import { useSudokuStore } from "@/store/useSudokuStore";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Star, ChevronLeft, ChevronRight, X } from "lucide-react";
import Image from "next/image";

function formatDayStr(y: number, m: number, d: number) {
  const mm = String(m + 1).padStart(2, "0");
  const dd = String(d).padStart(2, "0");
  return `${y}-${mm}-${dd}`;
}

function DailyChallengeModalContent() {
  const { stats, closeModal, startNewGame, dailyDate } = useSudokuStore();

  const now = new Date();
  const todayYear = now.getFullYear();
  const todayMonth = now.getMonth();
  const todayDay = now.getDate();
  const todayStr = formatDayStr(todayYear, todayMonth, todayDay);

  const initialYear =
    dailyDate && /^\d{4}-\d{2}-\d{2}$/.test(dailyDate)
      ? Number(dailyDate.split("-")[0])
      : todayYear;
  const initialMonth =
    dailyDate && /^\d{4}-\d{2}-\d{2}$/.test(dailyDate)
      ? Number(dailyDate.split("-")[1]) - 1
      : todayMonth;
  const initialSelectedDate =
    dailyDate && /^\d{4}-\d{2}-\d{2}$/.test(dailyDate) ? dailyDate : todayStr;

  const [year, setYear] = useState(initialYear);
  const [month, setMonth] = useState(initialMonth);
  const [selectedDate, setSelectedDate] = useState(initialSelectedDate);

  const isCurrentMonth = year === todayYear && month === todayMonth;

  const handlePrevMonth = () => {
    if (month === 0) {
      setMonth(11);
      setYear((y) => y - 1);
    } else {
      setMonth((m) => m - 1);
    }
  };

  const handleNextMonth = () => {
    if (isCurrentMonth) return;
    if (month === 11) {
      setMonth(0);
      setYear((y) => y + 1);
    } else {
      setMonth((m) => m + 1);
    }
  };

  const monthName = new Date(year, month, 1).toLocaleString("en-US", {
    month: "long",
  });
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const firstDayOfMonth = new Date(year, month, 1);
  // Monday is column 0, Sunday is column 6
  const startingOffset = (firstDayOfMonth.getDay() + 6) % 7;

  const monthPrefix = `${year}-${String(month + 1).padStart(2, "0")}`;
  const completedCount = stats.dailyCompleted.filter((d) =>
    d.startsWith(monthPrefix),
  ).length;

  const handlePlayDate = () => {
    startNewGame("Medium", selectedDate);
    closeModal();
    if (typeof window !== "undefined") {
      window.history.replaceState(null, "", `/?daily=${selectedDate}`);
    }
  };

  return (
    <div className="flex flex-col sm:flex-row w-full min-h-[460px]">
      {/* Left: Trophy presentation */}
      <div className="relative flex flex-col items-center justify-between p-6 sm:p-7 sm:w-[42%] shrink-0 bg-gradient-to-b from-[#0e2c7a] via-[#091f58] to-[#02072d] text-white">
        <h3 className="text-xl font-bold tracking-tight text-white/95 text-center">
          Daily Challenges
        </h3>

        <div className="relative my-4 flex items-center justify-center">
          <div className="absolute inset-0 bg-blue-500/20 blur-xl rounded-full transform scale-90" />
          <Image
            src="/daily-trophy.webp"
            alt="Trophy"
            width={260}
            height={260}
            priority
            className="relative z-10 w-48 h-48 sm:w-52 sm:h-52 object-contain rounded-2xl drop-shadow-[0_15px_30px_rgba(0,0,0,0.5)]"
          />
        </div>

        <p className="text-xs text-blue-200/80 text-center font-medium leading-relaxed">
          Solve daily puzzles & collect monthly trophies.
        </p>
      </div>

      {/* Right: Calendar & Play */}
      <div className="relative flex flex-col justify-between p-6 sm:p-7 flex-1 bg-white">
        {/* Custom Close Button */}
        <button
          type="button"
          onClick={closeModal}
          aria-label="Close dialog"
          className="absolute top-4 right-4 z-10 flex h-8 w-8 items-center justify-center rounded-full text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
        >
          <X className="h-4 w-4" />
        </button>

        <div>
          {/* Month Navigation Header */}
          <div className="flex items-center justify-between pb-4 pr-8">
            <button
              type="button"
              onClick={handlePrevMonth}
              aria-label="Previous month"
              className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-50 text-slate-600 hover:bg-slate-100 transition-colors border border-slate-200/70 cursor-pointer"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>

            <div className="flex flex-col items-center">
              <span className="text-base font-bold text-slate-900 tracking-tight">
                {monthName} {year}
              </span>
              <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-500 mt-0.5">
                <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-500" />
                <span>
                  {completedCount}/{daysInMonth}
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={handleNextMonth}
              disabled={isCurrentMonth}
              aria-label="Next month"
              className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-50 text-slate-600 hover:bg-slate-100 transition-colors border border-slate-200/70 disabled:opacity-20 disabled:cursor-not-allowed cursor-pointer"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>

          {/* Calendar Grid (Monday to Sunday) */}
          <div className="grid grid-cols-7 gap-y-2 sm:gap-y-2.5 gap-x-1 py-2 place-items-center">
            {Array.from({ length: startingOffset }).map((_, i) => (
              <div key={`empty-${i}`} className="h-9 w-9" />
            ))}

            {Array.from({ length: daysInMonth }).map((_, i) => {
              const day = i + 1;
              const dateStr = formatDayStr(year, month, day);
              const isSelected = dateStr === selectedDate;
              const isCompleted = stats.dailyCompleted.includes(dateStr);
              const isToday = dateStr === todayStr;
              const isFuture = isCurrentMonth && day > todayDay;

              return (
                <button
                  key={day}
                  type="button"
                  disabled={isFuture}
                  onClick={() => setSelectedDate(dateStr)}
                  className={`h-9 w-9 rounded-full flex items-center justify-center text-sm font-semibold transition-all relative ${
                    isSelected
                      ? "bg-[#4a72d6] text-white shadow-md shadow-blue-500/25 scale-105"
                      : isCompleted
                      ? "bg-amber-50 text-amber-800 border border-amber-300 hover:bg-amber-100"
                      : isToday
                      ? "text-[#4a72d6] font-bold hover:bg-blue-50 border border-blue-200"
                      : isFuture
                      ? "text-slate-300 cursor-not-allowed"
                      : "text-slate-700 hover:bg-slate-100 cursor-pointer"
                  }`}
                >
                  <span>{day}</span>
                  {isCompleted && !isSelected && (
                    <span className="absolute -top-0.5 -right-0.5 flex h-1.5 w-1.5 rounded-full bg-amber-500" />
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Play Button */}
        <div className="pt-4">
          <button
            type="button"
            onClick={handlePlayDate}
            className="w-full h-11 sm:h-12 bg-[#4a72d6] hover:bg-[#3c62c2] active:scale-[0.99] text-white text-base font-semibold rounded-xl transition shadow-md shadow-blue-500/20 cursor-pointer flex items-center justify-center gap-2"
          >
            Play
          </button>
        </div>
      </div>
    </div>
  );
}

export function DailyChallengeModal() {
  const { activeModal, closeModal, dailyDate } = useSudokuStore();
  const isOpen = activeModal === "daily";

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && closeModal()}>
      <DialogContent
        showCloseButton={false}
        className="p-0 overflow-hidden bg-white border border-slate-200/80 shadow-[0_25px_60px_rgba(0,0,0,0.25)] rounded-3xl w-full sm:max-w-[720px]"
      >
        <DialogHeader className="sr-only">
          <DialogTitle>Daily Challenges</DialogTitle>
        </DialogHeader>

        {isOpen && <DailyChallengeModalContent key={dailyDate || "today"} />}
      </DialogContent>
    </Dialog>
  );
}
