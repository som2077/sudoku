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
                  href="/versus?mode=bot"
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

          {/* ── Strategy Comparison Matrix (AEO Table Snippet Target) ── */}
          <section className="mt-16 sm:mt-24">
            <div className="max-w-3xl mb-8">
              <span className="text-xs font-semibold tracking-wider uppercase text-blue-600 font-mono">
                Comparative Reference
              </span>
              <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-slate-900 mt-1">
                Sudoku Solving Techniques Comparison Table
              </h2>
              <p className="mt-2 text-sm sm:text-base text-slate-600">
                Compare deduction techniques by difficulty level, geometric pattern recognition, and candidate elimination power.
              </p>
            </div>

            <div className="overflow-x-auto rounded-2xl border border-slate-200/80 bg-white shadow-2xs">
              <table className="w-full text-left text-sm text-slate-700">
                <thead className="bg-slate-50/80 text-xs font-semibold text-slate-900 uppercase border-b border-slate-200">
                  <tr>
                    <th scope="col" className="px-5 py-4">Technique</th>
                    <th scope="col" className="px-5 py-4">Difficulty</th>
                    <th scope="col" className="px-5 py-4">Pattern Type</th>
                    <th scope="col" className="px-5 py-4">Elimination Power</th>
                    <th scope="col" className="px-5 py-4 text-right">Guide</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {[
                    { name: "Last Free Cell", diff: "Beginner", diffColor: "bg-emerald-50 text-emerald-700 border-emerald-200", pattern: "Single House Scan", power: "Immediate Placement", slug: "last-free-cell" },
                    { name: "Last Remaining Cell", diff: "Beginner", diffColor: "bg-emerald-50 text-emerald-700 border-emerald-200", pattern: "Box Cross-Hatching", power: "Immediate Placement", slug: "last-remaining-cell" },
                    { name: "Last Possible Number", diff: "Beginner", diffColor: "bg-emerald-50 text-emerald-700 border-emerald-200", pattern: "Cell Row/Col/Box Intersection", power: "Immediate Placement", slug: "last-possible-number" },
                    { name: "Obvious Singles", diff: "Beginner", diffColor: "bg-emerald-50 text-emerald-700 border-emerald-200", pattern: "Solitary Candidate in Cell", power: "Direct Placement", slug: "obvious-singles" },
                    { name: "Obvious Pairs", diff: "Beginner", diffColor: "bg-emerald-50 text-emerald-700 border-emerald-200", pattern: "2 Candidates in 2 Cells", power: "House Candidate Elimination", slug: "obvious-pairs" },
                    { name: "Obvious Triples", diff: "Intermediate", diffColor: "bg-amber-50 text-amber-700 border-amber-200", pattern: "3 Candidates in 3 Cells", power: "House Candidate Elimination", slug: "obvious-triples" },
                    { name: "Hidden Singles", diff: "Intermediate", diffColor: "bg-amber-50 text-amber-700 border-amber-200", pattern: "Unique Candidate in Unit", power: "Guaranteed Placement", slug: "hidden-singles" },
                    { name: "Hidden Pairs", diff: "Intermediate", diffColor: "bg-amber-50 text-amber-700 border-amber-200", pattern: "Twin Digits Trapped in 2 Cells", power: "Strips Extraneous Notes", slug: "hidden-pairs" },
                    { name: "Hidden Triples", diff: "Intermediate", diffColor: "bg-amber-50 text-amber-700 border-amber-200", pattern: "Three Digits Trapped in 3 Cells", power: "Strips Extraneous Notes", slug: "hidden-triples" },
                    { name: "Pointing Pairs", diff: "Intermediate", diffColor: "bg-amber-50 text-amber-700 border-amber-200", pattern: "Box-to-Line Collinearity", power: "Row/Col Elimination", slug: "pointing-pairs" },
                    { name: "Pointing Triples", diff: "Intermediate", diffColor: "bg-amber-50 text-amber-700 border-amber-200", pattern: "Box-to-Line Collinearity", power: "Row/Col Elimination", slug: "pointing-triples" },
                    { name: "X-Wing", diff: "Advanced", diffColor: "bg-indigo-50 text-indigo-700 border-indigo-200", pattern: "2x2 Parallel Lines Rectangle", power: "Perpendicular Line Elimination", slug: "x-wing" },
                    { name: "Y-Wing (XY-Wing)", diff: "Advanced", diffColor: "bg-indigo-50 text-indigo-700 border-indigo-200", pattern: "Bent Triplet Pivot + Pincers", power: "Intersecting Cell Elimination", slug: "y-wing" },
                    { name: "Swordfish", diff: "Advanced", diffColor: "bg-indigo-50 text-indigo-700 border-indigo-200", pattern: "3x3 Tri-Row Grid Extension", power: "Multi-Column Elimination", slug: "swordfish" },
                  ].map((tech) => (
                    <tr key={tech.slug} className="hover:bg-slate-50/70 transition-colors">
                      <td className="px-5 py-3.5 font-medium text-slate-900">{tech.name}</td>
                      <td className="px-5 py-3.5">
                        <span className={`inline-block px-2.5 py-0.5 rounded-full text-xs font-semibold border ${tech.diffColor}`}>
                          {tech.diff}
                        </span>
                      </td>
                      <td className="px-5 py-3.5 text-slate-600">{tech.pattern}</td>
                      <td className="px-5 py-3.5 text-slate-600">{tech.power}</td>
                      <td className="px-5 py-3.5 text-right">
                        <Link
                          href={`/rules/${tech.slug}`}
                          className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:text-blue-800 transition-colors"
                        >
                          Learn
                          <ArrowRight className="w-3 h-3" />
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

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
                  href="/versus?mode=bot"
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
