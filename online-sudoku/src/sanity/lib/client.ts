import { createClient } from "next-sanity";

export const projectId = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID || "w249papq";
export const dataset = process.env.NEXT_PUBLIC_SANITY_DATASET || "production";
export const apiVersion = "2026-09-28";

export const sanityConfigured = Boolean(projectId && dataset && projectId !== "missing-project-id");

export const client = createClient({
  projectId,
  dataset,
  apiVersion,
  useCdn: true,
});
