"use client";

import { useVersusStore } from "@/store/useVersusStore";
import { getCountryFlag } from "@/lib/playerProfile";
import { Swords, Clock, AlertTriangle, LogOut, Wifi, WifiOff } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";

export function VersusHeader() {
  const {
    me,
    opponent,
    status,
    elapsedSeconds,
    forfeit,
    leaveRoom,
    connectionStatus,
    mode,
    difficulty,
  } = useVersusStore();

  const router = useRouter();

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  };

  const handleQuit = () => {
    if (status === "playing") {
      if (confirm("Are you sure you want to forfeit this match? Your opponent will win.")) {
        forfeit();
        leaveRoom();
        router.push("/versus");
      }
    } else {
      leaveRoom();
      router.push("/versus");
    }
  };


  const myProgress = me.progress || 0;
  const oppProgress = opponent?.progress || 0;
  const myProgressPercent = Math.min(100, Math.round((myProgress / 81) * 100));
  const oppProgressPercent = Math.min(100, Math.round((oppProgress / 81) * 100));
  const delta = myProgress - oppProgress;

  return (
    <header className="w-full bg-white border-b border-slate-200 sticky top-0 z-30 transition-all">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-2.5">
        {/* Top utility row: Breadcrumb + Status badge + Quit */}
        <div className="flex items-center justify-between gap-2 pb-2 border-b border-slate-100 text-xs">
          <div className="flex min-w-0 items-center gap-1.5 sm:gap-2">
            <Link
              href="/"
              className="font-bold text-slate-900 hover:text-indigo-600 transition-colors flex items-center gap-1 active:scale-95"
            >
              <span>Sudoku</span>
              <span className="text-amber-500 font-extrabold">King</span>
            </Link>
            <span className="hidden text-slate-300 sm:inline">/</span>
            <span className="hidden font-semibold text-slate-700 tracking-tight sm:inline">1 vs 1 Duel</span>
            <span className="shrink-0 rounded-full border border-slate-200 bg-slate-50 px-1.5 sm:px-2.5 py-0.5 text-[9px] sm:text-[10px] font-extrabold tracking-wide text-slate-800">
              {difficulty}
            </span>
            {mode === "bot" ? (
              <span className="shrink-0 rounded-full border border-purple-200/60 bg-purple-50 px-1.5 sm:px-2 py-0.5 text-[9px] sm:text-[10px] font-bold text-purple-700">
                AI Bot
              </span>
            ) : connectionStatus === "connected" ? (
              <span className="inline-flex items-center gap-1 text-[11px] text-emerald-600 font-medium">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                <Wifi className="w-3 h-3" />
                <span className="hidden sm:inline">Live</span>
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 text-[11px] text-amber-600 font-medium">
                <WifiOff className="w-3 h-3" />
                <span className="hidden sm:inline">Connecting</span>
              </span>
            )}
          </div>

          <button
            onClick={handleQuit}
            className="flex shrink-0 items-center gap-1 text-rose-600 hover:text-rose-700 font-semibold px-2 sm:px-2.5 py-1 rounded-full hover:bg-rose-50/80 active:scale-95 transition-all cursor-pointer text-[11px] sm:text-xs"
          >
            <LogOut className="w-3 h-3" />
            <span>{status === "playing" ? "Forfeit" : "Exit"}</span>
          </button>
        </div>

        {/* Live duel status display */}
        <div className="pt-2 pb-1 flex items-center justify-between gap-1.5 sm:gap-4">
          {/* Player 1: You */}
          <div className="flex-1 min-w-0 flex items-center gap-1.5 sm:gap-3" suppressHydrationWarning>
            <div className="relative shrink-0" suppressHydrationWarning>
              <div
                className="w-8 h-8 sm:w-11 sm:h-11 rounded-xl sm:rounded-2xl bg-indigo-600 flex items-center justify-center text-white font-extrabold text-xs sm:text-sm border border-slate-200"
                suppressHydrationWarning
              >
                {me.username.substring(0, 2).toUpperCase()}
              </div>
              <span className="absolute -bottom-1 -right-1 text-[10px] sm:text-xs drop-shadow-xs" suppressHydrationWarning>
                {getCountryFlag(me.countryCode)}
              </span>
            </div>
            <div className="min-w-0 flex-1 truncate" suppressHydrationWarning>
              <span className="font-bold text-slate-900 text-xs sm:text-sm truncate block leading-tight" suppressHydrationWarning>
                {me.username} <span className="text-[10px] text-slate-400 font-normal hidden xs:inline">(You)</span>
              </span>
              <div className="flex items-center gap-1.5 sm:gap-2 text-[10px] sm:text-[11px] text-slate-500 mt-0.5">
                <span className="font-mono font-bold text-indigo-600 tabular-nums">
                  {myProgress}/81
                </span>
                <span className="flex items-center gap-0.5 text-rose-500 font-medium">
                  <AlertTriangle className="w-2.5 h-2.5" />
                  {me.mistakes}/3
                </span>
              </div>
            </div>
          </div>

          {/* Center: Timer Capsule */}
          <div className="shrink-0 flex flex-col items-center justify-center px-1 sm:px-2">
            {status === "playing" ? (
              <div className="flex flex-col items-center">
                <div className="flex items-center gap-1 sm:gap-1.5 px-2.5 sm:px-3.5 py-1 sm:py-1.5 rounded-full bg-slate-900 text-white shadow-2xs">
                  <Clock className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-slate-300 shrink-0" />
                  <span className="font-mono font-bold text-[11px] sm:text-sm tracking-tight tabular-nums">
                    {formatTime(elapsedSeconds)}
                  </span>
                </div>
                {opponent && (
                  <span
                    className={`text-[9px] sm:text-[10px] font-bold mt-0.5 sm:mt-1 tracking-tight tabular-nums whitespace-nowrap ${
                      delta > 0
                        ? "text-emerald-600"
                        : delta < 0
                          ? "text-rose-600"
                          : "text-slate-400"
                    }`}
                  >
                    {delta > 0
                      ? `+${delta} ahead`
                      : delta < 0
                        ? `${Math.abs(delta)} behind`
                        : "Tied race"}
                  </span>
                )}
              </div>
            ) : status === "countdown" ? (
              <div className="px-3 sm:px-4 py-1 sm:py-1.5 rounded-full bg-amber-500/10 text-amber-600 border border-amber-500/20 font-black text-[11px] sm:text-xs uppercase tracking-wider animate-pulse">
                Starting...
              </div>
            ) : (
              <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl sm:rounded-2xl bg-black/[0.04] border border-black/[0.06] text-slate-700 flex items-center justify-center font-black text-xs shadow-2xs">
                <Swords className="w-4 h-4" />
              </div>
            )}
          </div>

          {/* Player 2: Opponent */}
          <div className="flex-1 min-w-0 flex items-center justify-end gap-1.5 sm:gap-3 text-right">
            <div className="min-w-0 flex-1 truncate">
              <span className="font-bold text-slate-900 text-xs sm:text-sm truncate block leading-tight">
                {opponent ? (
                  <>
                    <span>{opponent.username.replace(/\s*\(Bot\)$/i, "")}</span>
                    {opponent.isBot && (
                      <span className="text-[10px] text-purple-600 font-bold ml-1 hidden xs:inline">
                        (Bot)
                      </span>
                    )}
                  </>
                ) : (
                  "Waiting..."
                )}
              </span>
              <div className="flex items-center justify-end gap-1.5 sm:gap-2 text-[10px] sm:text-[11px] text-slate-500 mt-0.5">
                <span className="font-mono font-bold text-rose-600 tabular-nums">
                  {opponent ? `${oppProgress}/81` : "0/81"}
                </span>
                <span className="flex items-center gap-0.5 text-rose-500 font-medium">
                  <AlertTriangle className="w-2.5 h-2.5" />
                  {opponent?.mistakes || 0}/3
                </span>
              </div>
            </div>
            <div className="relative shrink-0">
              <div
                className={`w-8 h-8 sm:w-11 sm:h-11 rounded-xl sm:rounded-2xl flex items-center justify-center font-extrabold text-xs sm:text-sm border border-slate-200 ${
                  opponent
                    ? "bg-rose-500 text-white"
                    : "bg-slate-50 text-slate-400 border-dashed animate-pulse"
                }`}
              >
                {opponent ? opponent.username.substring(0, 2).toUpperCase() : "?"}
              </div>
              {opponent && (
                <span className="absolute -bottom-1 -right-1 text-[10px] sm:text-xs drop-shadow-xs">
                  {getCountryFlag(opponent.countryCode)}
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Apple Fitness Style Tug-of-War Race Track */}
        {status === "playing" && (
          <div className="mt-2 pt-1 pb-0.5">
            <div className="w-full h-2 flex items-center gap-2 overflow-hidden">
              <div className="flex-1 bg-slate-100 rounded-full h-full border border-slate-200 overflow-hidden">
                <div
                  className="h-full bg-indigo-600 transition-all duration-300 ease-out"
                  style={{ width: `${myProgressPercent}%` }}
                />
              </div>
              <div className="flex-1 bg-slate-100 rounded-full h-full border border-slate-200 overflow-hidden">
                <div
                  className="h-full bg-rose-500 transition-all duration-300 ease-out float-right"
                  style={{ width: `${oppProgressPercent}%` }}
                />
              </div>
            </div>
          </div>
        )}
      </div>
    </header>
  );
}
