import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import {
  sudokuTechniques,
  getTechniqueBySlug,
  getTechniqueNavigation,
} from "@/data/sudokuRulesData";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  ChevronRight,
  GraduationCap,
  Home,
  Sparkles,
} from "lucide-react";
import { absoluteUrl } from "@/lib/site";
import SpotlightCard from "@/components/SpotlightCard";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  const params: { slug: string }[] = [];
  for (const tech of sudokuTechniques) {
    params.push({ slug: tech.slug });
    if (tech.originalSlug && tech.originalSlug !== tech.slug) {
      params.push({ slug: tech.originalSlug });
    }
  }
  return params;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const technique = getTechniqueBySlug(slug);

  if (!technique) {
    return {
      title: "Technique Not Found",
    };
  }

  return {
    title: `${technique.title} Sudoku Strategy & Rules`,
    description: technique.shortDescription,
    keywords: [
      technique.title.toLowerCase(),
      "sudoku technique",
      "sudoku strategy",
      "how to solve sudoku",
      technique.difficulty.toLowerCase(),
    ],
    alternates: { canonical: `/rules/${technique.slug}` },
    openGraph: {
      type: "article",
      title: `${technique.title} Sudoku Strategy & Rules`,
      description: technique.shortDescription,
      url: absoluteUrl(`/rules/${technique.slug}`),
    },
  };
}

export default async function TechniqueDetailPage({ params }: PageProps) {
  const { slug } = await params;
  const technique = getTechniqueBySlug(slug);

  if (!technique) {
    notFound();
  }

  const { prev, next } = getTechniqueNavigation(technique.slug);
  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: absoluteUrl("/") },
      { "@type": "ListItem", position: 2, name: "Sudoku Rules", item: absoluteUrl("/rules") },
      { "@type": "ListItem", position: 3, name: technique.title, item: absoluteUrl(`/rules/${technique.slug}`) },
    ],
  };

  const howToSchema = {
    "@context": "https://schema.org",
    "@type": "HowTo",
    name: `How to Use the ${technique.title} Technique in Sudoku`,
    description: technique.shortDescription,
    image: technique.images.length > 0 ? absoluteUrl(technique.images[0].url) : undefined,
    step: technique.paragraphs.map((stepText, idx) => ({
      "@type": "HowToStep",
      position: idx + 1,
      name: `Step ${idx + 1}: ${technique.title} Deduction`,
      text: stepText,
      image: technique.images[idx] ? absoluteUrl(technique.images[idx].url) : undefined,
    })),
  };

  const badgeColor =
    technique.difficulty === "Beginner"
      ? "bg-emerald-50 text-emerald-700 border-emerald-200/70"
      : technique.difficulty === "Intermediate"
      ? "bg-amber-50 text-amber-700 border-amber-200/70"
      : "bg-indigo-50 text-indigo-700 border-indigo-200/70";

  return (
    <div className="flex min-h-screen flex-col bg-white text-slate-900 selection:bg-slate-900 selection:text-white font-bricolage font-sans">
      <Navbar />

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(howToSchema) }}
      />

      <main className="flex-1">
        {/* ── Top Atmospheric Header & Breadcrumbs ── */}
        <section className="pt-8 sm:pt-14 pb-10 sm:pb-14 bg-[linear-gradient(180deg,#DDE2EE_0%,rgba(221,226,238,0.4)_50%,#FFFFFF_100%)]">
          <div className="container mx-auto max-w-4xl px-4 sm:px-8">
            {/* Breadcrumbs */}
            <nav aria-label="Breadcrumb" className="mb-6 sm:mb-8">
              <ol className="flex items-center gap-2 text-xs sm:text-sm font-medium text-slate-500">
                <li>
                  <Link
                    href="/"
                    className="hover:text-slate-900 transition-colors flex items-center gap-1"
                  >
                    <Home className="w-3.5 h-3.5" />
                    <span>Home</span>
                  </Link>
                </li>
                <li>
                  <ChevronRight className="w-3.5 h-3.5 text-slate-300" />
                </li>
                <li>
                  <Link
                    href="/rules"
                    className="hover:text-slate-900 transition-colors"
                  >
                    Rules & Guides
                  </Link>
                </li>
                <li>
                  <ChevronRight className="w-3.5 h-3.5 text-slate-300" />
                </li>
                <li className="text-slate-900 font-semibold truncate max-w-[180px] sm:max-w-none">
                  {technique.title}
                </li>
              </ol>
            </nav>

            {/* Header Title & Badges */}
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-4">
                <span className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-white text-slate-700 text-xs font-mono font-medium border border-slate-200 shadow-2xs">
                  <GraduationCap className="w-3.5 h-3.5 text-slate-900" />
                  Lesson {technique.id} of {sudokuTechniques.length}
                </span>
                <span
                  className={`px-3 py-1 rounded-full text-xs font-semibold border ${badgeColor}`}
                >
                  {technique.difficulty} Strategy
                </span>
              </div>

              <h1 className="text-3xl sm:text-5xl font-medium tracking-tight text-slate-900 leading-tight">
                {technique.headingTitle || technique.title}
              </h1>

              <p className="mt-4 text-slate-600 text-base sm:text-lg leading-relaxed font-normal">
                {technique.shortDescription}
              </p>
            </div>
          </div>
        </section>

        {/* ── Content Container ── */}
        <div className="container mx-auto max-w-4xl px-4 sm:px-8 py-8 sm:py-12">
          {/* ── Step-by-Step Explanation Article ── */}
          <article className="rounded-3xl border border-slate-200/80 bg-white p-6 sm:p-10 shadow-2xs mb-10 space-y-8">
            <div className="flex items-center gap-2.5 border-b border-slate-100 pb-4">
              <BookOpen className="w-5 h-5 text-indigo-600" />
              <h2 className="text-xl sm:text-2xl font-semibold text-slate-900 tracking-tight">
                Strategy Breakdown & Step-by-Step Guide
              </h2>
            </div>

            {/* Paragraphs */}
            <div className="space-y-4 text-slate-700 text-base sm:text-lg leading-relaxed font-normal">
              {technique.paragraphs.map((p, idx) => (
                <p key={idx}>{p}</p>
              ))}
            </div>

            {/* Diagrams Showcase */}
            {technique.images.length > 0 && (
              <div className="mt-8 pt-8 border-t border-slate-100">
                <div className="flex items-center gap-2 mb-6">
                  <Sparkles className="w-4 h-4 text-amber-500" />
                  <h3 className="font-semibold text-slate-900 text-lg tracking-tight">
                    Board Illustrations ({technique.images.length}{" "}
                    {technique.images.length === 1 ? "example" : "examples"})
                  </h3>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  {technique.images.map((img, idx) => (
                    <SpotlightCard
                      key={idx}
                      spotlightColor="rgba(15, 23, 42, 0.04)"
                      className="flex flex-col items-center rounded-2xl border border-slate-200/80 bg-slate-50/60 p-4 shadow-2xs hover:shadow-xs transition-shadow"
                    >
                      <div className="relative w-full aspect-square flex items-center justify-center bg-white rounded-xl border border-slate-200/70 p-3 shadow-2xs">
                        <Image
                          src={img.url}
                          alt={img.alt || `${technique.title} diagram ${idx + 1}`}
                          width={400}
                          height={400}
                          className="object-contain max-h-full"
                        />
                      </div>
                      <span className="mt-3 text-xs font-semibold text-slate-500 font-mono">
                        Step {idx + 1} of {technique.images.length}
                      </span>
                    </SpotlightCard>
                  ))}
                </div>
              </div>
            )}
          </article>

          {/* ── Key Takeaway Card with React Bits SpotlightCard ── */}
          <SpotlightCard
            spotlightColor="rgba(15, 23, 42, 0.04)"
            className="rounded-2xl border border-slate-200 bg-slate-50/80 p-6 mb-10 flex items-start gap-4"
          >
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-slate-900 text-white font-bold text-sm shadow-xs">
              💡
            </div>
            <div>
              <h3 className="font-semibold text-slate-900 text-sm sm:text-base">
                Pro Strategy Tip
              </h3>
              <p className="text-slate-600 text-xs sm:text-sm mt-1 leading-relaxed font-normal">
                When you encounter a difficult board, scan rows and columns first before looking at 3×3 blocks. Using notes (pencil marks) systematically is the cornerstone of spotting both obvious and hidden patterns!
              </p>
            </div>
          </SpotlightCard>

          {/* ── Previous / Next Navigation with React Bits SpotlightCard ── */}
          <nav aria-label="Technique navigation" className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {prev ? (
              <SpotlightCard
                spotlightColor="rgba(99, 102, 241, 0.07)"
                className="group rounded-2xl border border-slate-200/80 bg-white hover:border-slate-300 hover:shadow-xs transition-all text-left"
              >
                <Link
                  href={`/rules/${prev.slug}`}
                  className="flex flex-col p-5 h-full"
                >
                  <div className="flex items-center gap-1.5 text-xs font-medium text-slate-400 group-hover:text-slate-600 transition-colors">
                    <ArrowLeft className="w-3.5 h-3.5 group-hover:-translate-x-0.5 transition-transform" />
                    <span>Previous Technique</span>
                  </div>
                  <div className="mt-2 font-semibold text-slate-900 text-base group-hover:text-indigo-600 transition-colors">
                    {prev.title}
                  </div>
                </Link>
              </SpotlightCard>
            ) : (
              <div />
            )}

            {next ? (
              <SpotlightCard
                spotlightColor="rgba(99, 102, 241, 0.07)"
                className="group rounded-2xl border border-slate-200/80 bg-white hover:border-slate-300 hover:shadow-xs transition-all text-right items-end"
              >
                <Link
                  href={`/rules/${next.slug}`}
                  className="flex flex-col p-5 h-full items-end"
                >
                  <div className="flex items-center gap-1.5 text-xs font-medium text-slate-400 group-hover:text-slate-600 transition-colors">
                    <span>Next Technique</span>
                    <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                  </div>
                  <div className="mt-2 font-semibold text-slate-900 text-base group-hover:text-indigo-600 transition-colors">
                    {next.title}
                  </div>
                </Link>
              </SpotlightCard>
            ) : (
              <div />
            )}
          </nav>

          {/* ── Back to all rules button ── */}
          <div className="mt-10 text-center">
            <Link
              href="/rules"
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-slate-100 hover:bg-slate-200/80 text-slate-800 text-xs sm:text-sm font-medium transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to all 15 Rules & Strategies</span>
            </Link>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
