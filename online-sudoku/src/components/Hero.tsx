"use client";

import { SudokuGame } from "@/components/game/SudokuGame";

export function Hero() {
  return (
    <section
      className="relative w-full overflow-hidden px-2 sm:px-4 pt-24 sm:pt-28 pb-10 flex flex-col items-center bg-cover bg-top bg-no-repeat"
      style={{
        backgroundImage:
          "radial-gradient(50% 45% at 50% -5%, #4facfe 0%, #6ec2f6 45%, #a8dcf0 75%, #f9fbfc 100%), url('/homscreen.webp')",
        backgroundBlendMode: "multiply",
      }}
    >
      <h1 className="sr-only">
        Sudoku King: Play Free Online Sudoku Puzzles & Real-Time Multiplayer
        Duels
      </h1>

      <div className="relative z-10 w-full max-w-[1600px] mx-auto flex items-start justify-center gap-6">
        {/* Center Column: Game Board */}
        <div className="dashboard-col hero-animate-entrance flex-1 flex flex-col items-center w-full max-w-4xl">
          <SudokuGame />
        </div>
      </div>
    </section>
  );
}
