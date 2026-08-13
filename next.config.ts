import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Avoid standalone so Prisma CLI is available at runtime for migrations
  devIndicators: false,
};

export default nextConfig;
