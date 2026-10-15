"use client";

import Image from "next/image";
import { useState, useEffect } from "react";

const features = [
  {
    id: 0,
    title: "Smart Hints That Actually Teach You",
    description:
      "Never get stuck on a difficult cell again. Unlike basic apps that just reveal digits, our smart hint engine explains the exact logical technique step-by-step so you learn and improve.",
    image: "/rightSides/1.png",
    alt: "Sudoku King Smart Hint System",
  },
  {
    id: 1,
    title: "5 Handcrafted Difficulty Levels",
    description:
      "From gentle introductory boards to formidable expert challenges. Each puzzle is symmetrically designed and guaranteed to have a unique, purely logical solution.",
    image: "/rightSides/2.png",
    alt: "Sudoku King Difficulty Levels",
  },
  {
    id: 2,
    title: "Daily Challenges, Streaks & Trophies",
    description:
      "Start your morning with a fresh puzzle every 24 hours. Maintain an unbroken streak, collect exclusive monthly badges, and celebrate your milestones.",
    image: "/rightSides/3.png",
    alt: "Sudoku King Daily Challenges and Streaks",
  },
  {
    id: 3,
    title: "100% Offline Play with Eye-Friendly Themes",
    description:
      "Enjoy peaceful, distraction-free solving anywhere — whether you're on a flight, commuting, or relaxing before bed with Classic Paper, Dark, and OLED themes.",
    image: "/rightSides/1.png",
    alt: "Sudoku King Offline Play & Themes",
  },
];

export function AppScreenshots() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isHovered, setIsHovered] = useState(false);

  useEffect(() => {
    if (isHovered) return;
    const interval = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % features.length);
    }, 6000);
    return () => clearInterval(interval);
  }, [isHovered]);

  return (
    <section
      id="highlights"
      className="scroll-mt-16 py-20 sm:py-28 bg-[#faf8f5] text-slate-900 border-y border-slate-200/50"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        {/* Title */}
        <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-center text-slate-900 mb-12 sm:mb-20">
          What does Sudoku King include?
        </h2>

        {/* 2-Column Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
          {/* Left Column: Phone Showcase */}
          <div className="lg:col-span-5 flex flex-col items-center justify-center">
            <div className="relative w-full max-w-[280px] sm:max-w-[320px] md:max-w-[340px] aspect-[1132/1956] flex items-center justify-center select-none">
              {features.map((feature, idx) => (
                <div
                  key={feature.id}
                  className={`absolute inset-0 transition-all duration-500 ease-out flex items-center justify-center ${
                    idx === activeIndex
                      ? "opacity-100 scale-100 z-10"
                      : "opacity-0 scale-95 pointer-events-none z-0"
                  }`}
                  aria-hidden={idx !== activeIndex}
                >
                  <Image
                    src={feature.image}
                    alt={feature.alt}
                    width={1132}
                    height={1956}
                    priority={idx === 0}
                    className="w-full h-full object-contain drop-shadow-[0_20px_40px_rgba(0,0,0,0.16)]"
                  />
                </div>
              ))}
            </div>

            {/* Pagination Dots */}
            <div className="flex items-center justify-center gap-2.5 mt-8">
              {features.map((_, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setActiveIndex(idx)}
                  aria-label={`Go to slide ${idx + 1}`}
                  className={`w-2.5 h-2.5 rounded-full transition-all duration-300 ${
                    idx === activeIndex
                      ? "bg-slate-900 scale-110"
                      : "bg-slate-300 hover:bg-slate-400"
                  }`}
                />
              ))}
            </div>
          </div>

          {/* Right Column: Stacked Cards */}
          <div className="lg:col-span-7 flex flex-col gap-4 sm:gap-4.5">
            {features.map((feature, idx) => {
              const isActive = idx === activeIndex;
              return (
                <button
                  key={feature.id}
                  type="button"
                  onClick={() => setActiveIndex(idx)}
                  className={`w-full text-left p-6 sm:p-7 rounded-2xl transition-all duration-200 cursor-pointer ${
                    isActive
                      ? "border-2 border-slate-900 bg-[#f4f5f7] shadow-sm"
                      : "border border-slate-200/90 bg-white hover:border-slate-300 hover:bg-slate-50/50 shadow-2xs"
                  }`}
                >
                  <h3 className="text-base sm:text-lg font-bold text-slate-900 tracking-tight">
                    {feature.title}
                  </h3>
                  <p
                    className={`mt-2 text-xs sm:text-sm leading-relaxed ${
                      isActive ? "text-slate-700" : "text-slate-500"
                    }`}
                  >
                    {feature.description}
                  </p>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
