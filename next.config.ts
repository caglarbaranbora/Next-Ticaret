import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  eslint: {
    // Build sırasında ESLint hatalarını warning'e çevir
    ignoreDuringBuilds: false,
  },
  typescript: {
    // Build sırasında TypeScript hatalarını görmezden gel
    ignoreBuildErrors: false,
  },
};

export default nextConfig;
