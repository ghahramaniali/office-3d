import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: false,
  reactStrictMode: true,
  images: {
    // The building previews are served straight from /public.
    unoptimized: true,
  },
};

export default nextConfig;
