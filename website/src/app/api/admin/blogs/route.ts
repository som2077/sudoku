import { NextResponse } from "next/server";
import {
  getAllBlogs,
  getLocalCustomBlogs,
  saveLocalCustomBlogs,
  saveSupabaseBlog,
  deleteSupabaseBlog,
} from "@/lib/blogs";
import type { BlogPost } from "@/data/blogData";
import { authenticateAdminRequest } from "@/lib/auth";
import { getClientIp, checkApiRateLimit } from "@/lib/rateLimit";
import { validateAndSanitizePost, sanitizeSlug } from "@/lib/sanitize";

export async function GET() {
  try {
    const blogs = await getAllBlogs();
    return NextResponse.json({ success: true, blogs });
  } catch (error) {
    return NextResponse.json(
      { success: false, message: "Failed to fetch blogs" },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  const ip = getClientIp(request);

  // Rate limit mutation requests
  const rateLimit = checkApiRateLimit(ip);
  if (!rateLimit.allowed) {
    return NextResponse.json(
      { success: false, message: "Rate limit exceeded. Please wait a moment." },
      { status: 429 }
    );
  }

  // Authentication check (HttpOnly cookie or Bearer token)
  if (!authenticateAdminRequest(request)) {
    return NextResponse.json(
      { success: false, message: "Unauthorized. Please log in as admin." },
      { status: 401 }
    );
  }

  try {
    const rawBody = await request.json().catch(() => null);
    if (!rawBody) {
      return NextResponse.json(
        { success: false, message: "Invalid JSON body provided." },
        { status: 400 }
      );
    }

    // Comprehensive validation and sanitization
    const validation = validateAndSanitizePost(rawBody);
    if (!validation.valid || !validation.data) {
      return NextResponse.json(
        { success: false, message: validation.error || "Validation failed." },
        { status: 400 }
      );
    }

    const {
      slug,
      title,
      excerpt,
      content,
      category,
      authorName,
      authorRole,
      featuredImage,
      tags,
    } = validation.data;

    // Calculate reading time roughly from word count
    const wordCount = content.join(" ").split(/\s+/).filter(Boolean).length;
    const minutes = Math.max(1, Math.ceil(wordCount / 180));
    const readTime = `${minutes} min read`;

    const publishedAt = new Date().toLocaleDateString("en-US", {
      month: "long",
      day: "numeric",
      year: "numeric",
    });

    const newPost: BlogPost = {
      slug,
      title,
      excerpt,
      content,
      category,
      readTime,
      publishedAt,
      author: {
        name: authorName,
        role: authorRole,
        avatar: "/images/avatars/user-1.jpg",
      },
      featuredImage,
      tags,
    };

    // Save to local custom blogs
    const local = getLocalCustomBlogs();
    const existingIndex = local.findIndex((p) => p.slug === slug);
    if (existingIndex >= 0) {
      local[existingIndex] = newPost;
    } else {
      local.unshift(newPost);
    }
    saveLocalCustomBlogs(local);

    // Sync to Supabase table if configured
    await saveSupabaseBlog(newPost);

    return NextResponse.json({
      success: true,
      message: "Blog post published successfully!",
      post: newPost,
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, message: error.message || "Failed to save blog post" },
      { status: 500 }
    );
  }
}

export async function DELETE(request: Request) {
  const ip = getClientIp(request);

  // Rate limit
  const rateLimit = checkApiRateLimit(ip);
  if (!rateLimit.allowed) {
    return NextResponse.json(
      { success: false, message: "Rate limit exceeded. Please wait a moment." },
      { status: 429 }
    );
  }

  // Authentication check
  if (!authenticateAdminRequest(request)) {
    return NextResponse.json(
      { success: false, message: "Unauthorized. Please log in as admin." },
      { status: 401 }
    );
  }

  try {
    const { searchParams } = new URL(request.url);
    const rawSlug = searchParams.get("slug");
    const slug = sanitizeSlug(rawSlug);

    if (!slug) {
      return NextResponse.json(
        { success: false, message: "Valid slug is required to delete an article." },
        { status: 400 }
      );
    }

    // Delete locally
    const local = getLocalCustomBlogs();
    const updated = local.filter((p) => p.slug !== slug);
    saveLocalCustomBlogs(updated);

    // Delete in Supabase
    await deleteSupabaseBlog(slug);

    return NextResponse.json({
      success: true,
      message: "Blog post deleted successfully",
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, message: error.message || "Failed to delete blog" },
      { status: 500 }
    );
  }
}
