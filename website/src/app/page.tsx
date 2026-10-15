import type { Metadata } from "next";

import { Navbar } from "@/components/Navbar";
import { Hero } from "@/components/Hero";
import { AppFeatures } from "@/components/landing/AppFeatures";
import { AppScreenshots } from "@/components/landing/AppScreenshots";
import { AppReviews } from "@/components/landing/AppReviews";
import { AppFAQ } from "@/components/landing/AppFAQ";
import { DownloadCTA } from "@/components/landing/DownloadCTA";
import { Footer } from "@/components/Footer";
import { absoluteUrl, siteName } from "@/lib/site";

export const metadata: Metadata = {
  title: "Sudoku King - Classic Sudoku Puzzle Game for iOS & Android",
  description:
    "Experience classic Sudoku on your phone. Play offline, solve daily challenges, enjoy smart hint guides, and track your streaks.",
  alternates: { canonical: "/" },
};

export default function Home() {
  const mobileApplicationSchema = {
    "@context": "https://schema.org",
    "@type": "MobileApplication",
    name: siteName,
    url: absoluteUrl("/"),
    applicationCategory: "GameApplication",
    operatingSystem: "iOS, Android",
    description:
      "A calm and beautiful Sudoku app for iOS and Android with smart hints, daily challenges, and offline support.",
    offers: {
      "@type": "Offer",
      price: "0",
      priceCurrency: "USD",
    },
    aggregateRating: {
      "@type": "AggregateRating",
      ratingValue: "4.9",
      ratingCount: "50000",
    },
  };

  const organizationSchema = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: siteName,
    url: absoluteUrl("/"),
    logo: absoluteUrl("/sudoku-icon.png"),
  };

  return (
    <div
      suppressHydrationWarning
      className="flex min-h-screen flex-col bg-white text-foreground selection:bg-indigo-500/15 selection:text-indigo-900"
    >
      <div className="relative">
        <Navbar />
        <Hero />
      </div>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(mobileApplicationSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationSchema) }}
      />
      <main className="flex-1 flex flex-col bg-white">
        <AppFeatures />
        <AppScreenshots />
        <AppReviews />
        <AppFAQ />
        <DownloadCTA />
      </main>
      <Footer />
    </div>
  );
}
