import type { Metadata } from "next";
import Link from "next/link";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { client, sanityConfigured } from "@/sanity/lib/client";
import { postCardQuery } from "@/sanity/lib/queries";

export const metadata: Metadata = {
  title: "Sudoku Strategy Blog & Expert Solving Guides",
  description:
    "Explore in-depth Sudoku tutorials, advanced deduction guides, competitive 1v1 duel tips, and expert solving strategies to elevate your puzzle game.",
};

type PostSummary = {
  _id?: string;
  title: string;
  slug: string;
  publishedAt: string;
};

const starterArticles: PostSummary[] = [
  {
    slug: "master-expert-sudoku-without-guessing",
    title: "How to Solve Expert Sudoku Without Guessing: A Grandmaster's Step-by-Step Playbook",
    publishedAt: "2026-10-02T10:30:00.000Z",
  },
  {
    slug: "find-hidden-singles-with-confidence",
    title: "Find hidden singles with confidence",
    publishedAt: "2025-04-27T10:00:00.000Z",
  },
  {
    slug: "build-a-daily-sudoku-streak",
    title: "Build a daily Sudoku streak",
    publishedAt: "2025-04-26T10:00:00.000Z",
  },
  {
    slug: "win-more-1-vs-1-sudoku-duels",
    title: "Win more 1 vs 1 Sudoku duels",
    publishedAt: "2025-04-17T10:00:00.000Z",
  },
  {
    slug: "spotting-naked-pairs-and-triples",
    title: "Spotting naked pairs and triples early",
    publishedAt: "2025-04-16T10:00:00.000Z",
  },
  {
    slug: "x-wing-technique-guide",
    title: "In-depth X-Wing technique guide for hard puzzles",
    publishedAt: "2025-04-15T10:00:00.000Z",
  },
  {
    slug: "swordfish-vs-jellyfish-comparison",
    title: "A head-to-head Swordfish vs Jellyfish comparison",
    publishedAt: "2025-04-14T10:00:00.000Z",
  },
  {
    slug: "habits-that-cut-solve-time",
    title: "5 simple habits that cut your solve time in half",
    publishedAt: "2025-04-12T10:00:00.000Z",
  },
  {
    slug: "mistakes-intermediate-players-make",
    title: "Common mistakes intermediate players make",
    publishedAt: "2025-04-11T10:00:00.000Z",
  },
];

function formatShortDate(dateString: string) {
  try {
    const d = new Date(dateString);
    if (isNaN(d.getTime())) return dateString;
    return `${d.getMonth() + 1}/${d.getDate()}/${d.getFullYear()}`;
  } catch {
    return dateString;
  }
}

export default async function BlogsPage() {
  let cmsArticles: PostSummary[] = [];

  if (sanityConfigured) {
    try {
      cmsArticles = await client.fetch<PostSummary[]>(
        postCardQuery,
        {},
        { next: { revalidate: 60 } },
      );
    } catch {
      cmsArticles = [];
    }
  }

  // Combine curated and CMS articles cleanly without duplicate slugs
  const seenSlugs = new Set<string>();
  const articles: PostSummary[] = [];

  for (const item of [...starterArticles, ...cmsArticles]) {
    if (item.slug && !seenSlugs.has(item.slug)) {
      seenSlugs.add(item.slug);
      articles.push(item);
    }
  }

  return (
    <div className="flex min-h-screen flex-col bg-[#f9fbfc] text-slate-950">
      <Navbar />
      <main className="flex-1 px-5 pt-20 sm:pt-20 pb-2">
        {/* Title Header */}
        <section className="mx-auto max-w-2xl text-center">
          <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight text-neutral-950">
            Our Blog
          </h1>
          <p className="mt-2.5 text-sm sm:text-base font-normal text-neutral-500">
            follow for updates
          </p>
        </section>

        {/* Clean Blog List matching Cal AI aesthetic */}
        <section className="mx-auto max-w-xl sm:max-w-2xl mt-14 sm:mt-16 space-y-7 sm:space-y-8">
          {articles.map((article) => (
            <article key={article.slug} className="group">
              <Link href={`/blogs/${article.slug}`} className="block">
                <h2 className="text-lg sm:text-[19px] font-bold text-neutral-900 group-hover:text-neutral-600 transition-colors leading-snug">
                  {article.title}
                </h2>
                <time className="block text-xs sm:text-sm text-neutral-400 mt-1 font-normal">
                  {formatShortDate(article.publishedAt)}
                </time>
              </Link>
            </article>
          ))}
        </section>
      </main>
      <Footer />
    </div>
  );
}
