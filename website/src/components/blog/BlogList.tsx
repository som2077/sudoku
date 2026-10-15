"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight, Clock, Calendar, Sparkles, BookOpen } from "lucide-react";
import { blogPosts, type BlogPost } from "@/data/blogData";
import { sudokuTechniques } from "@/data/sudokuRulesData";

const categories = ["All", "Strategy", "Brain Health", "Tutorial", "Beginner", "Advanced", "Mindfulness"];

interface BlogListProps {
  initialPosts?: BlogPost[];
}

export function BlogList({ initialPosts = blogPosts }: BlogListProps) {
  const [posts, setPosts] = useState<BlogPost[]>(initialPosts);
  const [selectedCategory, setSelectedCategory] = useState("All");

  useEffect(() => {
    // Fetch latest blogs from API to reflect newly published articles immediately
    fetch("/api/admin/blogs")
      .then((res) => res.json())
      .then((data) => {
        if (data.success && Array.isArray(data.blogs)) {
          setPosts(data.blogs);
        }
      })
      .catch(() => {});
  }, []);

  const filteredPosts =
    selectedCategory === "All"
      ? posts
      : posts.filter((post) => post.category === selectedCategory);

  const featuredPost = posts[0] || blogPosts[0];

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 pb-20">
      {/* Category Filter Tabs */}
      <div className="flex flex-wrap items-center justify-center gap-2 mb-12 sm:mb-16">
        {categories.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setSelectedCategory(cat)}
            className={`px-4 py-2 rounded-full text-xs sm:text-sm font-semibold transition-all duration-200 cursor-pointer ${
              selectedCategory === cat
                ? "bg-slate-900 text-white shadow-sm"
                : "bg-slate-100 text-slate-600 hover:bg-slate-200/80 hover:text-slate-900"
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Featured Article (Shown when "All" or "Strategy" is selected) */}
      {(selectedCategory === "All" || selectedCategory === featuredPost.category) && (
        <div className="mb-14 sm:mb-16">
          <div className="rounded-3xl border border-slate-200/90 bg-white overflow-hidden shadow-sm hover:shadow-md transition-shadow duration-300">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
              <div className="lg:col-span-7 p-7 sm:p-10 flex flex-col justify-between">
                <div>
                  <div className="flex items-center gap-3 mb-4">
                    <span className="px-3 py-1 rounded-full bg-blue-50 border border-blue-200 text-blue-700 text-xs font-bold uppercase tracking-wider">
                      Featured • {featuredPost.category}
                    </span>
                    <span className="flex items-center gap-1 text-xs text-slate-500">
                      <Clock className="w-3.5 h-3.5" />
                      {featuredPost.readTime}
                    </span>
                  </div>
                  <Link href={`/blog/${featuredPost.slug}`}>
                    <h3 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-slate-900 tracking-tight leading-snug hover:text-blue-600 transition-colors">
                      {featuredPost.title}
                    </h3>
                  </Link>
                  <p className="mt-4 text-sm sm:text-base text-slate-600 leading-relaxed">
                    {featuredPost.excerpt}
                  </p>
                </div>

                <div className="mt-8 flex items-center justify-between pt-6 border-t border-slate-100">
                  <div className="flex items-center gap-3">
                    <Image
                      src={featuredPost.author.avatar}
                      alt={featuredPost.author.name}
                      width={36}
                      height={36}
                      className="rounded-full object-cover border border-slate-200"
                    />
                    <div>
                      <h4 className="text-xs sm:text-sm font-semibold text-slate-900 leading-tight">
                        {featuredPost.author.name}
                      </h4>
                      <p className="text-[11px] text-slate-500">{featuredPost.publishedAt}</p>
                    </div>
                  </div>

                  <Link
                    href={`/blog/${featuredPost.slug}`}
                    className="inline-flex items-center gap-2 text-xs sm:text-sm font-bold text-blue-600 hover:text-blue-700 transition-colors group"
                  >
                    <span>Read Article</span>
                    <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                  </Link>
                </div>
              </div>

              <div className="lg:col-span-5 bg-gradient-to-br from-blue-50 to-indigo-50/50 h-full min-h-[260px] sm:min-h-[320px] p-6 flex items-center justify-center">
                <div className="relative w-48 sm:w-56 aspect-[1132/1956] drop-shadow-xl hover:scale-105 transition-transform duration-300">
                  <Image
                    src={featuredPost.featuredImage}
                    alt={featuredPost.title}
                    fill
                    className="object-contain"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Grid of Posts */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
        {filteredPosts
          .filter((post) => selectedCategory !== "All" || post.slug !== featuredPost.slug)
          .map((post) => (
            <article
              key={post.slug}
              className="rounded-3xl border border-slate-200/90 bg-white overflow-hidden shadow-2xs hover:shadow-md hover:border-slate-300 transition-all duration-300 flex flex-col justify-between"
            >
              <div>
                <div className="relative h-48 bg-gradient-to-br from-slate-50 to-slate-100 flex items-center justify-center p-4 overflow-hidden">
                  <div className="relative w-28 h-full">
                    <Image
                      src={post.featuredImage}
                      alt={post.title}
                      fill
                      className="object-contain drop-shadow-md"
                    />
                  </div>
                  <span className="absolute top-4 left-4 px-2.5 py-0.5 rounded-full bg-white/90 backdrop-blur-sm border border-slate-200 text-slate-800 text-[11px] font-bold">
                    {post.category}
                  </span>
                </div>

                <div className="p-6">
                  <div className="flex items-center gap-3 text-xs text-slate-500 mb-2">
                    <span className="flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5" />
                      {post.publishedAt}
                    </span>
                    <span>•</span>
                    <span className="flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5" />
                      {post.readTime}
                    </span>
                  </div>

                  <Link href={`/blog/${post.slug}`}>
                    <h3 className="text-lg font-bold text-slate-900 tracking-tight leading-snug hover:text-blue-600 transition-colors line-clamp-2">
                      {post.title}
                    </h3>
                  </Link>

                  <p className="mt-2.5 text-xs sm:text-sm text-slate-600 leading-relaxed line-clamp-3">
                    {post.excerpt}
                  </p>
                </div>
              </div>

              <div className="p-6 pt-0 border-t border-slate-100 flex items-center justify-between mt-4">
                <div className="flex items-center gap-2.5 pt-4">
                  <Image
                    src={post.author.avatar}
                    alt={post.author.name}
                    width={28}
                    height={28}
                    className="rounded-full object-cover border border-slate-200"
                  />
                  <span className="text-xs font-semibold text-slate-800">
                    {post.author.name}
                  </span>
                </div>

                <Link
                  href={`/blog/${post.slug}`}
                  aria-label={`Read ${post.title}`}
                  className="pt-4 inline-flex items-center gap-1 text-xs font-bold text-blue-600 hover:text-blue-700 group"
                >
                  <span>Read</span>
                  <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
                </Link>
              </div>
            </article>
          ))}
      </div>

      {/* Technique Guides Shelf */}
      <div className="mt-20 sm:mt-28 pt-14 border-t border-slate-200">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-50 text-amber-700 text-xs font-semibold mb-2">
              <BookOpen className="w-3.5 h-3.5" />
              <span>Step-by-Step Solving Guides</span>
            </div>
            <h3 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
              Master the 15 Core Sudoku Techniques
            </h3>
          </div>
          <Link
            href="/rules"
            className="inline-flex items-center gap-2 text-sm font-bold text-slate-900 hover:text-blue-600 transition-colors"
          >
            <span>View All 15 Guides</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {sudokuTechniques.slice(0, 4).map((tech) => (
            <Link
              key={tech.slug}
              href={`/rules/${tech.slug}`}
              className="rounded-2xl border border-slate-200/90 bg-white p-5 hover:border-slate-300 hover:shadow-sm transition-all duration-200 group"
            >
              <span
                className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full ${
                  tech.difficulty === "Beginner"
                    ? "bg-emerald-50 text-emerald-700"
                    : tech.difficulty === "Intermediate"
                    ? "bg-blue-50 text-blue-700"
                    : "bg-purple-50 text-purple-700"
                }`}
              >
                {tech.difficulty}
              </span>
              <h4 className="mt-3 text-base font-bold text-slate-900 group-hover:text-blue-600 transition-colors">
                {tech.title}
              </h4>
              <p className="mt-1.5 text-xs text-slate-500 line-clamp-2 leading-relaxed">
                {tech.shortDescription}
              </p>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
