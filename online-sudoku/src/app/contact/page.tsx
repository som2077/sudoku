import type { Metadata } from "next";
import Link from "next/link";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { ContactForm, CopyEmailButton } from "@/components/contact/ContactForm";
import {
  ArrowLeft,
  Mail,
  Bug,
  ShieldCheck,
  HelpCircle,
  Clock,
  ExternalLink,
} from "lucide-react";
import { absoluteUrl } from "@/lib/site";

export const metadata: Metadata = {
  title: "Contact Us & Frequently Asked Questions",
  description:
    "Have questions, feedback, or need help with Sudoku King? Contact our support team directly at support@sudokuking.app.",
  alternates: { canonical: absoluteUrl("/contact") },
};

const FAQS = [
  {
    question: "How do Daily Challenges work?",
    answer:
      "A shared puzzle is available each day. Start it while connected, then submit your verified time and result to the daily leaderboard.",
  },
  {
    question: "Do I need an internet connection to play?",
    answer:
      "Yes. Matches, daily challenges, and result submission require an active internet connection.",
  },
  {
    question: "How are puzzles generated?",
    answer:
      "Sudoku King uses a deterministic backtracking engine with Minimum Remaining Values (MRV) and unique-solution verification, ensuring every puzzle is 100% logically solvable without guessing.",
  },
];

export default function ContactPage() {
  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: FAQS.map((faq) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: faq.answer,
      },
    })),
  };

  return (
    <div className="flex min-h-screen flex-col bg-white text-slate-900 selection:bg-blue-600/10 selection:text-blue-900 font-[family-name:var(--font-inter)]">
      <Navbar />

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />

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
              Contact Us
            </h1>
            <p className="text-base sm:text-xl text-slate-500 font-normal tracking-tight">
              Have questions, feedback, or need help with a puzzle? Our team is here for you.
            </p>
            <div className="mt-2 flex flex-wrap items-center gap-3">
              <a
                href="mailto:somgautam2077@gmail.com?subject=Sudoku%20King%20Support%20Request&body=Hi%20Som,%0A%0AI%20am%20reaching%20out%20regarding%20Sudoku%20King:%0A%0A-%20Name:%20%0A-%20Topic:%20[Support%20/%20Bug%20/%20Feedback%20/%20Other]%0A-%20Message:%20%0A%0AThank%20you!"
                className="inline-flex items-center gap-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white px-5 py-2.5 text-xs sm:text-sm font-semibold shadow-xs transition-all active:scale-98"
              >
                <Mail className="h-4 w-4" />
                <span>Open in Mail App</span>
              </a>
            </div>
          </header>

          {/* 2-Column Layout: Form on Left, Direct Channels on Right */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 pt-10">
            {/* Left Column: Interactive Contact Form */}
            <div className="lg:col-span-7">
              <ContactForm />
            </div>

            {/* Right Column: Direct Channels & Information */}
            <div className="lg:col-span-5 space-y-4">
              {/* Primary Email Support Card */}
              <div className="rounded-3xl border border-slate-200/90 bg-white p-6 shadow-xs">
                <div className="flex items-center justify-between gap-2">
                  <div className="h-10 w-10 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center">
                    <Mail className="h-5 w-5" />
                  </div>
                  <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-200/70">
                    <Clock className="w-3 h-3" />
                    Within 24 hours
                  </span>
                </div>

                <h3 className="mt-4 text-base font-semibold text-slate-900">
                  Email Support
                </h3>
                <p className="mt-1 text-xs sm:text-sm text-slate-500 leading-relaxed">
                  For general inquiries, gameplay help, or technical support.
                </p>

                <div className="mt-4 pt-4 border-t border-slate-100 flex items-center justify-between">
                  <a
                    href="mailto:somgautam2077@gmail.com?subject=Sudoku%20King%20Support%20Request&body=Hi%20Som,%0A%0AI%20am%20reaching%20out%20regarding%20Sudoku%20King:%0A%0A-%20Name:%20%0A-%20Message:%20%0A%0AThank%20you!"
                    className="text-xs sm:text-sm font-semibold text-slate-900 hover:text-blue-600 transition-colors"
                  >
                    somgautam2077@gmail.com
                  </a>
                  <CopyEmailButton email="somgautam2077@gmail.com" />
                </div>
              </div>

              {/* Bug Reports Card */}
              <div className="rounded-3xl border border-slate-200/90 bg-white p-6 shadow-xs">
                <div className="h-10 w-10 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center">
                  <Bug className="h-5 w-5" />
                </div>

                <h3 className="mt-4 text-base font-semibold text-slate-900">
                  Bug & Puzzle Glitches
                </h3>
                <p className="mt-1 text-xs sm:text-sm text-slate-500 leading-relaxed">
                  Spotted an impossible board state or visual defect? Please include your device model, OS, and puzzle seed if possible.
                </p>

                <div className="mt-4 pt-4 border-t border-slate-100">
                  <a
                    href="mailto:somgautam2077@gmail.com?subject=Bug%20Report%20-%20Sudoku%20King&body=Hi%20Som,%0A%0AI%20spotted%20a%20bug%20in%20Sudoku%20King:%0A%0A-%20Device%20/%20Browser:%20%0A-%20Puzzle%20Difficulty%20/%20Seed:%20%0A-%20What%20happened:%20%0A%0AThank%20you!"
                    className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-blue-600 hover:text-blue-700"
                  >
                    <span>Submit bug report</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
              </div>

              {/* Privacy Inquiries Card */}
              <div className="rounded-3xl border border-slate-200/90 bg-white p-6 shadow-xs">
                <div className="h-10 w-10 rounded-2xl bg-purple-50 text-purple-600 flex items-center justify-center">
                  <ShieldCheck className="h-5 w-5" />
                </div>

                <h3 className="mt-4 text-base font-semibold text-slate-900">
                  Privacy & Data Requests
                </h3>
                <p className="mt-1 text-xs sm:text-sm text-slate-500 leading-relaxed">
                  For GDPR/CCPA data rights, review our{" "}
                  <Link href="/privacy" className="text-blue-600 underline hover:text-blue-700">
                    Privacy Policy
                  </Link>{" "}
                  or contact our Data Protection team.
                </p>

                <div className="mt-4 pt-4 border-t border-slate-100">
                  <a
                    href="mailto:somgautam2077@gmail.com?subject=Sudoku%20King%20Privacy%20Inquiry&body=Hi%20Som,%0A%0AI%20have%20a%20privacy%20question%20regarding%20Sudoku%20King:%0A%0A-%20Request:%20%0A%0AThank%20you!"
                    className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-purple-700 hover:text-purple-800"
                  >
                    <span>somgautam2077@gmail.com</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
              </div>
            </div>
          </div>

          {/* Frequently Asked Questions Section */}
          <section className="mt-20 pt-12 border-t border-slate-200/80">
            <div className="max-w-2xl mb-8">
              <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-slate-900">
                Frequently Asked Questions
              </h2>
              <p className="mt-1 text-xs sm:text-sm text-slate-500">
                Quick answers to common questions about Sudoku King.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {FAQS.map((faq, idx) => (
                <div
                  key={idx}
                  className="rounded-2xl border border-slate-200/90 bg-slate-50/50 p-5 sm:p-6"
                >
                  <h3 className="text-sm sm:text-base font-semibold text-slate-900 flex items-start gap-2">
                    <HelpCircle className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
                    <span>{faq.question}</span>
                  </h3>
                  <p className="mt-2 text-xs sm:text-sm text-slate-600 leading-relaxed">
                    {faq.answer}
                  </p>
                </div>
              ))}
            </div>
          </section>
        </div>
      </main>

      <Footer />
    </div>
  );
}
