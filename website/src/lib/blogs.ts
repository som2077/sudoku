import fs from "fs";
import path from "path";
import { blogPosts as defaultPosts, type BlogPost } from "@/data/blogData";

const customBlogsPath = path.join(process.cwd(), "src/data/customBlogs.json");

function getSupabaseConfig() {
  const url = (process.env.NEXT_PUBLIC_SUPABASE_URL || "").trim().replace(/^["']|["']$/g, "");
  const key = (process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "").trim().replace(/^["']|["']$/g, "");
  return { url, key, isConfigured: Boolean(url && key) };
}

/** Reads custom blogs from local JSON storage */
export function getLocalCustomBlogs(): BlogPost[] {
  try {
    if (fs.existsSync(customBlogsPath)) {
      const data = fs.readFileSync(customBlogsPath, "utf8");
      const parsed = JSON.parse(data);
      if (Array.isArray(parsed)) {
        return parsed;
      }
    }
  } catch (err) {
    console.error("Error reading local custom blogs:", err);
  }
  return [];
}

/** Writes custom blogs to local JSON storage */
export function saveLocalCustomBlogs(blogs: BlogPost[]) {
  try {
    fs.writeFileSync(customBlogsPath, JSON.stringify(blogs, null, 2), "utf8");
  } catch (err) {
    console.error("Error writing to local custom blogs:", err);
  }
}

/** Fetch all blogs from Supabase table if it exists */
export async function getSupabaseBlogs(): Promise<BlogPost[]> {
  const { url, key, isConfigured } = getSupabaseConfig();
  if (!isConfigured) return [];

  try {
    const res = await fetch(`${url}/rest/v1/blogs?select=*&order=created_at.desc`, {
      headers: {
        apikey: key,
        Authorization: `Bearer ${key}`,
      },
      next: { revalidate: 0 },
    });

    if (!res.ok) return [];

    const data = await res.json();
    if (!Array.isArray(data)) return [];

    return data.map((item: any) => ({
      slug: item.slug,
      title: item.title,
      excerpt: item.excerpt || "",
      content: Array.isArray(item.content) ? item.content : [item.content || ""],
      category: item.category || "Strategy",
      readTime: item.read_time || "5 min read",
      publishedAt: item.published_at || new Date().toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" }),
      author: item.author || {
        name: "Sudoku King Editorial",
        role: "Editor",
        avatar: "/images/avatars/user-1.jpg",
      },
      featuredImage: item.featured_image || "/rightSides/1.png",
      tags: item.tags || ["Sudoku"],
    }));
  } catch (err: any) {
    if (err?.digest === "DYNAMIC_SERVER_USAGE" || err?.message?.includes("DYNAMIC_SERVER_USAGE")) {
      throw err;
    }
    console.error("Error fetching Supabase blogs:", err);
    return [];
  }
}

/** Save a blog to Supabase table */
export async function saveSupabaseBlog(post: BlogPost): Promise<boolean> {
  const { url, key, isConfigured } = getSupabaseConfig();
  if (!isConfigured) return false;

  try {
    const res = await fetch(`${url}/rest/v1/blogs`, {
      method: "POST",
      headers: {
        apikey: key,
        Authorization: `Bearer ${key}`,
        "Content-Type": "application/json",
        Prefer: "resolution=merge-duplicates",
      },
      body: JSON.stringify({
        id: post.slug,
        slug: post.slug,
        title: post.title,
        excerpt: post.excerpt,
        content: post.content,
        category: post.category,
        read_time: post.readTime,
        published_at: post.publishedAt,
        author: post.author,
        featured_image: post.featuredImage,
        tags: post.tags,
      }),
    });
    return res.ok;
  } catch {
    return false;
  }
}

/** Delete a blog from Supabase table */
export async function deleteSupabaseBlog(slug: string): Promise<boolean> {
  const { url, key, isConfigured } = getSupabaseConfig();
  if (!isConfigured) return false;

  try {
    const res = await fetch(`${url}/rest/v1/blogs?slug=eq.${encodeURIComponent(slug)}`, {
      method: "DELETE",
      headers: {
        apikey: key,
        Authorization: `Bearer ${key}`,
      },
    });
    return res.ok;
  } catch {
    return false;
  }
}

/** Returns all blogs (merged: built-in + local custom + supabase custom) */
export async function getAllBlogs(): Promise<BlogPost[]> {
  const localCustom = getLocalCustomBlogs();
  const supabaseCustom = await getSupabaseBlogs();

  // Merge unique by slug (custom posts override or come first)
  const map = new Map<string, BlogPost>();

  // Add default posts first
  for (const post of defaultPosts) {
    map.set(post.slug, post);
  }

  // Add local custom posts
  for (const post of localCustom) {
    map.set(post.slug, post);
  }

  // Add supabase posts
  for (const post of supabaseCustom) {
    map.set(post.slug, post);
  }

  // Return custom posts first, then defaults
  return Array.from(map.values());
}

/** Find a single blog post by slug */
export async function getBlogBySlug(slug: string): Promise<BlogPost | undefined> {
  const all = await getAllBlogs();
  return all.find((p) => p.slug === slug);
}
