import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  experimental: {
    optimizePackageImports: ["lucide-react", "framer-motion", "sonner", "clsx", "tailwind-merge"],
  },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "clownbros.vercel.app",
      },
      {
        protocol: "https",
        hostname: "clownbros.com",
      },
      {
        protocol: "https",
        hostname: "*.clownbros.com",
      },
    ],
  },
};

export default nextConfig;
