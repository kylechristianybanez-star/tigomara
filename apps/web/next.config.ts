import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  reactStrictMode: true,
  output: 'export',
  trailingSlash: true,
  transpilePackages: ['@tigomara/shared'],
  images: {
    unoptimized: true,
  },
};

export default nextConfig;
