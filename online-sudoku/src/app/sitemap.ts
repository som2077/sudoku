import type { MetadataRoute } from "next";
import { sudokuTechniques } from "@/data/sudokuRulesData";
import { absoluteUrl } from "@/lib/site";
import { client, sanityConfigured } from "@/sanity/lib/client";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticRoutes: MetadataRoute.Sitemap = [
    { url: absoluteUrl("/"), changeFrequency: "daily", priority: 1 },
    { url: absoluteUrl("/rules"), changeFrequency: "weekly", priority: 0.9 },
    { url: absoluteUrl("/blogs"), changeFrequency: "daily", priority: 0.8 },
    { url: absoluteUrl("/contact"), changeFrequency: "monthly", priority: 0.5 },
  ];

  const techniqueRoutes = sudokuTechniques.map((technique) => ({
    url: absoluteUrl(`/rules/${technique.slug}`),
    changeFrequency: "monthly" as const,
    priority: 0.7,
    images: technique.images.map((image) => absoluteUrl(image.url)),
  }));

  let blogRoutes: MetadataRoute.Sitemap = [];
  if (sanityConfigured) {
    try {
      const posts = await client.fetch<{ slug: string; publishedAt?: string }[]>(
        `*[_type == "post" && defined(slug.current) && publishedAt <= now()]{ "slug": slug.current, publishedAt }`
      );
      blogRoutes = posts.map((p) => ({
        url: absoluteUrl(`/blogs/${p.slug}`),
        lastModified: p.publishedAt ? new Date(p.publishedAt) : new Date(),
        changeFrequency: "weekly" as const,
        priority: 0.7,
      }));
    } catch {
      blogRoutes = [];
    }
  }

  return [...staticRoutes, ...techniqueRoutes, ...blogRoutes];
}
