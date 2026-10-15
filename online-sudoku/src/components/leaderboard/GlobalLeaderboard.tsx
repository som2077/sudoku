"use client";

import { useEffect } from "react";
import { useLeaderboardStore } from "@/store/useLeaderboardStore";
import { Trophy, Clock, Medal } from "lucide-react";
import { cn } from "@/lib/utils";

export function GlobalLeaderboard() {
  const { entries, isLoading, timeframe, setTimeframe, fetchLeaderboard } = useLeaderboardStore();

  useEffect(() => {
    fetchLeaderboard();
  }, [fetchLeaderboard]);

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}:${s.toString().padStart(2, "0")}`;
  };

  const getRankBadge = (index: number) => {
    if (index === 0) return <Medal className="w-5 h-5 text-yellow-500" />;
    if (index === 1) return <Medal className="w-5 h-5 text-slate-400" />;
    if (index === 2) return <Medal className="w-5 h-5 text-amber-700" />;
    return <span className="font-mono text-slate-400 font-bold w-5 text-center">{index + 1}</span>;
  };

  return (
    <div className="flex flex-col h-[600px] w-full max-w-[320px] bg-white rounded-[10px] shadow-[0_10px_30px_rgba(52,72,97,0.12)] border-[2.5px] border-[#344861] overflow-hidden">
      <div className="px-4 py-3 bg-[#f0f4f8] border-b-[2.5px] border-[#344861] flex items-center justify-between">
        <div className="flex items-center">
          <Trophy className="w-5 h-5 text-[#344861] mr-2" />
          <h2 className="font-bold text-[#344861] tracking-tight">Top Players</h2>
        </div>
      </div>

      <div className="flex p-2 bg-white border-b border-[#dbe4ed]">
        {(["today", "week", "all_time"] as const).map((t) => (
          <button
            key={t}
            onClick={() => setTimeframe(t)}
            className={cn(
              "flex-1 text-[11px] font-bold py-1.5 px-2 rounded-md capitalize transition-all mx-0.5",
              timeframe === t
                ? "bg-[#344861] text-white shadow-sm"
                : "text-[#64748b] hover:text-[#344861] hover:bg-[#f0f4f8]"
            )}
          >
            {t.replace("_", " ")}
          </button>
        ))}
      </div>

      <div className="flex-1 overflow-y-auto p-2.5 space-y-2 bg-[#f8fafc] scrollbar-thin scrollbar-thumb-[#dbe4ed]">
        {isLoading ? (
          <div className="h-full flex items-center justify-center">
            <div className="w-6 h-6 border-[2.5px] border-[#344861] border-t-transparent rounded-full animate-spin" />
          </div>
        ) : entries.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-[#94a3b8] text-sm p-4 text-center">
            <Trophy className="w-10 h-10 text-[#cbd5e1] mb-2" />
            <p className="font-medium">No scores yet.</p>
            <p className="text-xs mt-1">Be the first to complete a game!</p>
          </div>
        ) : (
          <div>
            {entries.map((entry, idx) => (
              <div
                key={entry.id}
                className={cn(
                  "flex items-center p-2.5 rounded-lg border-[1.5px] transition-all hover:-translate-y-[1px] hover:shadow-sm mb-2",
                  idx === 0 ? "border-[#f59e0b] bg-[#fffbeb] shadow-sm" : 
                  idx === 1 ? "border-[#94a3b8] bg-[#f8fafc]" :
                  idx === 2 ? "border-[#b45309] bg-[#fff7ed]" :
                  "border-[#dbe4ed] bg-white"
                )}
              >
                <div className="flex items-center justify-center w-8 mr-2">
                  {getRankBadge(idx)}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center space-x-1.5 mb-0.5">
                    <span className="text-[9px] uppercase bg-white text-[#475569] px-1 rounded font-bold border border-[#e2e8f0]">
                      {entry.country_code}
                    </span>
                    <span className="text-[13px] font-bold text-[#1e293b] truncate">
                      {entry.username}
                    </span>
                  </div>
                  <div className="flex items-center text-[11px] font-medium text-[#64748b] space-x-3">
                    <span className="capitalize">{entry.difficulty}</span>
                    <span className="flex items-center">
                      <Clock className="w-3 h-3 mr-1" />
                      {formatTime(entry.time_seconds)}
                    </span>
                  </div>
                </div>
                <div className="text-right ml-2 bg-white px-2 py-1 rounded border border-[#e2e8f0]">
                  <div className="text-[13px] font-black text-[#344861] leading-none">{entry.score}</div>
                  <div className="text-[8px] font-bold text-[#94a3b8] uppercase mt-0.5">PTS</div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
