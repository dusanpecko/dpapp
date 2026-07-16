import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  experimental: {
    serverActions: {
      bodySizeLimit: '50mb',
      allowedOrigins: ['parochia.local:3000', '*.parochia.local:3000', 'localhost:3000'],
    },
  },
  transpilePackages: ['@parochia/types', '@parochia/config', '@parochia/db'],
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
