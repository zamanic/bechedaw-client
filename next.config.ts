import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Default stays `.next`; BECH_DIST_DIR lets CI run an isolated build alongside dev.
  distDir: process.env.BECH_DIST_DIR || ".next",
  cacheComponents: true,
  partialPrefetching: true,
  reactCompiler: true,
  // Listing photos are hosted on ImgBB, so those hosts must be allow-listed
  // before any surface can switch to `next/image`.
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "i.ibb.co" },
      { protocol: "https", hostname: "i.ibb.co.com" },
      { protocol: "https", hostname: "ibb.co" },
      { protocol: "https", hostname: "ibb.co.com" },
      { protocol: "https", hostname: "images.unsplash.com" },
    ],
  },
  // The sandbox has a low per-process worker ceiling. Keep prerender workers
  // small so `next build --webpack` can finish without worker OOM crashes.
  experimental: {
    cpus: 2,
  },
};

export default nextConfig;
