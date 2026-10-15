import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { DownloadCTA } from "@/components/landing/DownloadCTA";
import { blogPosts, getBlogPostBySlug } from "@/data/blogData";
import { getBlogBySlug, getAllBlogs } from "@/lib/blogs";
import {
  sudokuTechniques,
  getTechniqueBySlug,
  getTechniqueNavigation,
} from "@/data/sudokuRulesData";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Calendar,
  ChevronRight,
  Clock,
  Home,
  Share2,
  Sparkles,
} from "lucide-react";
import { absoluteUrl } from "@/lib/site";
import SpotlightCard from "@/components/SpotlightCard";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  const params: { slug: string }[] = [];

  // Add blog post slugs
  for (const post of blogPosts) {
    params.push({ slug: post.slug });
  }

  // Add technique slugs
  for (const tech of sudokuTechniques) {
    params.push({ slug: tech.slug });
    if (tech.originalSlug && tech.originalSlug !== tech.slug) {
      params.push({ slug: tech.originalSlug });
    }
  }

  return params;
}

export const dynamicParams = true;

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const post = (await getBlogBySlug(slug)) || getBlogPostBySlug(slug);

  if (post) {
    return {
      title: `${post.title} | Sudoku King Blog`,
      description: post.excerpt,
      alternates: { canonical: `/blog/${post.slug}` },
      openGraph: {
        title: post.title,
        description: post.excerpt,
        url: absoluteUrl(`/blog/${post.slug}`),
        type: "article",
        publishedTime: post.publishedAt,
        authors: [post.author.name],
      },
    };
  }

  const technique = getTechniqueBySlug(slug);
  if (technique) {
    return {
      title: `${technique.title} - Sudoku Solving Technique | Sudoku King`,
      description: technique.shortDescription,
      alternates: { canonical: `/blog/${technique.slug}` },
    };
  }

  return { title: "Article Not Found | Sudoku King" };
}

export default async function BlogPostPage({ params }: PageProps) {
  const { slug } = await params;
  const post = (await getBlogBySlug(slug)) || getBlogPostBySlug(slug);

  // If this is a regular editorial blog post:
  if (post) {
    const all = await getAllBlogs();
    const relatedPosts = all
      .filter((p) => p.slug !== post.slug)
      .slice(0, 2);

    return (
      <div className="flex min-h-screen flex-col bg-white text-slate-900 selection:bg-slate-900 selection:text-white">
        <Navbar />

        <main className="flex-1">
          {/* Header & Breadcrumbs */}
          <section className="pt-28 sm:pt-36 pb-12 sm:pb-16 bg-[#faf8f5] border-b border-slate-200/50">
            <div className="max-w-4xl mx-auto px-4 sm:px-6">
              {/* Breadcrumb Navigation */}
              <nav aria-label="Breadcrumb" className="mb-6">
                <ol className="flex items-center gap-2 text-xs sm:text-sm font-medium text-slate-500">
                  <li>
                    <Link href="/" className="hover:text-slate-900 transition-colors flex items-center gap-1">
                      <Home className="w-3.5 h-3.5" />
                      <span>Home</span>
                    </Link>
                  </li>
                  <li>
                    <ChevronRight className="w-3.5 h-3.5 text-slate-300" />
                  </li>
                  <li>
                    <Link href="/blog" className="hover:text-slate-900 transition-colors">
                      Blog
                    </Link>
                  </li>
                  <li>
                    <ChevronRight className="w-3.5 h-3.5 text-slate-300" />
                  </li>
                  <li className="text-slate-900 font-semibold truncate max-w-[200px] sm:max-w-none">
                    {post.title}
                  </li>
                </ol>
              </nav>

              <div className="inline-flex items-center gap-2 mb-4">
                <span className="px-3 py-1 rounded-full bg-blue-50 border border-blue-200 text-blue-700 text-xs font-bold uppercase tracking-wider">
                  {post.category}
                </span>
                <span className="flex items-center gap-1 text-xs text-slate-500">
                  <Clock className="w-3.5 h-3.5" />
                  {post.readTime}
                </span>
              </div>

              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-slate-900 leading-tight">
                {post.title}
              </h1>

              {/* Author Bar */}
              <div className="mt-8 flex items-center gap-3 pt-6 border-t border-slate-200">
                <Image
                  src={post.author.avatar}
                  alt={post.author.name}
                  width={44}
                  height={44}
                  className="rounded-full object-cover border border-slate-200"
                />
                <div>
                  <h3 className="text-sm font-bold text-slate-900 leading-tight">
                    {post.author.name}
                  </h3>
                  <p className="text-xs text-slate-500">{post.author.role} • {post.publishedAt}</p>
                </div>
              </div>
            </div>
          </section>

          {/* Article Body */}
          <article className="max-w-3xl mx-auto px-4 sm:px-6 py-12 sm:py-16">
            <div className="prose prose-slate max-w-none">
              <p className="text-lg sm:text-xl font-medium text-slate-700 leading-relaxed mb-8">
                {post.excerpt}
              </p>

              <div className="space-y-6 text-base sm:text-lg text-slate-600 leading-relaxed">
                {post.content.map((paragraph, idx) => (
                  <p key={idx}>{paragraph}</p>
                ))}
              </div>
            </div>

            {/* Pro Tip Card */}
            <div className="mt-12 rounded-3xl border border-blue-200 bg-blue-50/50 p-6 sm:p-8">
              <div className="flex items-center gap-2 text-blue-900 font-bold text-base mb-2">
                <Sparkles className="w-5 h-5 text-blue-600" />
                <span>Practice this in the Sudoku King App</span>
              </div>
              <p className="text-sm text-blue-800 leading-relaxed">
                You can try these exact techniques in Sudoku King. Our smart hint engine will highlight candidates and walk you through step-by-step logic whenever you get stuck.
              </p>
            </div>

            {/* Back to Blog */}
            <div className="mt-12 pt-8 border-t border-slate-200 flex items-center justify-between">
              <Link
                href="/blog"
                className="inline-flex items-center gap-2 text-sm font-bold text-slate-900 hover:text-blue-600 transition-colors"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Back to All Articles</span>
              </Link>
            </div>
          </article>

          {/* Related Articles */}
          {relatedPosts.length > 0 && (
            <section className="py-16 bg-[#faf8f5] border-t border-slate-200/50">
              <div className="max-w-5xl mx-auto px-4 sm:px-6">
                <h3 className="text-2xl font-bold text-slate-900 mb-8">
                  Related Articles
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {relatedPosts.map((rel) => (
                    <Link
                      key={rel.slug}
                      href={`/blog/${rel.slug}`}
                      className="rounded-3xl border border-slate-200/90 bg-white p-6 hover:border-slate-300 hover:shadow-sm transition-all group"
                    >
                      <span className="text-[11px] font-bold text-blue-600 uppercase">
                        {rel.category} • {rel.readTime}
                      </span>
                      <h4 className="mt-2 text-lg font-bold text-slate-900 group-hover:text-blue-600 transition-colors">
                        {rel.title}
                      </h4>
                      <p className="mt-2 text-xs sm:text-sm text-slate-500 line-clamp-2">
                        {rel.excerpt}
                      </p>
                    </Link>
                  ))}
                </div>
              </div>
            </section>
          )}

          <DownloadCTA />
        </main>

        <Footer />
      </div>
    );
  }

  // If slug is a technique from sudokuRulesData:
  const technique = getTechniqueBySlug(slug);
  if (!technique) {
    notFound();
  }

  const { prev, next } = getTechniqueNavigation(technique.slug);
  const badgeColor =
    technique.difficulty === "Beginner"
      ? "bg-emerald-50 text-emerald-700 border-emerald-200/70"
      : technique.difficulty === "Intermediate"
      ? "bg-amber-50 text-amber-700 border-amber-200/70"
      : "bg-indigo-50 text-indigo-700 border-indigo-200/70";

  return (
    <div className="flex min-h-screen flex-col bg-white text-slate-900 selection:bg-slate-900 selection:text-white">
      <Navbar />

      <main className="flex-1">
        <section className="pt-28 sm:pt-36 pb-10 sm:pb-14 bg-[#faf8f5] border-b border-slate-200/50">
          <div className="container mx-auto max-w-4xl px-4 sm:px-8">
            <nav aria-label="Breadcrumb" className="mb-6">
              <ol className="flex items-center gap-2 text-xs sm:text-sm font-medium text-slate-500">
                <li>
                  <Link href="/" className="hover:text-slate-900 transition-colors flex items-center gap-1">
                    <Home className="w-3.5 h-3.5" />
                    <span>Home</span>
                  </Link>
                </li>
                <li>
                  <ChevronRight className="w-3.5 h-3.5 text-slate-300" />
                </li>
                <li>
                  <Link href="/blog" className="hover:text-slate-900 transition-colors">
                    Blog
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

            <div className="flex items-center gap-2.5 mb-3">
              <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-bold border ${badgeColor}`}>
                {technique.difficulty}
              </span>
              <span className="text-xs text-slate-500 flex items-center gap-1 font-medium">
                <BookOpen className="w-3.5 h-3.5" /> Solving Technique
              </span>
            </div>

            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-slate-900">
              {technique.headingTitle || technique.title}
            </h1>
            <p className="mt-3 text-base sm:text-lg text-slate-600 max-w-2xl leading-relaxed">
              {technique.shortDescription}
            </p>
          </div>
        </section>

        {/* Content Paragraphs & Images */}
        <section className="py-12 sm:py-16">
          <div className="container mx-auto max-w-4xl px-4 sm:px-8 space-y-10">
            {technique.paragraphs.map((p, idx) => (
              <p key={idx} className="text-base sm:text-lg leading-relaxed text-slate-700 font-normal">
                {p}
              </p>
            ))}

            {technique.images && technique.images.length > 0 && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-4">
                {technique.images.map((img, i) => (
                  <div key={i} className="rounded-2xl border border-slate-200 overflow-hidden bg-white p-3 shadow-xs">
                    <Image
                      src={img.url}
                      alt={img.alt || technique.title}
                      width={500}
                      height={500}
                      className="w-full h-auto object-contain rounded-xl"
                    />
                    {img.alt && (
                      <p className="mt-2 text-xs text-center text-slate-500 font-medium">
                        {img.alt}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>

        <DownloadCTA />
      </main>

      <Footer />
    </div>
  );
}
