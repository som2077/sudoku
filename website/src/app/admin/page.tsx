"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  Lock,
  Plus,
  Trash2,
  ExternalLink,
  CheckCircle,
  AlertCircle,
  Eye,
  LogOut,
  FileText,
  Clock,
  Calendar,
  Layers,
  Sparkles,
  ArrowLeft,
  ChevronRight,
} from "lucide-react";
import type { BlogPost } from "@/data/blogData";

const CATEGORIES = [
  "Strategy",
  "Brain Health",
  "Tutorial",
  "Beginner",
  "Advanced",
  "Mindfulness",
];

const PRESET_IMAGES = [
  { label: "Board Showcase 1", url: "/rightSides/1.png" },
  { label: "Difficulty Showcase 2", url: "/rightSides/2.png" },
  { label: "Challenges Showcase 3", url: "/rightSides/3.png" },
  { label: "Technique Icon", url: "/images/rules/x-wing-thumb.png" },
];

export default function AdminPage() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [password, setPassword] = useState("");
  const [authError, setAuthError] = useState("");
  const [activeTab, setActiveTab] = useState<"manage" | "create">("manage");

  // Articles list
  const [blogs, setBlogs] = useState<BlogPost[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  // Form states
  const [title, setTitle] = useState("");
  const [customSlug, setCustomSlug] = useState("");
  const [excerpt, setExcerpt] = useState("");
  const [category, setCategory] = useState("Strategy");
  const [authorName, setAuthorName] = useState("Sudoku King Editorial");
  const [authorRole, setAuthorRole] = useState("Puzzle Master");
  const [featuredImage, setFeaturedImage] = useState("/rightSides/1.png");
  const [tags, setTags] = useState("Sudoku, Strategy, Logic");
  const [content, setContent] = useState("");

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const [previewMode, setPreviewMode] = useState(false);

  // Check active session via secure httpOnly cookie
  useEffect(() => {
    const checkSession = async () => {
      try {
        const res = await fetch("/api/admin/session");
        const data = await res.json();
        if (res.ok && data.authenticated) {
          setIsAuthenticated(true);
          fetchBlogs();
        }
      } catch (err) {
        console.error("Session verification failed:", err);
      }
    };
    checkSession();
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError("");

    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });

      const data = await res.json();
      if (res.ok && data.success) {
        setIsAuthenticated(true);
        setPassword(""); // Securely wipe plain text password from state
        fetchBlogs();
      } else {
        setAuthError(data.message || "Incorrect admin password.");
      }
    } catch {
      setAuthError("Failed to connect to authentication server.");
    }
  };

  const handleLogout = async () => {
    try {
      await fetch("/api/admin/session", { method: "DELETE" });
    } catch (err) {
      console.error("Logout request error:", err);
    }
    setIsAuthenticated(false);
    setPassword("");
    setBlogs([]);
  };

  const fetchBlogs = async () => {
    setIsLoading(true);
    try {
      const res = await fetch("/api/admin/blogs");
      const data = await res.json();
      if (res.ok && data.blogs) {
        setBlogs(data.blogs);
      }
    } catch (err) {
      console.error("Error loading blogs:", err);
    } finally {
      setIsLoading(false);
    }
  };

  const handlePublish = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage(null);
    setIsSubmitting(true);

    // Split content by double newlines into paragraphs
    const paragraphs = content
      .split(/\n\s*\n/)
      .map((p) => p.trim())
      .filter(Boolean);

    if (paragraphs.length === 0) {
      setMessage({ type: "error", text: "Please enter some article content." });
      setIsSubmitting(false);
      return;
    }

    try {
      const res = await fetch("/api/admin/blogs", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          title,
          customSlug,
          excerpt,
          category,
          authorName,
          authorRole,
          featuredImage,
          tags,
          content: paragraphs,
        }),
      });

      const data = await res.json();
      if (res.ok && data.success) {
        setMessage({
          type: "success",
          text: "Article published successfully! It is now live on /blog.",
        });
        // Reset form
        setTitle("");
        setCustomSlug("");
        setExcerpt("");
        setContent("");
        fetchBlogs();
        setTimeout(() => setActiveTab("manage"), 1500);
      } else {
        setMessage({
          type: "error",
          text: data.message || "Failed to publish article.",
        });
      }
    } catch (err: any) {
      setMessage({ type: "error", text: err.message || "Server error occurred." });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (slug: string) => {
    if (!confirm(`Are you sure you want to delete the blog post "${slug}"?`)) return;

    try {
      const res = await fetch(`/api/admin/blogs?slug=${encodeURIComponent(slug)}`, {
        method: "DELETE",
      });

      const data = await res.json();
      if (res.ok && data.success) {
        setBlogs((prev) => prev.filter((b) => b.slug !== slug));
      } else {
        alert(data.message || "Failed to delete post.");
      }
    } catch {
      alert("Error deleting article.");
    }
  };

  // Word count & read time helper
  const wordCount = content.trim().split(/\s+/).filter(Boolean).length;
  const estimatedMins = Math.max(1, Math.ceil(wordCount / 180));

  // Auto-slug generator
  const generatedSlug = (customSlug || title)
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");

  // ── Render: Login Screen ──
  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-[#faf8f5] flex items-center justify-center p-4">
        <div className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-8 sm:p-10 shadow-xl text-center">
          <div className="w-16 h-16 rounded-2xl bg-slate-900 text-white flex items-center justify-center mx-auto mb-6 shadow-md">
            <Lock className="w-8 h-8" />
          </div>

          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
            Sudoku King Admin
          </h1>
          <p className="mt-2 text-sm text-slate-500">
            Enter your master password to publish and manage blog articles.
          </p>

          <form onSubmit={handleLogin} className="mt-8 space-y-4 text-left">
            <div>
              <label
                htmlFor="password"
                className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-2"
              >
                Admin Password
              </label>
              <input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter password..."
                required
                className="w-full rounded-xl border border-slate-300 px-4 py-3 text-sm text-slate-900 focus:border-slate-900 focus:ring-1 focus:ring-slate-900 outline-none"
              />
            </div>

            {authError && (
              <div className="flex items-center gap-2 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{authError}</span>
              </div>
            )}

            <button
              type="submit"
              className="w-full rounded-xl bg-slate-900 py-3.5 text-sm font-bold text-white hover:bg-slate-800 transition-colors shadow-md"
            >
              Sign In to Dashboard
            </button>
          </form>

          <p className="mt-6 text-[11px] text-slate-400">
            Default password is <code className="bg-slate-100 px-1 py-0.5 rounded">sudokuking2026</code> (configurable in .env.local)
          </p>
        </div>
      </div>
    );
  }

  // ── Render: Admin Dashboard ──
  return (
    <div className="min-h-screen bg-[#faf8f5] text-slate-900">
      {/* Top Navbar */}
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/90 backdrop-blur-md px-4 sm:px-8 py-3.5 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-slate-900 text-white flex items-center justify-center font-bold text-sm">
            👑
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-900 leading-tight">
              Sudoku King Admin
            </h2>
            <p className="text-[11px] text-slate-500">Blog Publishing Portal</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <Link
            href="/blog"
            target="_blank"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-slate-200 bg-slate-50 hover:bg-slate-100 text-xs font-semibold text-slate-700 transition-colors"
          >
            <span>View Blog</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-slate-100 hover:bg-rose-50 hover:text-rose-700 text-xs font-semibold text-slate-600 transition-colors"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Logout</span>
          </button>
        </div>
      </header>

      {/* Main Container */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-10">
        {/* Navigation Tabs */}
        <div className="flex items-center justify-between border-b border-slate-200 pb-4 mb-8">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setActiveTab("manage")}
              className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-colors ${
                activeTab === "manage"
                  ? "bg-slate-900 text-white"
                  : "bg-white text-slate-600 hover:bg-slate-100 border border-slate-200"
              }`}
            >
              All Articles ({blogs.length})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("create")}
              className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-colors ${
                activeTab === "create"
                  ? "bg-slate-900 text-white"
                  : "bg-white text-slate-600 hover:bg-slate-100 border border-slate-200"
              }`}
            >
              <Plus className="w-4 h-4" />
              <span>Write New Article</span>
            </button>
          </div>
        </div>

        {/* TAB 1: Manage Articles */}
        {activeTab === "manage" && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-xl font-bold text-slate-900">
                Published Articles
              </h3>
              <button
                type="button"
                onClick={fetchBlogs}
                className="text-xs text-blue-600 hover:underline font-semibold"
              >
                Refresh List
              </button>
            </div>

            {isLoading ? (
              <div className="p-12 text-center text-sm text-slate-500">
                Loading articles...
              </div>
            ) : blogs.length === 0 ? (
              <div className="rounded-3xl border border-slate-200 bg-white p-12 text-center">
                <FileText className="w-10 h-10 text-slate-300 mx-auto mb-3" />
                <h4 className="text-base font-bold text-slate-800">
                  No articles yet
                </h4>
                <p className="text-xs text-slate-500 mt-1 mb-4">
                  Write your first daily article to share with players!
                </p>
                <button
                  type="button"
                  onClick={() => setActiveTab("create")}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-900 text-white text-xs font-bold"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Write First Article</span>
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-3.5">
                {blogs.map((b) => (
                  <div
                    key={b.slug}
                    className="rounded-2xl border border-slate-200/90 bg-white p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:shadow-xs transition-shadow"
                  >
                    <div className="space-y-1.5">
                      <div className="flex items-center gap-2 text-xs">
                        <span className="px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 font-bold uppercase text-[10px]">
                          {b.category}
                        </span>
                        <span className="text-slate-400">•</span>
                        <span className="text-slate-500 flex items-center gap-1">
                          <Calendar className="w-3 h-3" />
                          {b.publishedAt}
                        </span>
                        <span className="text-slate-400">•</span>
                        <span className="text-slate-500 flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          {b.readTime}
                        </span>
                      </div>
                      <h4 className="text-base sm:text-lg font-bold text-slate-900 leading-snug">
                        {b.title}
                      </h4>
                      <p className="text-xs text-slate-500 font-mono">
                        /blog/{b.slug}
                      </p>
                    </div>

                    <div className="flex items-center gap-2 shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-slate-100">
                      <Link
                        href={`/blog/${b.slug}`}
                        target="_blank"
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl border border-slate-200 hover:bg-slate-50 text-xs font-bold text-slate-700 transition-colors"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>View</span>
                      </Link>
                      <button
                        type="button"
                        onClick={() => handleDelete(b.slug)}
                        aria-label={`Delete ${b.title}`}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl border border-rose-200 bg-rose-50/50 hover:bg-rose-100 text-xs font-bold text-rose-700 transition-colors"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Delete</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 2: Write New Article */}
        {activeTab === "create" && (
          <div className="rounded-3xl border border-slate-200/90 bg-white p-6 sm:p-10 shadow-xs">
            <div className="flex items-center justify-between border-b border-slate-100 pb-5 mb-6">
              <div>
                <h3 className="text-2xl font-bold text-slate-900 tracking-tight">
                  Write New Blog Article
                </h3>
                <p className="text-xs text-slate-500 mt-1">
                  Fill out the form below. Once published, the post will be available live instantly.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setPreviewMode(!previewMode)}
                className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold border transition-colors ${
                  previewMode
                    ? "bg-blue-600 text-white border-blue-600"
                    : "bg-slate-100 text-slate-700 border-slate-200 hover:bg-slate-200"
                }`}
              >
                <Eye className="w-3.5 h-3.5" />
                <span>{previewMode ? "Edit Mode" : "Preview Mode"}</span>
              </button>
            </div>

            {message && (
              <div
                className={`mb-6 p-4 rounded-2xl flex items-center gap-3 text-xs sm:text-sm font-medium ${
                  message.type === "success"
                    ? "bg-emerald-50 border border-emerald-200 text-emerald-800"
                    : "bg-rose-50 border border-rose-200 text-rose-800"
                }`}
              >
                {message.type === "success" ? (
                  <CheckCircle className="w-5 h-5 shrink-0 text-emerald-600" />
                ) : (
                  <AlertCircle className="w-5 h-5 shrink-0 text-rose-600" />
                )}
                <span>{message.text}</span>
              </div>
            )}

            {previewMode ? (
              /* Live Preview */
              <div className="space-y-6 p-6 rounded-2xl bg-[#faf8f5] border border-slate-200">
                <div className="inline-flex items-center gap-2">
                  <span className="px-3 py-1 rounded-full bg-blue-50 text-blue-700 border border-blue-200 text-xs font-bold uppercase">
                    {category}
                  </span>
                  <span className="text-xs text-slate-500">
                    {estimatedMins} min read
                  </span>
                </div>
                <h2 className="text-3xl font-bold text-slate-900">
                  {title || "Untitled Article"}
                </h2>
                <p className="text-sm text-slate-500 italic">
                  By {authorName} ({authorRole}) • Live URL: /blog/{generatedSlug}
                </p>
                <p className="text-base font-medium text-slate-700">
                  {excerpt || "Excerpt will appear here..."}
                </p>
                <div className="space-y-4 text-sm sm:text-base text-slate-600 leading-relaxed border-t border-slate-200 pt-6">
                  {content.split(/\n\s*\n/).map((par, i) => (
                    <p key={i}>{par}</p>
                  ))}
                </div>
              </div>
            ) : (
              /* Editor Form */
              <form onSubmit={handlePublish} className="space-y-6">
                {/* Title */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                    Article Title *
                  </label>
                  <input
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="e.g., 7 Ways to Solve Faster in Sudoku"
                    required
                    className="w-full rounded-2xl border border-slate-300 px-4 py-3 text-base text-slate-900 font-semibold focus:border-slate-900 focus:ring-1 focus:ring-slate-900 outline-none"
                  />
                  <p className="text-xs text-slate-400 mt-1.5">
                    Live URL Preview: <span className="font-mono text-slate-600">/blog/{generatedSlug || "your-slug"}</span>
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  {/* Category */}
                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                      Category *
                    </label>
                    <select
                      value={category}
                      onChange={(e) => setCategory(e.target.value)}
                      className="w-full rounded-2xl border border-slate-300 px-4 py-3 text-sm text-slate-900 font-medium focus:border-slate-900 focus:ring-1 focus:ring-slate-900 outline-none bg-white"
                    >
                      {CATEGORIES.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Custom Slug (Optional) */}
                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                      Custom Slug (Optional)
                    </label>
                    <input
                      type="text"
                      value={customSlug}
                      onChange={(e) => setCustomSlug(e.target.value)}
                      placeholder="e.g., speed-solving-guide"
                      className="w-full rounded-2xl border border-slate-300 px-4 py-3 text-sm text-slate-900 focus:border-slate-900 focus:ring-1 focus:ring-slate-900 outline-none font-mono"
                    />
                  </div>
                </div>

                {/* Excerpt */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                    Short Excerpt / Summary *
                  </label>
                  <textarea
                    rows={2}
                    value={excerpt}
                    onChange={(e) => setExcerpt(e.target.value)}
                    placeholder="Brief 2-line summary for social media and card previews..."
                    className="w-full rounded-2xl border border-slate-300 px-4 py-3 text-sm text-slate-900 focus:border-slate-900 focus:ring-1 focus:ring-slate-900 outline-none resize-y"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  {/* Author Name */}
                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                      Author Name
                    </label>
                    <input
                      type="text"
                      value={authorName}
                      onChange={(e) => setAuthorName(e.target.value)}
                      placeholder="e.g., Sudoku King Editorial"
                      className="w-full rounded-2xl border border-slate-300 px-4 py-3 text-sm text-slate-900 focus:border-slate-900 focus:ring-1 focus:ring-slate-900 outline-none"
                    />
                  </div>

                  {/* Author Role */}
                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                      Author Role / Title
                    </label>
                    <input
                      type="text"
                      value={authorRole}
                      onChange={(e) => setAuthorRole(e.target.value)}
                      placeholder="e.g., Puzzle Master"
                      className="w-full rounded-2xl border border-slate-300 px-4 py-3 text-sm text-slate-900 focus:border-slate-900 focus:ring-1 focus:ring-slate-900 outline-none"
                    />
                  </div>
                </div>

                {/* Featured Image Preset Selector */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                    Featured Image
                  </label>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mb-2">
                    {PRESET_IMAGES.map((img) => (
                      <button
                        key={img.url}
                        type="button"
                        onClick={() => setFeaturedImage(img.url)}
                        className={`p-2.5 rounded-xl border text-xs font-medium text-left truncate transition-all ${
                          featuredImage === img.url
                            ? "border-slate-900 bg-slate-900 text-white shadow-xs"
                            : "border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100"
                        }`}
                      >
                        {img.label}
                      </button>
                    ))}
                  </div>
                  <input
                    type="text"
                    value={featuredImage}
                    onChange={(e) => setFeaturedImage(e.target.value)}
                    placeholder="Or enter custom image URL: /rightSides/1.png"
                    className="w-full rounded-2xl border border-slate-300 px-4 py-2.5 text-xs text-slate-900 font-mono focus:border-slate-900 outline-none"
                  />
                </div>

                {/* Article Content */}
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
                      Article Content (Separate paragraphs with blank lines) *
                    </label>
                    <span className="text-xs text-slate-400">
                      {wordCount} words • ~{estimatedMins} min read
                    </span>
                  </div>
                  <textarea
                    rows={12}
                    value={content}
                    onChange={(e) => setContent(e.target.value)}
                    placeholder="Write your article here...
Press Enter twice to start a new paragraph.

You can write tips, techniques, strategies, or stories for your players!"
                    required
                    className="w-full rounded-2xl border border-slate-300 p-4 text-sm text-slate-900 leading-relaxed focus:border-slate-900 focus:ring-1 focus:ring-slate-900 outline-none resize-y"
                  />
                </div>

                {/* Tags */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                    Tags (Comma separated)
                  </label>
                  <input
                    type="text"
                    value={tags}
                    onChange={(e) => setTags(e.target.value)}
                    placeholder="Sudoku, Strategy, Daily Puzzles"
                    className="w-full rounded-2xl border border-slate-300 px-4 py-3 text-sm text-slate-900 focus:border-slate-900 outline-none"
                  />
                </div>

                {/* Action Buttons */}
                <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-3">
                  <button
                    type="button"
                    onClick={() => setActiveTab("manage")}
                    className="px-5 py-3 rounded-2xl border border-slate-300 text-xs sm:text-sm font-semibold text-slate-700 hover:bg-slate-50 transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="px-6 py-3 rounded-2xl bg-slate-900 text-white text-xs sm:text-sm font-bold hover:bg-slate-800 transition-colors shadow-md disabled:opacity-50"
                  >
                    {isSubmitting ? "Publishing..." : "Publish Article Live"}
                  </button>
                </div>
              </form>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
