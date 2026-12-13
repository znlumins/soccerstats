import type { NextConfig } from "next";

// Origin tambahan dipisah koma, misalnya ALLOWED_ORIGINS="192.168.1.9:3000,klub.contoh.id"
const originTambahan = (process.env.ALLOWED_ORIGINS ?? "")
  .split(",")
  .map((o) => o.trim())
  .filter(Boolean);

const allowedOrigins = ["*.freebuff.site", "localhost:3000", "127.0.0.1:3000", ...originTambahan];

const nextConfig: NextConfig = {
  serverExternalPackages: ["better-sqlite3"],
  allowedDevOrigins: ["*.freebuff.site", "localhost", "127.0.0.1"],
  experimental: {
    serverActions: {
      allowedOrigins,
      bodySizeLimit: "8mb",
    },
  },
};

export default nextConfig;
