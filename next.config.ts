import type { NextConfig } from "next";

const light = process.env.DEV_LIGHT === "1"; // set by "npm run dev", never in a build

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  poweredByHeader: false,
  compress: true,
  images: { formats: ["image/avif", "image/webp"] },
  // Development only: keep less in memory and read it back from the disk. The finished site isn't affected.
  experimental: {
    turbopackMemoryEviction: "full",
    // Light mode: build a page only when it is opened, make no source maps, and leave out live updates on the
    // server and the extra page checks. Refresh the page to see a change.
    ...(light && {
      preloadEntriesOnStart: false, turbopackSourceMaps: false, turbopackInputSourceMaps: false,
      turbopackServerFastRefresh: false, serverComponentsHmrCache: false, mcpServer: false, instantInsights: { validationLevel: "manual-warning" as const },
    }),
  },
  ...(light && { devIndicators: false as const }),
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
