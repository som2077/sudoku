import { defineField, defineType } from "sanity";

export const postType = defineType({
  name: "post",
  title: "Blog post",
  type: "document",
  fields: [
    defineField({ name: "title", title: "Title", type: "string", validation: (rule) => rule.required().max(90) }),
    defineField({ name: "slug", title: "URL slug", type: "slug", options: { source: "title", maxLength: 96 }, validation: (rule) => rule.required() }),
    defineField({ name: "excerpt", title: "Short description", type: "text", rows: 3, validation: (rule) => rule.required().max(220) }),
    defineField({ name: "category", title: "Category", type: "string", options: { list: ["Daily Challenge", "Technique", "1 vs 1", "Beginner guide"] }, validation: (rule) => rule.required() }),
    defineField({ name: "coverImage", title: "Cover image", type: "image", options: { hotspot: true }, fields: [defineField({ name: "alt", title: "Image description", type: "string", validation: (rule) => rule.required() })], validation: (rule) => rule.required() }),
    defineField({ name: "publishedAt", title: "Publish date", type: "datetime", initialValue: () => new Date().toISOString(), validation: (rule) => rule.required() }),
    defineField({ name: "readingTime", title: "Reading time (minutes)", type: "number", initialValue: 3, validation: (rule) => rule.required().integer().min(1).max(60) }),
    defineField({ name: "featured", title: "Feature on blog home", type: "boolean", initialValue: false }),
    defineField({ name: "tags", title: "Tags", type: "array", of: [{ type: "string" }], options: { layout: "tags" } }),
    defineField({ name: "body", title: "Article", type: "array", of: [{ type: "block" }, { type: "image", options: { hotspot: true }, fields: [{ name: "alt", title: "Image description", type: "string" }] }], validation: (rule) => rule.required() }),
  ],
  preview: { select: { title: "title", subtitle: "category", media: "coverImage" } },
});
