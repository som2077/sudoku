"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";

interface FAQItem {
  question: string;
  answer: string;
}

const faqs: FAQItem[] = [
  {
    question: "Is Sudoku King completely free to play?",
    answer:
      "Yes! Sudoku King is free to download and play. You get access to thousands of puzzles across all difficulty levels, daily challenges, smart hints, and notes with zero upfront cost.",
  },
  {
    question: "Can I play Sudoku King without an internet connection?",
    answer:
      "Absolutely. Sudoku King is designed with full offline support. All logic algorithms and puzzles run directly on your phone, so you can play on flights, subways, or off-grid without WiFi or cellular data.",
  },
  {
    question: "How do the Smart Hints work?",
    answer:
      "Unlike basic apps that simply give you the solution number, our hint engine analyzes the current board state and explains the exact logical technique (e.g. Naked Singles, Hidden Pairs, Pointing Triples) step-by-step so you actually learn how to solve it yourself.",
  },
  {
    question: "Will my streak and trophies sync across my devices?",
    answer:
      "Yes! Your progress, streaks, best times, and collected monthly trophies automatically sync across your Apple and Android devices when signed in with your account.",
  },
  {
    question: "How do I restore my purchase or remove ads?",
    answer:
      "You can upgrade to Sudoku King Pro anytime inside the app for an ad-free experience. If you switch devices, simply go to in-app Settings and tap 'Restore Purchases' with the same Apple ID or Google Play account.",
  },
  {
    question: "How do I contact support or request a feature?",
    answer:
      "We'd love to hear your feedback! You can use our website Contact Form or email us directly at somgautam2077@gmail.com and our team will get back to you promptly.",
  },
];

export function AppFAQ() {
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  const toggleFAQ = (index: number) => {
    setOpenIndex((prev) => (prev === index ? null : index));
  };

  return (
    <section id="faq" className="scroll-mt-16 py-20 sm:py-28 bg-[#faf8f5] border-t border-slate-200/50">
      <div className="max-w-3xl mx-auto px-4 sm:px-6">
        {/* Section Header */}
        <div className="text-center mb-10 sm:mb-14">
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-slate-900">
            Frequently asked questions
          </h2>
          <p className="mt-3 text-sm sm:text-base text-slate-600">
            The questions our support team hears most.
          </p>
        </div>

        {/* FAQ Accordion List */}
        <div className="flex flex-col gap-3.5 sm:gap-4">
          {faqs.map((faq, index) => {
            const isOpen = openIndex === index;
            return (
              <div
                key={faq.question}
                className="rounded-2xl border border-slate-200/90 bg-white shadow-2xs transition-all duration-200 overflow-hidden"
              >
                <button
                  type="button"
                  onClick={() => toggleFAQ(index)}
                  aria-expanded={isOpen}
                  className="w-full text-left p-5 sm:p-6 flex items-center justify-between gap-4 cursor-pointer hover:bg-slate-50/40 transition-colors"
                >
                  <span className="font-semibold text-sm sm:text-base text-slate-900 leading-snug">
                    {faq.question}
                  </span>
                  <span
                    className={`w-7 h-7 rounded-full bg-slate-100 flex items-center justify-center shrink-0 transition-transform duration-200 ${
                      isOpen ? "rotate-180 bg-slate-200 text-slate-900" : "text-slate-500"
                    }`}
                  >
                    <ChevronDown className="w-4 h-4" />
                  </span>
                </button>

                {isOpen && (
                  <div className="px-5 sm:px-6 pb-5 sm:pb-6 pt-1 text-xs sm:text-sm text-slate-600 leading-relaxed border-t border-slate-100/80">
                    {faq.answer}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
