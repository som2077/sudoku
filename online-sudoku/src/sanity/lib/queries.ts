import { defineQuery } from "next-sanity";

export const postCardQuery = defineQuery(`*[_type == "post" && defined(slug.current) && publishedAt <= now()] | order(featured desc, publishedAt desc) {
  _id, title, "slug": slug.current, excerpt, category, publishedAt, readingTime, featured,
  "coverImageUrl": coverImage.asset->url,
  "coverImageAlt": coalesce(coverImage.alt, title)
}`);

export const postBySlugQuery = defineQuery(`*[_type == "post" && slug.current == $slug && publishedAt <= now()][0] {
  _id, title, "slug": slug.current, excerpt, category, publishedAt, readingTime, tags, body,
  "coverImageUrl": coverImage.asset->url,
  "coverImageAlt": coalesce(coverImage.alt, title)
}`);

export const relatedPostsQuery = defineQuery(`*[_type == "post" && defined(slug.current) && slug.current != $slug && publishedAt <= now()] | order(publishedAt desc)[0...8] {
  _id, title, "slug": slug.current
}`);
