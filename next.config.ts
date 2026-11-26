import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  images: {
    // Product photos live in Vercel Blob; names are random and never reused, so cache resized copies for long.
    remotePatterns: [new URL("https://*.public.blob.vercel-storage.com/**")],
    qualities: [75],
    formats: ["image/avif", "image/webp"],
    minimumCacheTTL: 2678400,
  },
  experimental: { serverActions: { bodySizeLimit: "25mb" } }, // several product photos per save (5 MB each)
  turbopack: {
    rules: {
      "*.css": { loaders: ["@tailwindcss/turbopack"], as: "*.css" },
    },
  },
};

export default nextConfig;
