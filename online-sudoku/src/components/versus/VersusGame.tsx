"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { useVersusStore, saveActiveVersus } from "@/store/useVersusStore";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { VersusHeader } from "./VersusHeader";
import { VersusBoard } from "./VersusBoard";
import { VersusControls } from "./VersusControls";
import { VersusLobby } from "./VersusLobby";
import { VersusResultModal } from "./VersusResultModal";
import { OpponentMiniBoard } from "./OpponentMiniBoard";
import { Swords, Zap, ShieldAlert, Award, WifiOff } from "lucide-react";
import { getCountryFlag } from "@/lib/playerProfile";
import SpotlightCard from "@/components/SpotlightCard";
import CountUp from "@/components/CountUp";
import { ensureOnlineSession } from "@/lib/onlineSession";
import { VersusChat, VersusFloatingReaction } from "./VersusChat";

const emptySubscribe = () => () => {};

function useHasMounted() {
  return useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  );
}

function VersusGameSkeleton() {
  return (
    <div className="flex flex-col min-h-screen bg-[#f9fbfc] font-bricolage font-sans">
      <Navbar />
      <div className="flex-1 flex flex-col items-center justify-center py-32">
        <div className="w-12 h-12 rounded-2xl bg-white border border-slate-200/80 shadow-sm flex items-center justify-center">
          <div className="w-5 h-5 rounded-full border-2 border-indigo-600 border-t-transparent animate-spin" />
        </div>
        <span className="text-xs font-bold text-slate-500 mt-4 tracking-wider uppercase">
          Loading 1 vs 1 Duel Arena...
        </span>
      </div>
      <Footer />
    </div>
  );
}

export function VersusGame() {
  const hasMounted = useHasMounted();
  const [browserOnline, setBrowserOnline] = useState(true);
  const [onlineError, setOnlineError] = useState("");
  const router = useRouter();
  const searchParams = useSearchParams();
  const roomParam = searchParams.get("room");

  const {
    status,
    initRoom,
    tickTimer,
    opponent,
    initialBoard,
    lastOpponentCellIndex,
    restoreSavedVersus,
    opponentDisconnectedAt,
    finishMatch,
    me,
  } = useVersusStore();

  useEffect(() => {
    const update = () => setBrowserOnline(navigator.onLine);
    update();
    window.addEventListener("online", update);
    window.addEventListener("offline", update);
    return () => {
      window.removeEventListener("online", update);
      window.removeEventListener("offline", update);
    };
  }, []);

  // Establish an online player identity before restoring or joining a room.
  useEffect(() => {
    let cancelled = false;
    void ensureOnlineSession()
      .then(async (user) => {
        if (cancelled) return;
        setOnlineError("");
        restoreSavedVersus();

        if (roomParam) {
          const normalized = roomParam.toUpperCase();
          const current = useVersusStore.getState().roomCode;
          if (!current || current !== normalized) {
            initRoom({
              roomCode: normalized,
              mode: "friend",
              isHost: false,
              difficulty: "Medium",
              playerId: user.id,
            });
          }
        }
      })
      .catch((error: unknown) => {
        if (!cancelled) {
          setOnlineError(
            error instanceof Error
              ? error.message
              : "Online play is unavailable.",
          );
        }
      });

    return () => {
      cancelled = true;
    };
  }, [restoreSavedVersus, roomParam, initRoom]);

  // Save active room state when the tab closes or reloads.
  useEffect(() => {
    const handleBeforeUnload = () => {
      saveActiveVersus(useVersusStore.getState());
    };
    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => {
      window.removeEventListener("beforeunload", handleBeforeUnload);
    };
  }, []);

  // Match timer tick
  useEffect(() => {
    if (status !== "playing") return;
    const interval = setInterval(() => {
      tickTimer();
    }, 1000);
    return () => clearInterval(interval);
  }, [status, tickTimer]);

  if (!hasMounted) {
    return <VersusGameSkeleton />;
  }

  if (onlineError) {
    return (
      <div className="flex min-h-screen flex-col bg-[#f9fbfc] font-bricolage font-sans">
        <Navbar />
        <main className="flex flex-1 items-center justify-center px-5 pt-24">
          <div className="max-w-lg rounded-3xl border border-amber-200 bg-amber-50 p-7 text-center">
            <h1 className="text-xl font-bold text-slate-950">
              Connect to online play
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-slate-700">
              {onlineError}
            </p>
            <button
              className="mt-5 rounded-xl bg-slate-950 px-5 py-3 text-sm font-bold text-white"
              onClick={() => window.location.reload()}
            >
              Try again
            </button>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  if (!browserOnline) {
    return (
      <div className="flex min-h-screen flex-col bg-[#f9fbfc] font-bricolage font-sans">
        <Navbar />
        <main className="flex flex-1 items-center justify-center px-4 pt-24">
          <div className="max-w-md w-full rounded-[24px] border border-slate-200/60 bg-white p-8 text-center shadow-[0_8px_30px_rgb(0,0,0,0.04)]">
            <div className="w-16 h-16 mx-auto bg-amber-50 rounded-2xl flex items-center justify-center mb-6">
              <WifiOff className="w-8 h-8 text-amber-500" />
            </div>
            <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
              Connection Lost
            </h1>
            <p className="mt-3 text-[15px] leading-relaxed text-slate-500 max-w-[280px] mx-auto">
              You&apos;ve been disconnected from the match server. Please check
              your internet connection and try again.
            </p>
            <button
              className="mt-8 w-full rounded-2xl bg-indigo-600 px-6 py-3.5 text-[15px] font-bold text-white shadow-sm hover:bg-indigo-700 active:scale-[0.98] transition-all"
              onClick={() => window.location.reload()}
            >
              Reconnect to match
            </button>
            <button
              className="mt-3 w-full rounded-2xl bg-slate-50 px-6 py-3.5 text-[15px] font-bold text-slate-700 border border-slate-200 hover:bg-slate-100 active:scale-[0.98] transition-all"
              onClick={() => router.push("/")}
            >
              Return to home
            </button>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  if (status === "lobby") {
    return (
      <div className="flex flex-col min-h-screen bg-[#f9fbfc] text-slate-900 font-bricolage font-sans">
        <Navbar />
        <main className="flex-1 pt-24 sm:pt-28 md:pt-32 pb-16">
          <VersusLobby />
        </main>
        <Footer />
      </div>
    );
  }

  const oppProgressPercent = opponent
    ? Math.min(100, Math.round((opponent.progress / 81) * 100))
    : 0;

  return (
    <div className="flex flex-col w-full min-h-screen bg-[#f9fbfc] text-slate-900 selection:bg-indigo-500/15 font-bricolage font-sans">
      <VersusHeader />

      {/* Main Duel Stage */}
      <main className="flex-1 container mx-auto max-w-6xl px-2.5 sm:px-6 py-2.5 sm:py-6 flex flex-col items-center">
        <div className="flex flex-col lg:flex-row items-center justify-center gap-3 sm:gap-6 lg:gap-10 w-full">
          {/* Left: 9x9 Sudoku Board */}
          <div className="w-full max-w-[500px] sm:max-w-[520px] flex flex-col items-center justify-center">
            <VersusBoard />
          </div>

          {/* Right: Controls & Opponent Live Tracker */}
          <div className="w-full max-w-[500px] sm:max-w-[520px] flex flex-col items-center lg:items-start gap-2.5 sm:gap-3.5">
            <VersusControls />

            {/* Live Opponent Radar Card - Apple Minimalist */}
            <SpotlightCard
              spotlightColor="rgba(0, 0, 0, 0.05)"
              className="w-full p-3.5 sm:p-5 rounded-2xl bg-white border border-slate-200 shadow-sm"
            >
              <div className="flex items-center justify-between font-bold text-xs text-slate-900 mb-3.5">
                <span className="flex items-center gap-2 font-mono text-[11px] font-bold tracking-tight text-slate-600">
                  <Swords className="h-4 w-4 text-rose-500" />
                  OPPONENT RADAR
                </span>
                <div className="flex items-center gap-2">
                  <VersusFloatingReaction />
                  <span className="text-[11px] text-indigo-600 font-semibold flex items-center gap-2 bg-indigo-50/80 px-3 py-0.5 rounded-full border border-indigo-100">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                    <Zap className="w-3 h-3 text-indigo-500" /> Live
                  </span>
                </div>
              </div>

              {opponent ? (
                <div className="space-y-3.5">
                  {opponentDisconnectedAt && status === "playing" && (
                    <div className="p-3 rounded-2xl bg-amber-50 border border-amber-200 text-amber-900 text-xs font-semibold flex items-center justify-between animate-pulse">
                      <span>⚠️ Opponent disconnected. Reconnecting...</span>
                      <button
                        onClick={() => finishMatch(me, "forfeit")}
                        className="px-3 py-1 bg-amber-600 hover:bg-amber-700 text-white rounded-xl text-[11px] font-bold cursor-pointer transition-colors"
                      >
                        Claim Win
                      </button>
                    </div>
                  )}
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-2xl bg-rose-500 text-white font-black text-xs flex items-center justify-center border border-slate-200">
                        {opponent.username.substring(0, 2).toUpperCase()}
                      </div>
                      <div>
                        <span className="font-bold text-xs sm:text-sm text-slate-900 block leading-tight tracking-tight">
                          {opponent.username}
                        </span>
                        <span className="text-[11px] text-slate-500 font-medium">
                          {getCountryFlag(opponent.countryCode)}{" "}
                          {opponent.countryName}
                        </span>
                      </div>
                    </div>

                    <div className="text-right">
                      <span className="font-mono font-black text-sm sm:text-base text-slate-900 block leading-tight tracking-tight">
                        <CountUp to={opponent.progress} duration={0.3} />{" "}
                        <span className="text-slate-400 text-xs font-normal">
                          / 81
                        </span>
                      </span>
                      <span className="text-[11px] text-rose-600 font-bold tracking-tight">
                        {oppProgressPercent}% Solved
                      </span>
                    </div>
                  </div>

                  {/* Opponent Progress Bar with Apple Minimalist styling */}
                  <div className="w-full bg-slate-100 h-2.5 rounded-full overflow-hidden border border-slate-200">
                    <div
                      className="bg-rose-500 h-full rounded-full transition-all duration-300"
                      style={{ width: `${oppProgressPercent}%` }}
                    />
                  </div>

                  {/* Live Opponent 9x9 Mini Board Heatmap */}
                  <div className="py-2 flex flex-col items-center justify-center">
                    <OpponentMiniBoard
                      initialBoard={initialBoard}
                      solvedIndices={opponent.solvedIndices || []}
                      lastCellIndex={lastOpponentCellIndex ?? undefined}
                    />
                  </div>

                  <div className="flex items-center justify-between text-[11px] text-slate-500 pt-2 border-t border-slate-100">
                    <span className="flex items-center gap-2 font-medium">
                      <ShieldAlert className="w-4 h-4 text-amber-500" />
                      Mistakes:{" "}
                      <strong
                        className={
                          opponent.mistakes >= 2
                            ? "text-rose-600"
                            : "text-slate-700"
                        }
                      >
                        {opponent.mistakes}/3
                      </strong>
                    </span>
                    <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                      {opponent.mistakes >= 2 ? "⚠️ Danger" : "In Flight"}
                    </span>
                  </div>
                </div>
              ) : (
                <div className="text-center py-4 text-xs text-slate-400 font-medium">
                  Waiting for opponent to connect...
                </div>
              )}
            </SpotlightCard>

            {/* 1v1 In-Game Ephemeral Live Chat & Reactions */}
            <VersusChat />

            {/* Rules quick reminder */}
            <div className="w-full p-4 rounded-[20px] bg-amber-50/70 border border-amber-200/60 text-[11px] text-amber-950 flex items-start gap-3 shadow-sm">
              <Award className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
              <div className="leading-snug">
                <strong className="font-bold">Victory:</strong> First to finish
                wins.{" "}
                <strong className="font-bold text-amber-800">
                  3 mistakes = instant knockout.
                </strong>
              </div>
            </div>
          </div>
        </div>
      </main>

      <VersusResultModal />
    </div>
  );
}
