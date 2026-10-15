"use client";

import { useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { ChevronLeft, ChevronRight, Star } from "lucide-react";
import { useSudokuStore } from "@/store/useSudokuStore";

export function DailyChallengeView() {
  const router = useRouter();
  const { stats, startNewGame } = useSudokuStore();

  const now = new Date();
  const todayYear = now.getFullYear();
  const todayMonth = now.getMonth();
  const todayDay = now.getDate();

  const formatDayStr = (y: number, m: number, d: number) => {
    const mm = String(m + 1).padStart(2, "0");
    const dd = String(d).padStart(2, "0");
    return `${y}-${mm}-${dd}`;
  };

  const todayStr = formatDayStr(todayYear, todayMonth, todayDay);

  const [year, setYear] = useState(todayYear);
  const [month, setMonth] = useState(todayMonth);
  const [selectedDate, setSelectedDate] = useState(todayStr);

  const isCurrentMonth = year === todayYear && month === todayMonth;

  // Month navigation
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

  // Completed count for selected month
  const monthPrefix = `${year}-${String(month + 1).padStart(2, "0")}`;
  const completedCount = stats.dailyCompleted.filter((d) =>
    d.startsWith(monthPrefix),
  ).length;

  const handleSelectDay = (day: number) => {
    const dateStr = formatDayStr(year, month, day);
    setSelectedDate(dateStr);
  };

  const handlePlay = () => {
    startNewGame("Medium", selectedDate);
    router.push(`/?daily=${selectedDate}`);
  };

  return (
    <div className="w-full">
      {/* Main 2-Column Card */}
      <div className="mx-auto max-w-[860px] overflow-hidden rounded-2xl md:rounded-3xl bg-white shadow-[0_10px_35px_rgba(0,0,0,0.06)] border border-slate-100 flex flex-col md:flex-row">
        {/* Left Column: Trophy Presentation */}
        <div className="relative flex flex-col items-center justify-between p-6 sm:p-8 md:w-[46%] shrink-0 bg-gradient-to-b from-[#0e2c7a] via-[#091f58] to-[#02072d] text-white">
          <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-white/95 text-center pt-1 sm:pt-2">
            Daily Challenges
          </h2>

          <div className="relative my-6 sm:my-8 flex items-center justify-center">
            {/* Background Glow */}
            <div className="absolute inset-0 bg-blue-500/20 blur-2xl rounded-full transform scale-90" />
            <Image
              src="/daily-trophy.webp"
              alt="Daily Challenge Trophy"
              width={340}
              height={340}
              priority
              className="relative z-10 w-52 h-52 sm:w-64 sm:h-64 object-contain rounded-2xl drop-shadow-[0_20px_40px_rgba(0,0,0,0.5)]"
            />
          </div>

          <div className="text-xs text-blue-200/80 font-medium tracking-wide">
            Solve daily puzzles & collect monthly trophies
          </div>
        </div>

        {/* Right Column: Interactive Calendar & Play */}
        <div className="flex flex-col justify-between p-6 sm:p-8 flex-1 bg-white">
          <div>
            {/* Month & Stats Header */}
            <div className="flex items-center justify-between pb-5 pt-1">
              <button
                type="button"
                onClick={handlePrevMonth}
                aria-label="Previous month"
                className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-50 text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer border border-slate-200/60"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>

              <div className="flex flex-col items-center">
                <span className="text-base sm:text-lg font-bold text-slate-900 tracking-tight">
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
                className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-50 text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer border border-slate-200/60 disabled:opacity-25 disabled:cursor-not-allowed"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            </div>

            {/* Calendar Numbers Grid (Monday to Sunday) */}
            <div className="grid grid-cols-7 gap-y-2.5 sm:gap-y-3.5 gap-x-1 sm:gap-x-2 py-4 place-items-center">
              {Array.from({ length: startingOffset }).map((_, i) => (
                <div key={`empty-${i}`} className="h-9 w-9 sm:h-10 sm:w-10" />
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
                    onClick={() => handleSelectDay(day)}
                    className={`h-9 w-9 sm:h-10 sm:w-10 rounded-full flex items-center justify-center text-sm font-semibold transition-all relative ${
                      isSelected
                        ? "bg-[#4a72d6] text-white shadow-md shadow-blue-500/25 scale-105"
                        : isCompleted
                        ? "bg-amber-50 text-amber-800 border border-amber-300/80 hover:bg-amber-100"
                        : isToday
                        ? "text-[#4a72d6] font-bold hover:bg-blue-50 border border-blue-200"
                        : isFuture
                        ? "text-slate-300 cursor-not-allowed"
                        : "text-slate-700 hover:bg-slate-100 cursor-pointer"
                    }`}
                  >
                    <span>{day}</span>
                    {isCompleted && !isSelected && (
                      <span className="absolute -top-0.5 -right-0.5 flex h-2 w-2">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-50" />
                        <span className="relative inline-flex rounded-full h-2 w-2 bg-amber-500" />
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Big Blue Play Button */}
          <div className="pt-6">
            <button
              type="button"
              onClick={handlePlay}
              className="w-full h-12 bg-[#4a72d6] hover:bg-[#3c62c2] active:scale-[0.99] text-white text-base font-semibold rounded-xl transition shadow-md shadow-blue-500/20 cursor-pointer flex items-center justify-center gap-2"
            >
              Play
            </button>
          </div>
        </div>
      </div>

      {/* Descriptive Text Section Below Card */}
      <div className="mx-auto max-w-[860px] text-left pt-12 sm:pt-14 pb-8">
        <h2 className="text-2xl sm:text-[28px] font-bold text-slate-900 tracking-tight mb-4">
          Sudoku challenges
        </h2>
        <p className="text-slate-600 text-sm sm:text-base leading-relaxed mb-4">
          Challenge yourself with daily Sudoku! Pick a date on the calendar and enjoy fresh sudoku puzzles every day! You can choose the current date to deal with today&apos;s Sudoku or solve puzzles from the archive for the previous days or months.
        </p>
        <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
          Come back to our kingdom of Sudoku every day and complete <strong className="text-blue-600 font-semibold">Sudoku game of the day</strong>. We publish new puzzles regularly. Train your brain and have fun!
        </p>
      </div>
    </div>
  );
}
