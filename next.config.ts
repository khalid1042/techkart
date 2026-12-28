import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    // Product pictures may only come from Unsplash (an allowlist).
    remotePatterns: [{ protocol: "https", hostname: "images.unsplash.com" }],
  },
};

export default nextConfig;
