import type { Metadata } from "next";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { BlogList } from "@/components/blog/BlogList";
import { DownloadCTA } from "@/components/landing/DownloadCTA";
import { absoluteUrl, siteName } from "@/lib/site";
import { getAllBlogs } from "@/lib/blogs";
import { Sparkles } from "lucide-react";

export const metadata: Metadata = {
  title: "Sudoku King Blog - Strategies, Tips & Solving Guides",
  description:
    "Explore in-depth Sudoku solving strategies, neuroplasticity benefits, pencil notes tutorials, and expert tips from competitive solvers.",
  alternates: { canonical: "/blog" },
};

export default async function BlogPage() {
  const blogs = await getAllBlogs();
  const blogSchema = {
    "@context": "https://schema.org",
    "@type": "Blog",
    name: "Sudoku King Blog",
    url: absoluteUrl("/blog"),
    description:
      "In-depth Sudoku solving guides, cognitive science, and strategy tutorials.",
    publisher: {
      "@type": "Organization",
      name: siteName,
      logo: absoluteUrl("/sudoku-icon.png"),
    },
  };

  return (
    <div className="flex min-h-screen flex-col bg-white text-slate-900 selection:bg-slate-900 selection:text-white">
      <Navbar />

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(blogSchema) }}
      />

      <main className="flex-1">
        {/* Blog Header Hero */}
        <section className="pt-28 sm:pt-36 pb-12 sm:pb-16 bg-[#faf8f5] text-center border-b border-slate-200/50 mb-12">
          <div className="max-w-3xl mx-auto px-4 sm:px-6">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 border border-blue-200 text-blue-700 text-xs font-bold uppercase tracking-wider mb-4">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Sudoku King Editorial</span>
            </div>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-slate-900 leading-tight">
              The Sudoku King Blog
            </h1>
            <p className="mt-4 text-base sm:text-lg text-slate-600 leading-relaxed max-w-xl mx-auto">
              Master step-by-step logic strategies, explore the brain science behind puzzles, and elevate your solving speed.
            </p>
          </div>
        </section>

        {/* Blog Posts & Filtering */}
        <BlogList initialPosts={blogs} />

        {/* App Download Banner */}
        <DownloadCTA />
      </main>

      <Footer />
    </div>
  );
}
