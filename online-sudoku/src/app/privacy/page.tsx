import type { Metadata } from "next";
import Link from "next/link";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { LegalTableOfContents } from "@/components/legal/LegalTableOfContents";
import {
  ArrowLeft,
  CheckCircle2,
  Mail,
} from "lucide-react";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description:
    "Learn how the Sudoku King online Sudoku website handles player, match, challenge, and analytics data.",
  alternates: { canonical: "/privacy" },
};

const SECTIONS = [
  { id: "scope", label: "Scope" },
  { id: "information-processed", label: "Information processed" },
  { id: "how-information-is-used", label: "How information is used" },
  { id: "service-providers", label: "Service providers" },
  { id: "retention-and-choices", label: "Retention & your choices" },
  { id: "security-and-updates", label: "Security & updates" },
];

export default function PrivacyPage() {
  const lastUpdated = "27th of September, 2026";

  return (
    <div className="flex min-h-screen flex-col bg-white text-slate-900 selection:bg-blue-600/10 selection:text-blue-900 font-[family-name:var(--font-inter)]">
      <Navbar />

      <main className="relative flex-1">
        {/* Soft atmospheric gradient matching Cluely header wash */}
        <div
          className="pointer-events-none absolute inset-x-0 top-0 z-0 h-[640px] w-full bg-[linear-gradient(180deg,#DDE2EE_0%,rgba(221,226,238,0.4)_50%,#FFFFFF_100%)]"
          aria-hidden="true"
        />

        <div className="relative mx-auto flex max-w-7xl flex-col px-5 sm:px-8 pt-20 sm:pt-24 md:pt-28 pb-24 md:pb-32">
          {/* Back Link */}
          <div className="mb-8">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-slate-900 transition-colors group"
            >
              <ArrowLeft className="w-3.5 h-3.5 group-hover:-translate-x-0.5 transition-transform" />
              <span>Back to Sudoku King</span>
            </Link>
          </div>

          {/* Hero Title Section */}
          <header className="flex flex-col gap-3 pb-8 md:pb-12 max-w-4xl border-b border-slate-200/80">
            <h1 className="text-4xl sm:text-6xl lg:text-[76px] font-medium tracking-tight text-slate-900 leading-[1.08]">
              Privacy Policy
            </h1>
            <p className="text-base sm:text-xl text-slate-500 font-normal tracking-tight">
              Last updated on <time dateTime="2026-09-27">{lastUpdated}</time>
            </p>
          </header>

          {/* Grid Layout: Main Article + Right-Rail Table of Contents (Cluely Style) */}
          <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_16rem] xl:grid-cols-[minmax(0,1fr)_18rem] gap-12 lg:gap-16 pt-10">
            {/* Left Content Column */}
            <article className="min-w-0 space-y-12 text-[15px] sm:text-[16px] text-slate-600 leading-[1.75]">
              {/* Cluely-style Top Highlight Statement */}
              <div className="rounded-2xl border border-slate-200/80 bg-slate-50/70 p-5 sm:p-6 backdrop-blur-xs">
                <p className="text-base sm:text-lg font-medium text-slate-900 leading-relaxed">
                  This Privacy Policy explains how Sudoku King handles player, match, challenge, and analytics data.
                </p>
                <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                  We are committed to protecting your privacy while providing a great online Sudoku experience.
                </p>
              </div>

              {/* 1. Scope */}
              <section id="scope" className="scroll-mt-28 space-y-4">
                <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-slate-900">
                  Scope
                </h2>
                <p>
                  This policy applies to the Sudoku King website and its online Sudoku games,
                  friend rooms, daily challenges, events, and leaderboards.
                </p>
              </section>

              {/* 2. Information processed */}
              <section id="information-processed" className="scroll-mt-28 space-y-4 pt-4 border-t border-slate-100">
                <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-slate-900">
                  Information processed
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1 mb-4">
                  {[
                    "Player identifier, chosen username, and profile details you provide.",
                    "Match participation, results, rating, challenge attempts, and event progress.",
                    "Technical and usage information used to operate, secure, and improve the website.",
                    "An anonymous session identifier needed to keep online rooms and results secure."
                  ].map((item, idx) => (
                    <div
                      key={idx}
                      className="flex items-start gap-2.5 p-3.5 rounded-xl border border-slate-200/80 bg-slate-50/50"
                    >
                      <CheckCircle2 className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
                      <span className="text-xs sm:text-sm font-medium text-slate-800 leading-snug">
                        {item}
                      </span>
                    </div>
                  ))}
                </div>
                <p>
                  Gameplay, online presence, and results require an internet connection. Do not include
                  sensitive personal information in a username or other public profile field.
                </p>
              </section>

              {/* 3. How information is used */}
              <section id="how-information-is-used" className="scroll-mt-28 space-y-4 pt-4 border-t border-slate-100">
                <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-slate-900">
                  How information is used
                </h2>
                <p>
                  We use this information to run online matches and events, maintain player profiles and
                  leaderboards, prevent abuse, respond to support requests, and understand website usage.
                  Public leaderboard fields such as username, rating, and match results may be visible to
                  other visitors.
                </p>
              </section>

              {/* 4. Service providers */}
              <section id="service-providers" className="scroll-mt-28 space-y-4 pt-4 border-t border-slate-100">
                <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-slate-900">
                  Service providers
                </h2>
                <p>
                  The website stores game preferences in your browser and does not use a hosted authentication service;
                  Firebase Analytics and Vercel Analytics may be used for website usage metrics; and the
                  hosting provider processes requests to serve the website. These providers process data
                  under their own privacy terms.
                </p>
              </section>

              {/* 5. Retention and your choices */}
              <section id="retention-and-choices" className="scroll-mt-28 space-y-4 pt-4 border-t border-slate-100">
                <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-slate-900">
                  Retention and your choices
                </h2>
                <p>
                  Match, challenge, and event records may be retained to preserve rankings and competition
                  history. You can stop using the website at any time. To request access, correction, or
                  deletion of player information, contact us.
                </p>
                <div className="rounded-2xl border border-slate-200/90 bg-white p-5 sm:p-6 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <h3 className="text-base font-semibold text-slate-900">
                      Sudoku King Privacy Team
                    </h3>
                    <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
                      Data Access, Correction &amp; Deletion Requests
                    </p>
                  </div>
                  <a
                    href="mailto:privacy@sudokuking.app?subject=Privacy%20Request"
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-900 text-white hover:bg-slate-800 text-xs font-semibold shadow-xs transition-colors shrink-0"
                  >
                    <Mail className="w-3.5 h-3.5" />
                    <span>privacy@sudokuking.app</span>
                  </a>
                </div>
                <p>
                  Some records may be retained where needed to maintain fair-play records or meet legal
                  obligations.
                </p>
              </section>

              {/* 6. Security and updates */}
              <section id="security-and-updates" className="scroll-mt-28 space-y-4 pt-4 border-t border-slate-100">
                <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-slate-900">
                  Security and updates
                </h2>
                <p>
                  We use reasonable safeguards for information handled by the website. No online service can
                  guarantee absolute security. We may update this policy as the online game changes; the
                  date above indicates the latest revision.
                </p>
              </section>
            </article>

            {/* Right Column: Sticky Table of Contents (Cluely Style) */}
            <LegalTableOfContents
              items={SECTIONS}
              title="On this page"
              supportEmail="privacy@sudokuking.app"
            />
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
