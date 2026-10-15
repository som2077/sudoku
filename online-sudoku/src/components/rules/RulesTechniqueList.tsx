"use client";

import { useState, useMemo, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  BookOpen,
  CheckCircle2,
  ChevronRight,
  GraduationCap,
  Search,
  Sparkles,
} from "lucide-react";
import {
  foundationalRules,
  sudokuTechniques,
  type SudokuTechnique,
} from "@/data/sudokuRulesData";
import { trackEvent } from "@/lib/analytics";
import SpotlightCard from "@/components/SpotlightCard";

type DifficultyFilter = "All" | "Beginner" | "Intermediate" | "Advanced";

export function RulesTechniqueList() {
  const [activeFilter, setActiveFilter] = useState<DifficultyFilter>("All");
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      const filter = params.get("filter");
      if (
        filter === "Beginner" ||
        filter === "Intermediate" ||
        filter === "Advanced"
      ) {
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setActiveFilter(filter);
      }
    }
  }, []);

  const filteredTechniques = useMemo(() => {
    return sudokuTechniques.filter((tech) => {
      const matchesDifficulty =
        activeFilter === "All" || tech.difficulty === activeFilter;
      const matchesSearch =
        searchQuery.trim() === "" ||
        tech.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        tech.shortDescription.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesDifficulty && matchesSearch;
    });
  }, [activeFilter, searchQuery]);

  const difficultyCounts = useMemo(() => {
    return {
      All: sudokuTechniques.length,
      Beginner: sudokuTechniques.filter((t) => t.difficulty === "Beginner")
        .length,
      Intermediate: sudokuTechniques.filter(
        (t) => t.difficulty === "Intermediate",
      ).length,
      Advanced: sudokuTechniques.filter((t) => t.difficulty === "Advanced")
        .length,
    };
  }, []);

  return (
    <div className="space-y-16 font-bricolage font-sans">
      {/* ── 1. Foundational Rules Section ── */}
      <section className="rounded-3xl border border-slate-200/80 bg-slate-50/60 p-6 sm:p-10 shadow-2xs backdrop-blur-xs">
        <div className="max-w-3xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white text-slate-700 text-xs font-medium border border-slate-200 shadow-2xs mb-4">
            <Sparkles className="w-3.5 h-3.5 text-amber-500" />
            <span>The Foundations</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-semibold text-slate-900 tracking-tight">
            {foundationalRules.title}
          </h2>
          <p className="mt-2 text-slate-600 text-sm sm:text-base leading-relaxed">
            {foundationalRules.subtitle}
          </p>
        </div>

        {/* Core Rules Grid with React Bits SpotlightCard */}
        <div className="mt-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
          {foundationalRules.basicRules.map((rule) => (
            <SpotlightCard
              key={rule.id}
              spotlightColor="rgba(15, 23, 42, 0.04)"
              className="flex items-start gap-4 p-5 rounded-2xl bg-white border border-slate-200/70 hover:border-slate-300 hover:shadow-xs transition-all"
            >
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-slate-900 text-white font-mono text-xs font-semibold shadow-xs">
                {rule.id}
              </div>
              <div>
                <h3 className="font-semibold text-slate-900 text-sm sm:text-base">
                  {rule.title}
                </h3>
                <p className="text-slate-600 text-xs sm:text-sm mt-1 leading-relaxed font-normal">
                  {rule.description}
                </p>
              </div>
            </SpotlightCard>
          ))}

          {/* Golden Principle Banner with React Bits SpotlightCard */}
          <SpotlightCard
            spotlightColor="rgba(255, 255, 255, 0.08)"
            className="flex items-start gap-4 p-5 rounded-2xl bg-slate-900 text-white border border-slate-800 md:col-span-2 lg:col-span-2 shadow-xs"
          >
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-white/10 text-amber-300 shadow-xs">
              <CheckCircle2 className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-semibold text-white text-sm sm:text-base">
                The Golden Principle
              </h3>
              <p className="text-slate-300 text-xs sm:text-sm mt-1 leading-relaxed font-normal">
                Sudoku is entirely a game of pure deduction and logic. There is
                never any need to guess. Every single cell can be solved with
                confidence by eliminating candidates and applying the techniques
                below step-by-step.
              </p>
            </div>
          </SpotlightCard>
        </div>
      </section>

      {/* ── 2. Techniques Header & Search/Filters ── */}
      <section id="techniques" className="scroll-mt-24">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-6 border-b border-slate-200/80">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-100 text-slate-700 text-xs font-medium border border-slate-200 mb-3">
              <GraduationCap className="w-3.5 h-3.5 text-slate-900" />
              <span>15 Solving Techniques</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-semibold text-slate-900 tracking-tight">
              Master Every Strategy
            </h2>
            <p className="text-slate-500 text-sm sm:text-base mt-1 font-normal">
              Explore step-by-step guides and high-resolution board
              illustrations.
            </p>
          </div>

          {/* Search bar */}
          <div className="relative w-full md:w-80">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search techniques or rules..."
              className="w-full pl-10 pr-4 py-2.5 text-sm rounded-full border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-slate-900/10 focus:border-slate-900 transition-all placeholder:text-slate-400 shadow-2xs"
            />
          </div>
        </div>

        {/* Filter Pills */}
        <div className="flex flex-wrap items-center gap-2 mt-6">
          {(
            [
              "All",
              "Beginner",
              "Intermediate",
              "Advanced",
            ] as DifficultyFilter[]
          ).map((tab) => {
            const isActive = activeFilter === tab;
            return (
              <button
                key={tab}
                onClick={() => {
                  setActiveFilter(tab);
                  trackEvent("rules_filter_changed", { difficulty: tab });
                }}
                className={`px-4 py-2 rounded-full text-xs sm:text-sm font-medium transition-all cursor-pointer flex items-center gap-2 ${
                  isActive
                    ? "bg-slate-900 text-white shadow-xs"
                    : "bg-slate-100 hover:bg-slate-200/80 text-slate-600 border border-slate-200/60"
                }`}
              >
                <span>{tab}</span>
                <span
                  className={`px-2 py-0.5 rounded-full text-[11px] font-mono ${
                    isActive
                      ? "bg-white/20 text-white"
                      : "bg-white text-slate-500 border border-slate-200/50"
                  }`}
                >
                  {difficultyCounts[tab]}
                </span>
              </button>
            );
          })}
        </div>

        {/* ── 3. Techniques Cards Grid ── */}
        {filteredTechniques.length === 0 ? (
          <div className="text-center py-20 bg-slate-50/70 rounded-3xl border border-dashed border-slate-200 mt-8">
            <BookOpen className="w-10 h-10 text-slate-300 mx-auto mb-3" />
            <p className="text-slate-700 font-semibold">No techniques found</p>
            <p className="text-slate-400 text-sm mt-1 font-normal">
              Try adjusting your search keyword or difficulty filter.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-7 mt-8">
            {filteredTechniques.map((tech) => (
              <TechniqueCard key={tech.id} technique={tech} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

function TechniqueCard({ technique }: { technique: SudokuTechnique }) {
  const badgeColor =
    technique.difficulty === "Beginner"
      ? "bg-emerald-50 text-emerald-700 border-emerald-200/70"
      : technique.difficulty === "Intermediate"
        ? "bg-amber-50 text-amber-700 border-amber-200/70"
        : "bg-indigo-50 text-indigo-700 border-indigo-200/70";

  return (
    <SpotlightCard
      spotlightColor="rgba(15, 23, 42, 0.05)"
      className="group rounded-3xl border border-slate-200/80 bg-white shadow-2xs hover:shadow-lg hover:-translate-y-1 hover:border-slate-300 transition-all duration-300"
    >
      <Link
        href={`/rules/${technique.slug}`}
        onClick={() => {
          trackEvent("technique_card_clicked", {
            slug: technique.slug,
            difficulty: technique.difficulty,
            title: technique.title,
          });
        }}
        className="flex flex-col h-full"
      >
        {/* Thumbnail preview */}
        <div className="relative aspect-[16/10] w-full bg-slate-50 border-b border-slate-100 overflow-hidden flex items-center justify-center p-4">
          <Image
            src={technique.thumbnail}
            alt={technique.title}
            width={280}
            height={160}
            className="object-contain max-h-full group-hover:scale-105 transition-transform duration-300"
          />

          {/* Number badge */}
          <div className="absolute top-3 left-3 flex h-7 w-7 items-center justify-center rounded-xl bg-white/95 backdrop-blur-xs text-slate-900 font-mono text-xs font-bold shadow-xs border border-slate-200/60">
            {technique.id}
          </div>
        </div>

        {/* Card Content */}
        <div className="flex-1 p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2.5 mb-3">
              <span
                className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${badgeColor}`}
              >
                {technique.difficulty}
              </span>
              {technique.images.length > 0 && (
                <span className="text-[11px] text-slate-400 font-medium">
                  {technique.images.length}{" "}
                  {technique.images.length === 1 ? "diagram" : "diagrams"}
                </span>
              )}
            </div>

            <h3 className="font-semibold text-slate-900 text-lg tracking-tight group-hover:text-slate-600 transition-colors">
              {technique.title}
            </h3>

            <p className="mt-2 text-slate-500 text-xs sm:text-sm line-clamp-3 leading-relaxed font-normal">
              {technique.shortDescription}
            </p>
          </div>

          <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between text-xs font-medium text-slate-900">
            <span className="group-hover:translate-x-0.5 transition-transform flex items-center gap-1 font-semibold text-slate-900">
              Read Technique Guide
            </span>
            <div className="flex h-7 w-7 items-center justify-center rounded-full bg-slate-100 group-hover:bg-slate-900 group-hover:text-white transition-colors">
              <ChevronRight className="w-3.5 h-3.5" />
            </div>
          </div>
        </div>
      </Link>
    </SpotlightCard>
  );
}
