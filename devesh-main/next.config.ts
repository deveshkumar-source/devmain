import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  experimental: {},
  transpilePackages: ['three', 'lenis'],
  images: {
    domains: [],
  },
};

export default nextConfig;
