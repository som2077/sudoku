"use client";

import React from "react";
import { useSudokuStore } from "@/store/useSudokuStore";

interface GuideContent {
  title1: string;
  paragraphs1: string[];
  title2: string;
  paragraphs2: string[];
}

const GUIDE_CONTENT: Record<string, GuideContent> = {
  Medium: {
    title1: "Medium Sudoku puzzles",
    paragraphs1: [
      "Medium Sudoku is a logic puzzle which is harder than an easy one and requires certain tactics to solve it.",
      "Hard and Medium level Sudoku often require certain tactics to solve them. If you started with easy Sudoku, you will soon realize that you have become too quick to deal with these puzzles and want more! At this point, you can move to medium level Sudoku. The rules remain the same for medium Sudoku puzzles. The number from one to nine can appear only once in each of the 9 3x3 squares, in each individual line and in each column. The difference is only in the number of originally displayed figures.",
    ],
    title2: "Tactics to solve medium web Sudoku game",
    paragraphs2: [
      "We would like to give you some tips to help you solve medium Sudoku. When solving printed Sudoku, use different colors for each digit. Thus, it will be easier for you to track whether a figure is really found just once. You can also mark solutions with a symbol that are based on others. This will allow you to track the sequence of your actions and facilitate the game.",
      "If you are playing web Sudoku, special notes are provided on Sudoku King, with which you can put the possible numbers in the appropriate squares and verify the entered data, and then delete or replace it. Also there are tips on the site, using which it won't be a problem for you to solve medium difficulty Sudoku!",
    ],
  },
  Easy: {
    title1: "Easy Sudoku puzzles",
    paragraphs1: [
      "Easy Sudoku is an approachable logic puzzle that serves as the perfect starting point for beginners and casual players looking for a relaxing mental exercise.",
      "In Easy Sudoku, more starting numbers (clues) are pre-filled on the 9x9 grid, giving you plenty of obvious placements right from the start. The classic rules apply: every row, column, and 3x3 box must contain the digits 1 through 9 exactly once, without repetition. Because of the generous number of initial clues, you can solve most cells through straightforward scanning without complex pencil notes.",
    ],
    title2: "Tactics to solve easy web Sudoku game",
    paragraphs2: [
      "The most effective method for solving easy Sudoku is cross-hatching. Pick a frequent number (such as 1 or 9) and look across parallel rows and columns intersecting each 3x3 box. By identifying where that number already exists, you can quickly isolate the single remaining empty cell in that box where the number must go.",
      "On Sudoku King, keep an eye on almost-completed rows, columns, or 3x3 blocks. When only 1 or 2 empty cells remain in a house, simply count the missing digits to complete them instantly. Use the digit completion counters to track your progress and solve easy puzzles in record time!",
    ],
  },
  Hard: {
    title1: "Hard Sudoku puzzles",
    paragraphs1: [
      "Hard Sudoku puzzles are designed for seasoned solvers seeking a genuine test of logic and deduction beyond basic visual scanning.",
      "In Hard Sudoku, significantly fewer starting clues are provided, and you will rarely find immediate single cells through casual inspection alone. Every step requires deliberate focus and logical deduction. The fundamental rules remain identical: fill the 9x9 grid so every row, column, and 3x3 block contains the numbers 1 to 9 without duplicates. The challenge lies in unveiling the hidden connections between empty cells.",
    ],
    title2: "Tactics to solve hard web Sudoku game",
    paragraphs2: [
      "Solving hard Sudoku demands active use of candidate notes (pencil marks). Turn on Notes mode on Sudoku King to note all possible candidates for each empty cell. Look out for Naked Pairs and Hidden Pairs—when two cells in a row, column, or block can only hold the same two digits, those numbers can be eliminated from all other cells in that unit.",
      "Another crucial technique is Pointing Pairs. When candidates for a number within a 3x3 block are confined to a single row or column, that number cannot appear anywhere else along that line outside the block. Combining systematic notes with these reduction methods will crack even the toughest hard puzzles.",
    ],
  },
  Expert: {
    title1: "Expert Sudoku puzzles",
    paragraphs1: [
      "Expert Sudoku is reserved for advanced players who have mastered standard solving strategies and want to tackle high-complexity logic puzzles.",
      "Expert boards feature minimal starting numbers with deep logical inter-dependencies. You will not find simple single candidates or obvious pairs at the start. To make progress, you must construct comprehensive candidate networks across the entire board and identify intricate structural relationships between rows, columns, and blocks.",
    ],
    title2: "Tactics to solve expert web Sudoku game",
    paragraphs2: [
      "Mastering expert Sudoku requires advanced patterns such as the X-Wing and XY-Wing. An X-Wing occurs when a candidate appears exactly twice in two different rows and shares the same columns, forming a rectangle that eliminates that candidate from the rest of those columns.",
      "Utilize Sudoku King's smart hint system when you need to understand the underlying logic behind tough bottlenecks. Keep candidate notes completely up to date, and look for Box-Line Reductions and Naked Triples before diving into advanced chaining techniques.",
    ],
  },
  Master: {
    title1: "Master Sudoku puzzles",
    paragraphs1: [
      "Master Sudoku represents the pinnacle of competitive Sudoku solving, engineered for elite players who thrive on extreme logical deduction.",
      "Master level puzzles push Sudoku mechanics to their theoretical limits. Clue counts are strictly minimized, and symmetrical starting patterns are replaced with deceptive candidate arrangements. Solving these puzzles without guessing requires flawless concentration and a deep mastery of advanced elimination theory.",
    ],
    title2: "Tactics to solve master web Sudoku game",
    paragraphs2: [
      "At this level, standard techniques will only take you so far. You will need to employ Swordfish patterns (3x3 grid extensions of X-Wing), Alternating Inference Chains (AIC), and Medusa coloring to expose candidate contradictions.",
      "Take advantage of notes mode on Sudoku King to map out bi-value cells and look for XY-Chains or W-Wings. Every deduction must be ironclad; avoiding guessing is paramount, as a single faulty assumption can cascade through dozens of interconnected cells.",
    ],
  },
  Fast: {
    title1: "Fast Sudoku puzzles",
    paragraphs1: [
      "Fast Sudoku is a high-speed sprint format created for quick breaks, daily mental warmups, and rapid visual pattern recognition.",
      "With a generous clue distribution, Fast Sudoku lets you experience the pure flow state of continuous number placement. It's the ideal mode when you have 2 to 3 minutes to spare and want to sharpen your reaction time and cognitive agility without complex pencil notation.",
    ],
    title2: "Tactics to solve fast web Sudoku game",
    paragraphs2: [
      "Speed in Sudoku comes from disciplined scanning and rapid keypad inputs. Focus on full houses (rows, columns, or boxes with 7 or 8 numbers already placed) and immediately fill in the obvious blanks.",
      "Use physical keyboard shortcuts (1-9 to input, Backspace to erase, arrow keys to navigate) or Sudoku King's quick keypad. Scan one digit from 1 through 9 sequentially across the whole grid before moving to the next digit to build unstoppable momentum!",
    ],
  },
  Daily: {
    title1: "Daily Sudoku Challenge",
    paragraphs1: [
      "The Daily Sudoku Challenge presents a brand-new, hand-crafted puzzle every single calendar day for solvers worldwide.",
      "Every day features a unique difficulty calibration based on the day of the week, ranging from Monday warmups to Saturday Expert and Sunday Master puzzles. Playing the Daily Challenge allows you to build consecutive daily streaks, collect monthly trophies, and test your skills against players globally.",
    ],
    title2: "Tactics for daily Sudoku challenges",
    paragraphs2: [
      "Unlike casual play, Daily Challenges reward consistency and precision. Because mistakes are tracked toward your final score and streak eligibility, take your time and verify placements before confirming them.",
      "Utilize candidate notes systematically for mid-week and weekend challenges. Check back each day to keep your streak burning, review your completion times on the calendar, and climb the Sudoku King leaderboard!",
    ],
  },
};

export function DifficultyGuideSection() {
  const difficulty = useSudokuStore((s) => s.difficulty);
  const dailyDate = useSudokuStore((s) => s.dailyDate);

  const activeKey = dailyDate ? "Daily" : difficulty;
  const content = GUIDE_CONTENT[activeKey] || GUIDE_CONTENT.Medium;

  return (
    <section className="w-full bg-[#f9fbfc] pt-[20px] pb-12 sm:pb-16 select-text transition-all duration-300">
      <div className="w-full max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <h2 className="text-2xl sm:text-3xl font-bold text-[#2c3e50] tracking-tight mb-4">
          {content.title1}
        </h2>

        <div className="space-y-4 mb-8 text-[15px] sm:text-base text-[#4a5568] leading-relaxed">
          {content.paragraphs1.map((para, idx) => (
            <p key={idx}>{para}</p>
          ))}
        </div>

        <h3 className="text-xl sm:text-2xl font-bold text-[#2c3e50] tracking-tight mb-4 mt-8">
          {content.title2}
        </h3>

        <div className="space-y-4 text-[15px] sm:text-base text-[#4a5568] leading-relaxed">
          {content.paragraphs2.map((para, idx) => (
            <p key={idx}>{para}</p>
          ))}
        </div>
      </div>
    </section>
  );
}
