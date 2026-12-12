import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  serverExternalPackages: ["better-sqlite3"],
  allowedDevOrigins: ["*.freebuff.site", "localhost", "127.0.0.1"],
  experimental: {
    serverActions: {
      allowedOrigins: ["*.freebuff.site", "localhost:3000", "127.0.0.1:3000"],
      bodySizeLimit: "8mb",
    },
  },
};

export default nextConfig;
