import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  experimental: {
    serverActions: {
      bodySizeLimit: '50mb',
      allowedOrigins: ['dpapp.local:3000', '*.dpapp.local:3000', 'localhost:3000'],
    },
  },
  transpilePackages: ['@dpapp/types', '@dpapp/config', '@dpapp/db'],
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 's3.eu-central-003.backblazeb2.com',
      },
    ],
  },
};

export default nextConfig;
