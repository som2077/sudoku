"use client";

import { useSyncExternalStore, useEffect } from "react";
import { useSudokuKeyboard } from "@/hooks/useSudokuKeyboard";
import { SudokuBoard } from "./SudokuBoard";
import { MobileTopHeader } from "./MobileTopHeader";
import { MobileControls } from "./MobileControls";
import { PopupBottomBar } from "./PopupBottomBar";
import {
  useSudokuStore,
  saveActiveGame,
  getTodayDateStr,
} from "@/store/useSudokuStore";
import { DynamicGameBanner } from "./DynamicGameBanner";

const emptySubscribe = () => () => {};

function useHasMounted() {
  return useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  );
}

function SudokuGameSkeleton() {
  return (
    <div className="flex flex-col w-full relative">
      <div className="w-full flex flex-col items-center">
        <div className="w-full max-w-[500px] sm:max-w-[520px] mx-auto px-1 sm:px-0">
          {/* Header skeleton */}
          <div className="w-full h-12 bg-black rounded-[10px] mb-2 animate-pulse" />

          {/* Board Skeleton */}
          <div className="w-full aspect-square shrink-0 mx-auto">
            <div className="relative w-full aspect-square rounded-[10px] bg-white border-[2.5px] border-[#344861] shadow-none overflow-hidden">
              <div className="grid grid-cols-9 w-full h-full bg-white rounded-[8px] overflow-hidden">
                {Array.from({ length: 81 }).map((_, i) => (
                  <div
                    key={i}
                    className={`w-full h-full bg-transparent ${
                      (i + 1) % 3 === 0 && (i + 1) % 9 !== 0
                        ? "border-r-[2.5px] border-r-[#344861]"
                        : (i + 1) % 9 !== 0
                          ? "border-r border-r-[#dbe4ed]"
                          : ""
                    } ${
                      Math.floor(i / 9) % 3 === 2 && Math.floor(i / 9) !== 8
                        ? "border-b-[2.5px] border-b-[#344861]"
                        : Math.floor(i / 9) !== 8
                          ? "border-b border-b-[#dbe4ed]"
                          : ""
                    }`}
                  />
                ))}
              </div>
            </div>
          </div>

          {/* Controls skeleton */}
          <div className="w-full bg-white rounded-[10px] border border-slate-200/90 shadow-[0_12px_30px_rgba(0,0,0,0.16)] p-3.5 -mt-2.5 flex flex-col gap-3">
            <div className="grid grid-cols-4 place-items-center py-0.5">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="w-10 h-10 rounded-full bg-slate-100" />
              ))}
            </div>
            <div className="grid grid-cols-9 gap-1 place-items-center">
              {Array.from({ length: 9 }).map((_, i) => (
                <div key={i} className="w-full h-11 rounded-lg bg-slate-100" />
              ))}
            </div>
            <div className="w-full h-12 rounded-[12px] bg-[#5271b4] opacity-90" />
          </div>
        </div>
      </div>
    </div>
  );
}

function SudokuGameContent() {
  useSudokuKeyboard();
  const isSidebar = useSudokuStore((s) => s.settings.layoutMode === "sidebar");

  useEffect(() => {
    // When website starts/loads, ensure Classic Side is active
    if (useSudokuStore.getState().settings.layoutMode !== "sidebar") {
      useSudokuStore.getState().updateSettings({ layoutMode: "sidebar" });
    }

    const todayStr = getTodayDateStr();
    let urlDaily: string | null = null;

    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      urlDaily = params.get("daily");
    }

    if (urlDaily) {
      // 1. If daily challenge date is specified in URL, try restoring saved progress for that exact date
      const restored = useSudokuStore.getState().restoreSavedGame(urlDaily);
      if (!restored && useSudokuStore.getState().dailyDate !== urlDaily) {
        useSudokuStore.getState().startNewGame(undefined, urlDaily);
      }
    } else {
      // 2. Normal visit: restore saved game (or start today's daily if none or expired)
      const restored = useSudokuStore.getState().restoreSavedGame();
      if (!restored) {
        if (useSudokuStore.getState().dailyDate !== todayStr) {
          useSudokuStore.getState().startNewGame(undefined, todayStr);
        }
      }
    }

    const handleBeforeUnload = () => {
      saveActiveGame(useSudokuStore.getState());
    };

    const handlePopState = () => {
      const params = new URLSearchParams(window.location.search);
      const currentUrlDaily = params.get("daily");
      const currentState = useSudokuStore.getState();

      if (currentUrlDaily) {
        if (currentState.dailyDate !== currentUrlDaily) {
          const restored = currentState.restoreSavedGame(currentUrlDaily);
          if (!restored) {
            currentState.startNewGame(undefined, currentUrlDaily);
          }
        }
      } else {
        const currentToday = getTodayDateStr();
        if (currentState.dailyDate !== currentToday) {
          const restored = currentState.restoreSavedGame();
          if (!restored) {
            currentState.startNewGame(undefined, currentToday);
          }
        }
      }
    };

    window.addEventListener("beforeunload", handleBeforeUnload);
    window.addEventListener("popstate", handlePopState);

    return () => {
      window.removeEventListener("beforeunload", handleBeforeUnload);
      window.removeEventListener("popstate", handlePopState);
    };
  }, []);

  if (isSidebar) {
    return (
      <div className="flex flex-col w-full relative">
        <div className="w-full flex flex-col items-center">
          <div className="w-full max-w-[500px] sm:max-w-[520px] mx-auto px-1 sm:px-0">
            {/* Dynamic rotating heading banner */}
            <DynamicGameBanner />

            {/* Top Header (Black pill bar with Difficulty, Mistakes, Time) */}
            <MobileTopHeader />

            {/* Board */}
            <div className="w-full aspect-square shrink-0 mx-auto">
              <SudokuBoard />
            </div>

            {/* Controls directly under board (Tools, 1-9 keypad, New Game / Pause / Settings) */}
            <div className="w-full mx-auto pt-1">
              <MobileControls />
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col w-full relative">
      <div className="w-full flex flex-col items-center">
        <div className="w-full max-w-[500px] sm:max-w-[520px] mx-auto px-1 sm:px-0">
          {/* Dynamic rotating heading banner */}
          <DynamicGameBanner />

          {/* Top Header (Black pill bar with Difficulty, Mistakes, Time) */}
          <MobileTopHeader />

          {/* Board */}
          <div className="w-full aspect-square shrink-0 mx-auto">
            <SudokuBoard />
          </div>

          {/* Popup Bottom Bar (Blue pill with New Game, Pause, Settings) */}
          <PopupBottomBar />
        </div>
      </div>
    </div>
  );
}

export function SudokuGame() {
  const hasMounted = useHasMounted();

  if (!hasMounted) {
    return <SudokuGameSkeleton />;
  }

  return <SudokuGameContent />;
}
