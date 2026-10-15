import type { Metadata } from "next";

import dynamic from "next/dynamic";
import { Navbar } from "@/components/Navbar";
import { Hero } from "@/components/Hero";
import { ModalContainer } from "@/components/modals/ModalContainer";

const DifficultyGuideSection = dynamic(() =>
  import("@/components/home/DifficultyGuideSection").then(
    (m) => m.DifficultyGuideSection,
  ),
);
import { Footer } from "@/components/Footer";
import { absoluteUrl, siteName } from "@/lib/site";

export const metadata: Metadata = {
  title: {
    absolute: "Play Free Sudoku Online with Friends, Players & AI | Sudoku King",
  },
  description:
    "Play online Sudoku 1v1 with a friend, a live player, or AI. Interactive board with smart hints and daily challenges.",
  alternates: { canonical: "/" },
};

export default function Home() {
  const webApplicationSchema = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: siteName,
    url: absoluteUrl("/"),
    applicationCategory: "GameApplication",
    operatingSystem: "Any",
    description:
      "Play online Sudoku 1v1 with a friend, a live player, or AI. Join daily challenges and events.",
    isAccessibleForFree: true,
  };
  const organizationSchema = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: siteName,
    url: absoluteUrl("/"),
    logo: absoluteUrl("/app.png"),
    sameAs: [
      "https://x.com/SudokuKingApp",
      "https://github.com/SudokuKing",
      "https://www.reddit.com/r/SudokuKing",
    ],
  };

  return (
    <div
      suppressHydrationWarning
      className="flex min-h-screen flex-col bg-white text-foreground selection:bg-indigo-500/15 selection:text-indigo-900"
    >
      <link
        rel="preload"
        as="image"
        href="/homscreen.webp"
        type="image/webp"
        fetchPriority="high"
      />
      <div className="relative">
        <Navbar />
        <Hero />
        <DifficultyGuideSection />
      </div>

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(webApplicationSchema),
        }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationSchema) }}
      />

      <ModalContainer />
      <Footer />
    </div>
  );
}
