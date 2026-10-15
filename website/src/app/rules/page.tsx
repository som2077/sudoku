import type { Metadata } from "next";
import Link from "next/link";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { RulesTechniqueList } from "@/components/rules/RulesTechniqueList";
import { Sparkles, BookOpen, ArrowRight, Play } from "lucide-react";
import SplitText from "@/components/SplitText";
import SpotlightCard from "@/components/SpotlightCard";

export const metadata: Metadata = {
  title: "Sudoku Rules & Complete Solving Techniques",
  description:
    "Master the rules of Sudoku and all 15 solving strategies from basic Last Free Cell to advanced X-Wing and Swordfish techniques with illustrations and step-by-step guides.",
  keywords: [
    "sudoku rules",
    "how to play sudoku",
    "sudoku solving techniques",
    "sudoku strategies",
    "last free cell",
    "naked singles",
    "x-wing",
    "swordfish",
    "sudoku tutorial",
  ],
  alternates: { canonical: "/rules" },
};

export default function RulesPage() {
  return (
    <div className="flex min-h-screen flex-col bg-white text-slate-900 selection:bg-slate-900 selection:text-white font-bricolage font-sans">
      <Navbar />

      <main className="flex-1">
        {/* ── Top Atmospheric Hero Header ── */}
        <section className="relative overflow-hidden pt-24 sm:pt-28 pb-6 sm:pb-16 bg-[linear-gradient(180deg,#DDE2EE_0%,rgba(221,226,238,0.4)_50%,#FFFFFF_100%)]">
          <div className="container mx-auto max-w-7xl px-4 sm:px-8 relative z-10">
            <div className="max-w-3xl mx-auto text-center">
              {/* Title with React Bits SplitText */}
              <h1 className="text-4xl sm:text-6xl lg:text-[72px] font-medium tracking-tight text-slate-900 leading-[1.08]">
                <SplitText
                  text="Sudoku Rules &"
                  className="inline-block"
                  delay={35}
                  tag="span"
                />{" "}
                <br className="hidden sm:inline" />
                <span className="text-slate-500 font-normal">
                  <SplitText
                    text="Solving Strategies"
                    className="inline-block text-slate-500"
                    delay={35}
                    tag="span"
                  />
                </span>
              </h1>

              {/* Subtitle */}
              <p className="mt-5 sm:mt-6 text-base sm:text-lg text-slate-600 leading-relaxed max-w-2xl mx-auto font-normal">
                From core board mechanics to 15 master-level logical deduction techniques. Illustrated step-by-step with clean board diagrams and detailed walkthroughs.
              </p>

              {/* Action Buttons */}
              <div className="mt-7 sm:mt-8 flex flex-wrap items-center justify-center gap-3">
                <a
                  href="#techniques"
                  className="px-6 py-3 rounded-full bg-slate-900 hover:bg-slate-800 text-white font-medium text-sm shadow-xs transition-all flex items-center gap-2 cursor-pointer"
                >
                  <BookOpen className="w-4 h-4 text-amber-300" />
                  <span>Explore 15 Strategies</span>
                </a>
                <Link
                  href="/#game"
                  className="px-6 py-3 rounded-full bg-white hover:bg-slate-50 text-slate-900 font-medium text-sm border border-slate-200 shadow-xs transition-all flex items-center gap-2"
                >
                  <Play className="w-3.5 h-3.5 text-slate-900 fill-slate-900" />
                  <span>Play Sudoku Now</span>
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* ── Main Content Container ── */}
        <div className="container mx-auto max-w-7xl px-4 sm:px-8 pt-2 sm:pt-8 pb-12 sm:pb-16">
          <RulesTechniqueList />

          {/* ── Bottom CTA Banner with React Bits SpotlightCard ── */}
          <SpotlightCard
            spotlightColor="rgba(255, 255, 255, 0.09)"
            className="mt-20 rounded-3xl bg-slate-900 text-white p-8 sm:p-14 shadow-lg border border-slate-800"
          >
            <div className="absolute -right-20 -bottom-20 w-96 h-96 rounded-full bg-amber-500/10 blur-3xl pointer-events-none" />
            <div className="relative z-10 max-w-2xl">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 text-amber-300 text-xs font-medium mb-5 border border-white/10">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Put Your Logic into Practice</span>
              </div>
              <h2 className="text-3xl sm:text-4xl font-semibold tracking-tight leading-tight">
                Ready to solve your next puzzle?
              </h2>
              <p className="mt-3 text-slate-400 text-sm sm:text-base leading-relaxed font-normal">
                Apply these techniques on real Sudoku boards. Start from Easy levels and progress all the way to Master and Extreme.
              </p>
              <div className="mt-8 flex flex-wrap items-center gap-3.5">
                <Link
                  href="/#game"
                  className="px-6 py-3 rounded-full bg-white text-slate-900 hover:bg-slate-100 font-semibold text-sm shadow-xs transition-all flex items-center gap-2"
                >
                  <span>Start Playing Now</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  href="/rules/last-free-cell"
                  className="px-6 py-3 rounded-full bg-white/10 hover:bg-white/15 text-white font-medium text-sm transition-all border border-white/15"
                >
                  <span>Lesson 1: Last Free Cell</span>
                </Link>
              </div>
            </div>
          </SpotlightCard>
        </div>
      </main>

      <Footer />
    </div>
  );
}
