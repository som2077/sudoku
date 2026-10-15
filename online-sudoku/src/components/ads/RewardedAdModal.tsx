"use client";

import { useState, useEffect } from "react";
import { Play, Sparkles, X, CheckCircle2 } from "lucide-react";
import { GoogleAd } from "./GoogleAd";
import { analytics } from "@/lib/analytics";

interface RewardedAdModalProps {
  isOpen: boolean;
  rewardType: "hint" | "revive";
  onClose: () => void;
  onRewardClaimed: () => void;
}

export function RewardedAdModal({
  isOpen,
  rewardType,
  onClose,
  onRewardClaimed,
}: RewardedAdModalProps) {
  const [secondsLeft, setSecondsLeft] = useState(5);
  const [canClaim, setCanClaim] = useState(false);

  useEffect(() => {
    if (!isOpen) return;

    analytics.trackAdReward("viewed", rewardType);

    // Reset state asynchronously to avoid React warnings about synchronous updates in effect
    setTimeout(() => {
      setSecondsLeft(5);
      setCanClaim(false);
    }, 0);

    const timer = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          setCanClaim(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [isOpen, rewardType]);

  if (!isOpen) return null;

  const rewardTitle =
    rewardType === "hint"
      ? "Unlock 1 Free Smart Hint"
      : "Revive & Clear Mistake";
  const rewardDesc =
    rewardType === "hint"
      ? "Watch this short sponsor announcement to unlock an instant valid Sudoku hint."
      : "Watch this short sponsor announcement to reset a mistake and keep playing.";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="relative w-full max-w-md bg-white rounded-3xl p-6 sm:p-7 shadow-2xl border border-slate-100 flex flex-col items-center text-center">
        {/* Close Button (always available) */}
        <button
          type="button"
          onClick={onClose}
          aria-label="Close ad modal"
          className="absolute top-4 right-4 p-2 rounded-full text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Header Icon */}
        <div className="w-12 h-12 rounded-2xl bg-amber-500/10 text-amber-600 flex items-center justify-center mb-3">
          <Sparkles className="w-6 h-6" />
        </div>

        <h3 className="text-lg sm:text-xl font-bold text-slate-900 tracking-tight">
          {rewardTitle}
        </h3>
        <p className="text-xs text-slate-500 mt-1 max-w-xs">{rewardDesc}</p>

        {/* Sponsor Ad Area */}
        <div className="w-full my-4">
          <GoogleAd
            format="auto"
            slot={process.env.NEXT_PUBLIC_ADSENSE_HINT_SLOT_ID || "4980010224"}
            label="Sponsor Announcement"
          />
        </div>

        {/* Action / Claim Button */}
        {canClaim ? (
          <button
            type="button"
            onClick={() => {
              analytics.trackAdReward("completed", rewardType);
              onRewardClaimed();
              onClose();
            }}
            className="w-full py-3.5 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm shadow-md transition-all flex items-center justify-center gap-2 active:scale-95 cursor-pointer"
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>
              Claim Free {rewardType === "hint" ? "Hint" : "Revive"} Now!
            </span>
          </button>
        ) : (
          <div className="w-full py-3.5 rounded-2xl bg-slate-100 text-slate-500 font-bold text-sm flex items-center justify-center gap-2 select-none">
            <Play className="w-4 h-4 fill-current animate-pulse text-amber-500" />
            <span>Reward unlocks in {secondsLeft}s...</span>
          </div>
        )}
      </div>
    </div>
  );
}
