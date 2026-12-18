import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  serverExternalPackages: ["pdf-parse","mammoth"],
  agentRules: false,
};

export default nextConfig;
