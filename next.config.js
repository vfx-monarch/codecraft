/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: {
    bundlePagesRouterDependencies: false,
  },
  webpack: (config, { dev }) => {
    if (dev) {
      config.output.chunkLoadingGlobal = 'webpackChunk_N_E';
    }
    return config;
  },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "**",
      },
    ],
  },
};

module.exports = nextConfig;
