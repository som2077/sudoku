import type { Metadata } from "next";
import Link from "next/link";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { LegalTableOfContents } from "@/components/legal/LegalTableOfContents";
import {
  ArrowLeft,
  CheckCircle2,
  Database,
  Smartphone,
  Globe,
  Lock,
  Mail,
  FileText,
  ExternalLink,
} from "lucide-react";

export const metadata: Metadata = {
  title: "Privacy Policy | Sudoku King",
  description:
    "Learn how Sudoku King protects your privacy, handles gameplay data, and complies with GDPR, CCPA, and app store privacy standards.",
  keywords: [
    "sudoku king privacy policy",
    "privacy policy",
    "data protection",
    "gdpr compliance",
    "ccpa compliance",
    "admob privacy",
  ],
  alternates: { canonical: "/privacy" },
};

const SECTIONS = [
  { id: "overview", label: "Overview & Scope" },
  { id: "what-we-collect", label: "Information We Collect" },
  { id: "what-we-do-not-collect", label: "What We Do NOT Collect" },
  { id: "how-we-use-information", label: "How We Use Data" },
  { id: "third-party-services", label: "Third-Party Services & SDKs" },
  { id: "tracking-technologies", label: "Tracking Technologies & Cookies" },
  { id: "children-privacy", label: "Children's Privacy" },
  { id: "security-retention", label: "Security & Data Retention" },
  { id: "your-rights", label: "Your Privacy Rights (GDPR & CCPA)" },
  { id: "opt-out-controls", label: "Ad Preferences & Opt-Out" },
  { id: "policy-updates", label: "Policy Updates" },
  { id: "contact-us", label: "Contact Us" },
];

export default function PrivacyPage() {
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
              Privacy Policy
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
                  Sudoku King does not sell your personal data or train AI on your private information.
                </p>
                <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                  You can enjoy thousands of classic Sudoku puzzles without ever creating an account.
                  Your puzzle progress, pencil notes, and victory statistics stay stored directly on your own device.
                </p>
              </div>

              {/* 1. Overview & Scope */}
              <section id="overview" className="scroll-mt-28 space-y-4">
                <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-slate-900">
                  Scope and Applicability
                </h2>
                <p>
                  This Privacy Policy (&quot;Policy&quot;) applies to services provided by Sudoku King
                  (&quot;we&quot;, &quot;us&quot;, or &quot;Sudoku King&quot;) across our website (the &quot;Site&quot;),
                  mobile applications on iOS and Android, and other digital experiences that link to or reference this Policy
                  (collectively, the &quot;Services&quot;).
                </p>
                <p>
                  This document explains what information is processed when you play Sudoku King,
                  how that data is handled, and the choices available to you regarding your privacy.
                  By accessing or using our Services, you acknowledge that you have read and understood
                  the terms described in this Policy.
                </p>
              </section>

              {/* 2. What Information We Collect */}
              <section id="what-we-collect" className="scroll-mt-28 space-y-4 pt-4 border-t border-slate-100">
                <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-slate-900">
                  What Information Do We Collect?
                </h2>
                <p>
                  We believe in extreme data minimization. Depending on how you interact with our
                  Services, we collect only the minimum information necessary to deliver a world-class puzzle experience:
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                  <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs">
                    <div className="h-8 w-8 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center mb-3">
                      <Database className="w-4 h-4" />
                    </div>
                    <h3 className="text-base font-semibold text-slate-900">
                      Local Gameplay Progress
                    </h3>
                    <p className="text-xs sm:text-sm text-slate-600 mt-1.5 leading-relaxed">
                      Active board numbers, candidate pencil marks, remaining hints, mistake counts,
                      and elapsed timers. This data is saved locally on your device storage (MMKV or LocalStorage)
                      and is never uploaded to external servers.
                    </p>
                  </div>

                  <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs">
                    <div className="h-8 w-8 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center mb-3">
                      <Smartphone className="w-4 h-4" />
                    </div>
                    <h3 className="text-base font-semibold text-slate-900">
                      Device & Diagnostics
                    </h3>
                    <p className="text-xs sm:text-sm text-slate-600 mt-1.5 leading-relaxed">
                      Device model, operating system version, screen resolution, and language settings.
                      This information helps us resolve layout bugs across mobile and desktop displays.
                    </p>
                  </div>

                  <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs">
                    <div className="h-8 w-8 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center mb-3">
                      <Globe className="w-4 h-4" />
                    </div>
                    <h3 className="text-base font-semibold text-slate-900">
                      Pseudonymous Analytics
                    </h3>
                    <p className="text-xs sm:text-sm text-slate-600 mt-1.5 leading-relaxed">
                      Aggregated interaction events (e.g., game started, puzzle completed, hint used)
                      collected via Firebase Analytics to evaluate app stability and game balancing.
                    </p>
                  </div>

                  <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs">
                    <div className="h-8 w-8 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center mb-3">
                      <Lock className="w-4 h-4" />
                    </div>
                    <h3 className="text-base font-semibold text-slate-900">
                      In-App Purchase Receipts
                    </h3>
                    <p className="text-xs sm:text-sm text-slate-600 mt-1.5 leading-relaxed">
                      Purchases of VIP membership or hint packages are processed directly through
                      Apple App Store or Google Play. We only receive an anonymous entitlement token via RevenueCat.
                      We never have access to your payment card details.
                    </p>
                  </div>
                </div>
              </section>

              {/* 3. What We Do NOT Collect */}
              <section id="what-we-do-not-collect" className="scroll-mt-28 space-y-4 pt-4 border-t border-slate-100">
                <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-slate-900">
                  What We Do NOT Collect
                </h2>
                <p>
                  We purposefully design Sudoku King without unnecessary tracking or intrusive permissions.
                  We do not collect:
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                  {[
                    "No real names, home addresses, or phone numbers",
                    "No GPS, Bluetooth, or precise geolocation data",
                    "No contacts, address books, photos, or file storage access",
                    "No microphone, camera, or biometric sensor access",
                    "No keystroke logging or cross-app browsing surveillance",
                    "No background tracking when the application is closed",
                  ].map((item, idx) => (
                    <div
                      key={idx}
                      className="flex items-start gap-2.5 p-3.5 rounded-xl border border-slate-200/80 bg-slate-50/50"
                    >
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                      <span className="text-xs sm:text-sm font-medium text-slate-800 leading-snug">
                        {item}
                      </span>
                    </div>
                  ))}
                </div>
              </section>

              {/* 4. How We Use Data */}
              <section id="how-we-use-information" className="scroll-mt-28 space-y-4 pt-4 border-t border-slate-100">
                <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-slate-900">
                  How Do We Use The Information We Collect?
                </h2>
                <p>We process collected data exclusively for the following operational purposes:</p>
                <ul className="list-disc pl-5 space-y-2">
                  <li>
                    <strong>Core Gameplay:</strong> To generate mathematically valid puzzles, save active board progress,
                    and provide smart hints and undo history.
                  </li>
                  <li>
                    <strong>Performance & Stability:</strong> To detect app crashes, resolve rendering glitches,
                    and reduce battery consumption on mobile devices.
                  </li>
                  <li>
                    <strong>In-App Purchases:</strong> To verify subscription entitlements and unlock ad-free VIP perks.
                  </li>
                  <li>
                    <strong>Advertising (Free Tier):</strong> Non-VIP users may see contextual advertisements delivered
                    through Google AdMob in accordance with Google Play and Apple guidelines.
                  </li>
                  <li>
                    <strong>Compliance & Security:</strong> To comply with applicable statutory laws and prevent automated abuse.
                  </li>
                </ul>
              </section>

              {/* 5. Third-Party Services */}
              <section id="third-party-services" className="scroll-mt-28 space-y-4 pt-4 border-t border-slate-100">
                <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-slate-900">
                  Third-Party Services & SDKs
                </h2>
                <p>
                  To provide seamless gameplay, subscription verification, and crash telemetry,
                  Sudoku King partners with established, privacy-certified service providers:
                </p>

                <div className="space-y-3 pt-2">
                  <div className="border border-slate-200 rounded-xl p-4 bg-white flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <h3 className="font-semibold text-slate-900 text-sm">Google AdMob</h3>
                      <p className="text-xs text-slate-500 mt-0.5">
                        Serves banner and interstitial ads on the free mobile tier.
                      </p>
                    </div>
                    <a
                      href="https://policies.google.com/technologies/ads"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:text-blue-700 shrink-0"
                    >
                      <span>AdMob Policy</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>

                  <div className="border border-slate-200 rounded-xl p-4 bg-white flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <h3 className="font-semibold text-slate-900 text-sm">Google Firebase Analytics</h3>
                      <p className="text-xs text-slate-500 mt-0.5">
                        Provides anonymous usage metrics and crash diagnostics.
                      </p>
                    </div>
                    <a
                      href="https://firebase.google.com/support/privacy"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:text-blue-700 shrink-0"
                    >
                      <span>Firebase Policy</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>

                  <div className="border border-slate-200 rounded-xl p-4 bg-white flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <h3 className="font-semibold text-slate-900 text-sm">RevenueCat</h3>
                      <p className="text-xs text-slate-500 mt-0.5">
                        Facilitates cross-platform in-app subscription and receipt verification.
                      </p>
                    </div>
                    <a
                      href="https://www.revenuecat.com/privacy"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:text-blue-700 shrink-0"
                    >
                      <span>RevenueCat Policy</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                </div>
              </section>

              {/* 6. Tracking Technologies & Cookies (Cluely Table Style) */}
              <section id="tracking-technologies" className="scroll-mt-28 space-y-4 pt-4 border-t border-slate-100">
                <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-slate-900">
                  How Do We Use Tracking Technologies?
                </h2>
                <p>
                  On our website, we use essential cookies and local storage tokens to remember your preferences
                  (such as dark/light theme, sound volume, timer visibility, and fast pencil mode).
                </p>

                {/* Cluely-style Table */}
                <div className="overflow-x-auto rounded-2xl border border-slate-200/90 bg-white shadow-xs my-6">
                  <table className="w-full text-left border-collapse text-xs sm:text-sm">
                    <thead>
                      <tr className="border-b border-slate-200 bg-slate-50/80 text-slate-900 font-semibold">
                        <th className="p-3.5 sm:p-4 min-w-[140px]">Type of Storage</th>
                        <th className="p-3.5 sm:p-4 min-w-[280px]">Purpose</th>
                        <th className="p-3.5 sm:p-4 min-w-[180px]">Managing Settings</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-slate-600">
                      <tr>
                        <td className="p-3.5 sm:p-4 font-semibold text-slate-900 align-top">
                          Essential Storage
                        </td>
                        <td className="p-3.5 sm:p-4 leading-relaxed align-top">
                          Stores your active puzzle board, timer, notes, and sound preferences so your game does not reset when you refresh.
                        </td>
                        <td className="p-3.5 sm:p-4 align-top">
                          Required for gameplay functionality; clearable via browser settings.
                        </td>
                      </tr>
                      <tr>
                        <td className="p-3.5 sm:p-4 font-semibold text-slate-900 align-top">
                          Performance Metrics
                        </td>
                        <td className="p-3.5 sm:p-4 leading-relaxed align-top">
                          Collects pseudonymous data regarding page loading speed, solve completion rates, and error encounters.
                        </td>
                        <td className="p-3.5 sm:p-4 align-top">
                          Can be managed or disabled via your browser cookie preferences.
                        </td>
                      </tr>
                      <tr>
                        <td className="p-3.5 sm:p-4 font-semibold text-slate-900 align-top">
                          Advertising Cookies
                        </td>
                        <td className="p-3.5 sm:p-4 leading-relaxed align-top">
                          Third-party advertising partners (Google AdMob) may utilize non-personalized identifiers to prevent repetitive ad frequency.
                        </td>
                        <td className="p-3.5 sm:p-4 align-top">
                          Opt out via{" "}
                          <a
                            href="https://adssettings.google.com"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-blue-600 underline"
                          >
                            Google Ad Settings
                          </a>
                          .
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </section>

              {/* 7. Children's Privacy */}
              <section id="children-privacy" className="scroll-mt-28 space-y-4 pt-4 border-t border-slate-100">
                <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-slate-900">
                  Children&apos;s Privacy (COPPA Compliance)
                </h2>
                <p>
                  Sudoku King is designed for general audiences of all ages who enjoy logic puzzles.
                  We do not knowingly solicit or collect personal information from children under the age of 13
                  (or 16 in the European Union).
                </p>
                <p>
                  If you are a parent or guardian and believe your child has inadvertently provided personal data to us,
                  please contact us immediately at{" "}
                  <a
                    href="mailto:privacy@sudokuking.app"
                    className="font-medium text-slate-900 underline hover:text-blue-600"
                  >
                    privacy@sudokuking.app
                  </a>
                  , and we will take immediate steps to delete any such data.
                </p>
              </section>

              {/* 8. Security & Data Retention */}
              <section id="security-retention" className="scroll-mt-28 space-y-4 pt-4 border-t border-slate-100">
                <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-slate-900">
                  Security & Data Retention
                </h2>
                <p>
                  We implement robust technical and operational measures to protect your data. All communication
                  with external APIs uses TLS 1.3 encrypted HTTPS tunnels.
                </p>
                <p>
                  Because we do not maintain a centralized user database with personal passwords or identities,
                  the risk of unauthorized data exposure is minimized by architectural design.
                  Local gameplay records remain on your device until you choose to clear your app data or browser cache.
                </p>
              </section>

              {/* 9. Your Rights (GDPR & CCPA) */}
              <section id="your-rights" className="scroll-mt-28 space-y-4 pt-4 border-t border-slate-100">
                <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-slate-900">
                  Your Privacy Rights (GDPR & CCPA)
                </h2>
                <p>
                  Under international privacy frameworks (including GDPR in Europe and CCPA/CPRA in California),
                  you retain key rights regarding your data:
                </p>
                <ul className="list-disc pl-5 space-y-2">
                  <li>
                    <strong>Right of Access & Portability:</strong> You may request a summary of data categories processed.
                  </li>
                  <li>
                    <strong>Right to Erasure (&quot;Right to be Forgotten&quot;):</strong> You can completely erase all stored
                    puzzles, stats, and settings at any time by clearing your application data or browser local storage.
                  </li>
                  <li>
                    <strong>Do Not Sell My Information:</strong> Sudoku King never sells, licenses, or rents your personal information to third parties.
                  </li>
                  <li>
                    <strong>Non-Discrimination:</strong> Exercising your privacy rights will never degrade your access to our puzzles or features.
                  </li>
                </ul>
              </section>

              {/* 10. Ad Preferences & Opt-Out */}
              <section id="opt-out-controls" className="scroll-mt-28 space-y-4 pt-4 border-t border-slate-100">
                <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-slate-900">
                  Ad Preferences & Opt-Out Controls
                </h2>
                <p>
                  You can control or limit ad personalization at the operating system level:
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                  <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/60 text-xs sm:text-sm">
                    <p className="font-semibold text-slate-900">On Android</p>
                    <p className="text-slate-600 mt-1">
                      Navigate to <em>Settings &gt; Google &gt; Ads</em> and choose &quot;Delete Advertising ID&quot; or &quot;Opt out of Ads Personalization&quot;.
                    </p>
                  </div>
                  <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/60 text-xs sm:text-sm">
                    <p className="font-semibold text-slate-900">On iOS</p>
                    <p className="text-slate-600 mt-1">
                      Navigate to <em>Settings &gt; Privacy &amp; Security &gt; Tracking</em> and toggle off &quot;Allow Apps to Request to Track&quot;.
                    </p>
                  </div>
                </div>
              </section>

              {/* 11. Policy Updates */}
              <section id="policy-updates" className="scroll-mt-28 space-y-4 pt-4 border-t border-slate-100">
                <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-slate-900">
                  Updates to This Policy
                </h2>
                <p>
                  We may update this Privacy Policy from time to time to reflect game enhancements,
                  new legal requirements, or updated platform policies. When changes occur, the &quot;Last updated&quot;
                  date at the top of this document will be revised accordingly.
                </p>
              </section>

              {/* 12. Contact Us */}
              <section id="contact-us" className="scroll-mt-28 space-y-4 pt-4 border-t border-slate-100">
                <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-slate-900">
                  Contact Us
                </h2>
                <p>
                  If you have any questions about this Privacy Policy, your rights, or our data practices,
                  please contact our Data Protection team:
                </p>
                <div className="rounded-2xl border border-slate-200/90 bg-white p-5 sm:p-6 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <h3 className="text-base font-semibold text-slate-900">
                      Sudoku King Data Protection Officer
                    </h3>
                    <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
                      Imperial Tech · Dedicated Privacy Response Team
                    </p>
                  </div>
                  <a
                    href="mailto:somgautam2077@gmail.com?subject=Sudoku%20King%20Privacy%20Inquiry&body=Hi%20Som,%0A%0AI%20have%20a%20privacy%20question%20regarding%20Sudoku%20King:%0A%0A-%20Request:%20%0A%0AThank%20you!"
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
