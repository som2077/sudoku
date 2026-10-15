import type { MetadataRoute } from "next";
import { sudokuTechniques } from "@/data/sudokuRulesData";
import { blogPosts } from "@/data/blogData";
import { absoluteUrl } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const staticRoutes: MetadataRoute.Sitemap = [
    { url: absoluteUrl("/"), changeFrequency: "weekly", priority: 1 },
    { url: absoluteUrl("/blog"), changeFrequency: "weekly", priority: 0.9 },
    { url: absoluteUrl("/rules"), changeFrequency: "weekly", priority: 0.8 },
    { url: absoluteUrl("/contact"), changeFrequency: "monthly", priority: 0.6 },
    { url: absoluteUrl("/privacy"), changeFrequency: "monthly", priority: 0.4 },
    { url: absoluteUrl("/terms"), changeFrequency: "monthly", priority: 0.4 },
  ];

  const blogPostRoutes = blogPosts.map((post) => ({
    url: absoluteUrl(`/blog/${post.slug}`),
    changeFrequency: "monthly" as const,
    priority: 0.8,
  }));

  const techniqueRoutes = sudokuTechniques.map((technique) => ({
    url: absoluteUrl(`/rules/${technique.slug}`),
    changeFrequency: "monthly" as const,
    priority: 0.7,
    images: technique.images.map((image) => absoluteUrl(image.url)),
  }));

  return [...staticRoutes, ...blogPostRoutes, ...techniqueRoutes];
}
