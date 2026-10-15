import type { NextConfig } from "next";

import path from "path";

const nextConfig: NextConfig = {
  allowedDevOrigins: ["192.168.31.135"],
  // Build-time env fallbacks — guarantees Supabase keys are baked into the
  // production bundle even when Vercel dashboard env vars are not set.
  // These values are public anon keys (safe to commit).
  env: {
    NEXT_PUBLIC_SUPABASE_URL:
      process.env.NEXT_PUBLIC_SUPABASE_URL ||
      "https://jerfutffhhvgzrwrxdmf.supabase.co",
    NEXT_PUBLIC_SUPABASE_ANON_KEY:
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
      "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImplcmZ1dGZmaGh2Z3pyd3J4ZG1mIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODkxNDYzOTEsImV4cCI6MjEwNDcyMjM5MX0.xApJ3NiCtGZVQPizQTJtfWbf0DjsxQ6beFUCNqtkv0s",
  },
  images: {
    formats: ["image/avif", "image/webp"],
    remotePatterns: [
      {
        protocol: "https",
        hostname: "cdn.sanity.io",
      },
      {
        protocol: "https",
        hostname: "images.unsplash.com",
      },
    ],
  },
  compress: true,
  async headers() {
    return [
      {
        source: "/:all*(svg|jpg|png|webp|avif|ico|woff|woff2|mp3|wav|ogg)",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=31536000, immutable",
          },
        ],
      },
      {
        source: "/(.*)",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=(), payment=()",
          },
          {
            key: "Strict-Transport-Security",
            value: "max-age=31536000; includeSubDomains",
          },
        ],
      },
    ];
  },
  experimental: {
    optimizePackageImports: [
      "lucide-react",
      "gsap",
      "@gsap/react",
      "canvas-confetti",
      "lenis",
      "@supabase/supabase-js",
      "zustand",
      "ogl",
    ],
  },
  turbopack: {
    root: path.resolve(__dirname),
  },
  poweredByHeader: false,
};

export default nextConfig;
