import type { NextConfig } from "next";

/**
 * Server deployment (Vercel serverless) so /app/api route handlers + Mongoose work.
 * Static export was removed because it cannot run server-side DB operations.
 */
const nextConfig: NextConfig = {
  images: {
    unoptimized: true,
  },
};

export default nextConfig;
