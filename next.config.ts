import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  serverExternalPackages: ["@electric-sql/pglite", "pg"],
  devIndicators: false,
  experimental: {
    middlewareClientMaxBodySize: "30mb",
    authInterrupts: true,
  },
};

export default nextConfig;
