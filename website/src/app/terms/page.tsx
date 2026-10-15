import type { Metadata } from "next";
import Link from "next/link";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { LegalTableOfContents } from "@/components/legal/LegalTableOfContents";
import {
  ArrowLeft,
  CheckCircle2,
  Scale,
  CreditCard,
  ShieldAlert,
  HelpCircle,
  FileText,
  Mail,
} from "lucide-react";

export const metadata: Metadata = {
  title: "Terms of Service | Sudoku King",
  description:
    "Read the terms, conditions, and usage policies for Sudoku King across mobile and web platforms. Learn about in-app purchases, subscriptions, and fair play.",
  keywords: [
    "sudoku king terms",
    "terms of service",
    "terms and conditions",
    "sudoku king rules and conditions",
    "in-app purchases terms",
  ],
  alternates: { canonical: "/terms" },
};

const SECTIONS = [
  { id: "acceptance", label: "Acceptance of Terms" },
  { id: "eligibility", label: "Eligibility & Account Use" },
  { id: "intellectual-property", label: "Intellectual Property Rights" },
  { id: "purchases-subscriptions", label: "In-App Purchases & Subscriptions" },
  { id: "user-conduct", label: "User Conduct & Fair Play" },
  { id: "third-party-services", label: "Third-Party Services & Ads" },
  { id: "warranty-disclaimers", label: "Disclaimers of Warranty" },
  { id: "limitation-liability", label: "Limitation of Liability" },
  { id: "termination", label: "Termination" },
  { id: "governing-law", label: "Governing Law & Disputes" },
  { id: "changes-to-terms", label: "Changes to Terms" },
  { id: "contact-us", label: "Contact Us" },
];

export default function TermsPage() {
  const lastUpdated = "9th of September, 2026";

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
              Terms of Service
            </h1>
            <p className="text-base sm:text-xl text-slate-500 font-normal tracking-tight">
              Last updated on <time dateTime="2026-09-09">{lastUpdated}</time>
            </p>
          </header>

          {/* Grid Layout: Main Article + Right-Rail Table of Contents (Cluely Style) */}
          <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_16rem] xl:grid-cols-[minmax(0,1fr)_18rem] gap-12 lg:gap-16 pt-10">
            {/* Left Content Column */}
            <article className="min-w-0 space-y-12 text-[15px] sm:text-[16px] text-slate-600 leading-[1.75]">
              {/* Cluely-style Top Highlight Statement */}
              <div className="rounded-2xl border border-slate-200/80 bg-slate-50/70 p-5 sm:p-6 backdrop-blur-xs">
                <p className="text-base sm:text-lg font-medium text-slate-900 leading-relaxed">
                  These Terms of Service govern your access to and use of Sudoku King across web and mobile platforms.
                </p>
                <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                  By downloading, installing, or playing Sudoku King, you agree to these fair play standards,
                  intellectual property terms, and subscription billing policies.
                </p>
              </div>

              {/* 1. Acceptance */}
              <section id="acceptance" className="scroll-mt-28 space-y-4">
                <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-slate-900">
                  Acceptance of Terms
                </h2>
                <p>
                  These Terms and Conditions (&quot;Terms&quot;) constitute a legally binding agreement
                  between you (&quot;User&quot;, &quot;you&quot;, or &quot;your&quot;) and Imperial Tech
                  (&quot;we&quot;, &quot;us&quot;, or &quot;our&quot;), governing your access to and use of the{" "}
                  <strong>Sudoku King</strong> mobile application, website (https://sudokuking.imperialtech.me),
                  and any related features, puzzles, tools, and content (collectively, the &quot;Service&quot;).
                </p>
                <p>
                  By accessing or using the Service, you confirm that you have read, understood, and agree to
                  be bound by these Terms and our{" "}
                  <Link href="/privacy" className="text-blue-600 font-semibold underline hover:text-blue-700">
                    Privacy Policy
                  </Link>
                  . If you do not agree to these Terms, you must discontinue using the Service immediately.
                </p>
              </section>

              {/* 2. Eligibility */}
              <section id="eligibility" className="scroll-mt-28 space-y-4 pt-4 border-t border-slate-100">
                <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-slate-900">
                  Eligibility & Account Use
                </h2>
                <p>
                  You must be at least 13 years of age (or the legal age of digital consent in your jurisdiction)
                  to use Sudoku King. If you are between the ages of 13 and 18, you represent that you have
                  received consent from your parent or legal guardian to access and play our puzzles.
                </p>
                <p>
                  Sudoku King is designed without requiring mandatory account creation. Your game progress,
                  solved board statistics, pencil marks, and win streaks are saved directly on your device.
                  You are solely responsible for securing your device and managing your local storage.
                </p>
              </section>

              {/* 3. Intellectual Property */}
              <section id="intellectual-property" className="scroll-mt-28 space-y-4 pt-4 border-t border-slate-100">
                <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-slate-900">
                  Intellectual Property Rights
                </h2>
                <p>
                  The Service, including its distinctive board UI design, solver algorithms, sound effects,
                  typography, icons, animations, graphics, and brand trademarks (&quot;Sudoku King&quot;),
                  are the exclusive intellectual property of Imperial Tech and protected by international
                  copyright and trademark conventions.
                </p>
                <p>
                  We grant you a revocable, limited, non-exclusive, non-transferable license to play Sudoku King
                  strictly for your personal, non-commercial entertainment. You may not copy, modify, distribute,
                  or create derivative works from our software without prior written authorization.
                </p>
              </section>

              {/* 4. Purchases & Subscriptions */}
              <section id="purchases-subscriptions" className="scroll-mt-28 space-y-4 pt-4 border-t border-slate-100">
                <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-slate-900">
                  In-App Purchases & Subscriptions
                </h2>
                <p>
                  Sudoku King provides optional digital purchases and subscriptions to enhance your puzzle experience:
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
                  <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs">
                    <h3 className="text-sm font-semibold text-slate-900">
                      Consumable Bundles
                    </h3>
                    <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">
                      Hint packs, auto-check boosters, and undo tokens purchased for immediate gameplay use.
                    </p>
                  </div>
                  <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs">
                    <h3 className="text-sm font-semibold text-slate-900">
                      VIP Memberships
                    </h3>
                    <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">
                      Weekly, monthly, or annual subscriptions offering ad-free play, unlimited hints, and daily bonuses.
                    </p>
                  </div>
                  <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs">
                    <h3 className="text-sm font-semibold text-slate-900">
                      Lifetime Unlock
                    </h3>
                    <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">
                      One-time purchase that permanently eliminates third-party advertisements on your device.
                    </p>
                  </div>
                </div>

                {/* Billing Callout Box */}
                <div className="rounded-2xl border border-slate-200/90 bg-slate-50/70 p-5 mt-4">
                  <div className="flex items-center gap-2 mb-2">
                    <CreditCard className="w-4 h-4 text-slate-700" />
                    <h4 className="text-sm font-semibold text-slate-900">
                      Billing & Renewal Terms
                    </h4>
                  </div>
                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                    Transactions are processed securely through Apple App Store or Google Play Billing
                    (via RevenueCat). Subscriptions renew automatically unless cancelled at least 24 hours
                    before the end of the current billing cycle. You may manage or cancel your subscription
                    at any time in your Apple or Google account settings.
                  </p>
                </div>
              </section>

              {/* 5. User Conduct */}
              <section id="user-conduct" className="scroll-mt-28 space-y-4 pt-4 border-t border-slate-100">
                <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-slate-900">
                  User Conduct & Fair Play
                </h2>
                <p>
                  To keep the Sudoku King community competitive and fair, you agree not to:
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                  {[
                    "Reverse-engineer, decompile, or disassemble the puzzle game engine",
                    "Employ bots, automated solvers, or memory editors to inflate leaderboard scores",
                    "Disrupt, overburden, or attack our servers and multiplayer endpoints",
                    "Bypass or manipulate in-app purchase receipts or entitlement checks",
                    "Exploit software defects or glitches to gain an unfair competitive advantage",
                    "Distribute modified APKs or counterfeit binaries of Sudoku King",
                  ].map((rule, idx) => (
                    <div
                      key={idx}
                      className="flex items-start gap-2.5 p-3.5 rounded-xl border border-slate-200/80 bg-slate-50/50"
                    >
                      <CheckCircle2 className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
                      <span className="text-xs sm:text-sm font-medium text-slate-800 leading-snug">
                        {rule}
                      </span>
                    </div>
                  ))}
                </div>
                <p className="pt-2 text-xs sm:text-sm text-slate-500">
                  Violation of these guidelines may lead to immediate leaderboard disqualification and termination of service access.
                </p>
              </section>

              {/* 6. Third-Party Services */}
              <section id="third-party-services" className="scroll-mt-28 space-y-4 pt-4 border-t border-slate-100">
                <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-slate-900">
                  Third-Party Services & Advertisements
                </h2>
                <p>
                  Sudoku King displays non-intrusive advertisements served by Google AdMob on the free tier.
                  We also utilize Google Firebase for crash diagnostics and RevenueCat for purchase entitlements.
                </p>
                <p>
                  We do not control third-party advertisers or external websites linked within advertisements.
                  Your interactions with third parties are governed exclusively by their respective terms and privacy policies.
                </p>
              </section>

              {/* 7. Disclaimers */}
              <section id="warranty-disclaimers" className="scroll-mt-28 space-y-4 pt-4 border-t border-slate-100">
                <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-slate-900">
                  Disclaimers of Warranty
                </h2>
                <p>
                  THE SERVICE IS PROVIDED ON AN &quot;AS IS&quot; AND &quot;AS AVAILABLE&quot; BASIS
                  WITHOUT WARRANTIES OF ANY KIND, WHETHER EXPRESS, IMPLIED, STATUTORY, OR OTHERWISE,
                  INCLUDING WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE, AND NON-INFRINGEMENT.
                </p>
                <p>
                  We do not guarantee that Sudoku King will be completely uninterrupted, error-free,
                  or fully compatible with every hardware and OS configuration. Offline puzzle play is supported,
                  though online features (leaderboards, cloud saves, and purchases) require an active internet connection.
                </p>
              </section>

              {/* 8. Limitation of Liability */}
              <section id="limitation-liability" className="scroll-mt-28 space-y-4 pt-4 border-t border-slate-100">
                <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-slate-900">
                  Limitation of Liability
                </h2>
                <p>
                  TO THE MAXIMUM EXTENT PERMITTED BY LAW, IN NO EVENT SHALL IMPERIAL TECH, ITS DIRECTORS,
                  EMPLOYEES, OR PARTNERS BE LIABLE FOR ANY INDIRECT, INCIDENTAL, SPECIAL, CONSEQUENTIAL,
                  OR PUNITIVE DAMAGES, INCLUDING LOSS OF DATA, DEVICE DAMAGE, OR GAMEPLAY INTERRUPTIONS,
                  ARISING OUT OF YOUR USE OF THE SERVICE.
                </p>
              </section>

              {/* 9. Termination */}
              <section id="termination" className="scroll-mt-28 space-y-4 pt-4 border-t border-slate-100">
                <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-slate-900">
                  Termination
                </h2>
                <p>
                  We reserve the right to suspend or terminate your access to the Service at any time,
                  without prior notice, if you breach these Terms or engage in conduct detrimental to other players.
                  You may terminate your agreement with us at any time simply by uninstalling the application
                  and discontinuing use of our website.
                </p>
              </section>

              {/* 10. Governing Law */}
              <section id="governing-law" className="scroll-mt-28 space-y-4 pt-4 border-t border-slate-100">
                <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-slate-900">
                  Governing Law & Dispute Resolution
                </h2>
                <p>
                  These Terms shall be governed by and construed in accordance with the laws of the jurisdiction
                  in which Imperial Tech is registered, without giving effect to conflict of laws principles.
                  Any dispute arising from these Terms shall be resolved through good-faith amicable negotiation
                  or submitted to competent courts of jurisdiction.
                </p>
              </section>

              {/* 11. Changes to Terms */}
              <section id="changes-to-terms" className="scroll-mt-28 space-y-4 pt-4 border-t border-slate-100">
                <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-slate-900">
                  Changes to Terms
                </h2>
                <p>
                  We may revise these Terms from time to time. When significant modifications occur,
                  we will update the &quot;Last updated&quot; date at the top of this document.
                  Your continued use of Sudoku King following notice of updates represents your agreement to the modified Terms.
                </p>
              </section>

              {/* 12. Contact Us */}
              <section id="contact-us" className="scroll-mt-28 space-y-4 pt-4 border-t border-slate-100">
                <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-slate-900">
                  Contact Information
                </h2>
                <p>
                  For any legal inquiries, support requests, or questions regarding these Terms, please contact us:
                </p>
                <div className="rounded-2xl border border-slate-200/90 bg-white p-5 sm:p-6 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <h3 className="text-base font-semibold text-slate-900">
                      Sudoku King Legal & Support Team
                    </h3>
                    <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
                      Imperial Tech · Inquiries & Compliance
                    </p>
                  </div>
                  <a
                    href="mailto:somgautam2077@gmail.com?subject=Sudoku%20King%20Terms%20Inquiry&body=Hi%20Som,%0A%0AI%20have%20a%20question%20regarding%20the%20Terms%20of%20Service:%0A%0A-%20Question:%20%0A%0AThank%20you!"
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-900 text-white hover:bg-slate-800 text-xs font-semibold shadow-xs transition-colors shrink-0"
                  >
                    <Mail className="w-3.5 h-3.5" />
                    <span>somgautam2077@gmail.com</span>
                  </a>
                </div>
              </section>
            </article>

            {/* Right Column: Sticky Table of Contents (Cluely Style) */}
            <LegalTableOfContents
              items={SECTIONS}
              title="On this page"
              supportEmail="somgautam2077@gmail.com"
            />
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
