import type { Metadata } from "next";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { DailyChallengeView } from "@/components/challenges/DailyChallengeView";

export const metadata: Metadata = {
  title: "Daily Sudoku Challenges",
  description:
    "Solve daily Sudoku puzzles, track your monthly streak, and earn trophies in Sudoku King daily challenges.",
  alternates: { canonical: "/challenges" },
};

export default function ChallengesPage() {
  return (
    <div className="flex min-h-screen flex-col bg-[#f8fafc] text-foreground selection:bg-blue-500/15 selection:text-blue-900">
      <Navbar />

      <main className="flex-1 pt-24 sm:pt-28 pb-16 px-4 sm:px-6">
        <DailyChallengeView />
      </main>

      <Footer />
    </div>
  );
}
