/**
 * Input sanitization, validation, and XSS defense utilities.
 */

const RESERVED_SLUGS = new Set([
  "admin",
  "api",
  "auth",
  "blog",
  "blogs",
  "contact",
  "dashboard",
  "feed",
  "home",
  "login",
  "logout",
  "privacy",
  "robots",
  "rules",
  "sitemap",
  "sudoku-rules",
  "terms",
  "null",
  "undefined",
]);

/**
 * Remove potential HTML/script tags and control characters from string input.
 */
export function sanitizeText(input: unknown, maxLength: number = 1000): string {
  if (typeof input !== "string") return "";

  // Strip null bytes and ASCII control characters except standard whitespace
  let clean = input.replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g, "");

  // Strip HTML tags (<script>, <iframe>, <a>, etc.)
  clean = clean.replace(/<[^>]*>?/gm, "");

  return clean.trim().slice(0, maxLength);
}

/**
 * Validates and converts input into a strict URL-safe slug.
 * Allows only lowercase alphanumeric characters and single hyphens.
 */
export function sanitizeSlug(input: unknown): string {
  if (typeof input !== "string") return "";

  let slug = input
    .toLowerCase()
    .trim()
    // Replace accented characters
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    // Remove all characters except lowercase alphanumeric and spaces/hyphens
    .replace(/[^a-z0-9\s-]/g, "")
    // Replace multiple spaces and hyphens with a single hyphen
    .replace(/[\s-]+/g, "-")
    // Trim leading/trailing hyphens
    .replace(/^-+|-+$/g, "");

  if (slug.length > 80) {
    slug = slug.slice(0, 80).replace(/-+$/g, "");
  }

  // Prevent reserved route collisions
  if (RESERVED_SLUGS.has(slug)) {
    slug = `${slug}-article`;
  }

  return slug;
}

/**
 * Ensure an image URL is safe:
 * Only local relative paths starting with / or secure HTTPS URLs.
 * Rejects javascript:, data:, vbscript:, file:, etc.
 */
export function isSafeImageUrl(url: unknown): boolean {
  if (typeof url !== "string") return false;
  const trimmed = url.trim();

  // Internal relative path (e.g. /rightSides/1.png, /images/...)
  if (trimmed.startsWith("/") && !trimmed.startsWith("//") && !trimmed.includes("..")) {
    return true;
  }

  // Secure external HTTPS URL
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === "https:";
  } catch {
    return false;
  }
}

import type { BlogPost } from "@/data/blogData";

export type BlogCategory = BlogPost["category"];

export const VALID_CATEGORIES: BlogCategory[] = [
  "Strategy",
  "Brain Health",
  "Tutorial",
  "Advanced",
  "Mindfulness",
  "Beginner",
];

export interface SanitizedPostData {
  slug: string;
  title: string;
  excerpt: string;
  content: string[];
  category: BlogCategory;
  authorName: string;
  authorRole: string;
  featuredImage: string;
  tags: string[];
}

/**
 * Comprehensive schema validation and sanitization for incoming blog post submissions.
 */
export function validateAndSanitizePost(body: any): {
  valid: boolean;
  data?: SanitizedPostData;
  error?: string;
} {
  if (!body || typeof body !== "object") {
    return { valid: false, error: "Invalid request payload." };
  }

  // Title validation
  const title = sanitizeText(body.title, 200);
  if (!title || title.length < 3) {
    return { valid: false, error: "Title must be between 3 and 200 characters long." };
  }

  // Content validation
  let rawContent = body.content;
  let paragraphs: string[] = [];

  if (Array.isArray(rawContent)) {
    paragraphs = rawContent
      .map((p) => sanitizeText(p, 10000))
      .filter((p) => p.length > 0);
  } else if (typeof rawContent === "string") {
    paragraphs = rawContent
      .split(/\n\s*\n/)
      .map((p) => sanitizeText(p, 10000))
      .filter((p) => p.length > 0);
  }

  if (paragraphs.length === 0) {
    return { valid: false, error: "Blog post content cannot be empty." };
  }

  const totalContentLength = paragraphs.reduce((acc, p) => acc + p.length, 0);
  if (totalContentLength > 100000) {
    return { valid: false, error: "Content payload exceeds the 100KB limit." };
  }

  // Slug generation and validation
  const rawSlug = body.customSlug ? String(body.customSlug) : title;
  let slug = sanitizeSlug(rawSlug);
  if (!slug) {
    slug = `article-${Date.now()}`;
  }

  // Excerpt validation
  let excerpt = sanitizeText(body.excerpt, 400);
  if (!excerpt) {
    excerpt = paragraphs[0]?.slice(0, 160) || "";
  }

  // Category validation
  let category: BlogCategory = "Strategy";
  if (body.category && VALID_CATEGORIES.includes(body.category as BlogCategory)) {
    category = body.category as BlogCategory;
  }

  // Author validation
  const authorName = sanitizeText(body.authorName || "Sudoku King Editorial", 60);
  const authorRole = sanitizeText(body.authorRole || "Editor", 60);

  // Featured image validation
  let featuredImage = "/rightSides/1.png";
  if (body.featuredImage && isSafeImageUrl(body.featuredImage)) {
    featuredImage = body.featuredImage.trim();
  }

  // Tags validation
  let tags: string[] = [];
  if (Array.isArray(body.tags)) {
    tags = body.tags
      .map((t: any) => sanitizeText(t, 30))
      .filter((t: string) => t.length > 0)
      .slice(0, 10);
  } else if (typeof body.tags === "string") {
    tags = body.tags
      .split(",")
      .map((t: string) => sanitizeText(t, 30))
      .filter((t: string) => t.length > 0)
      .slice(0, 10);
  }
  if (tags.length === 0) {
    tags = ["Sudoku"];
  }

  return {
    valid: true,
    data: {
      slug,
      title,
      excerpt,
      content: paragraphs,
      category: category || "Strategy",
      authorName: authorName || "Sudoku King Editorial",
      authorRole: authorRole || "Editor",
      featuredImage,
      tags,
    },
  };
}
