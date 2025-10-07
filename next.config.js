/** @type {import('next').NextConfig} */
const nextConfig = {
  eslint: {
    ignoreDuringBuilds: true,
  },
  typescript: {
    ignoreBuildErrors: true,
  },

  // Netlify deployment configuration - keep default for API routes
  trailingSlash: false,

  // Environment handling
  env: {
    SKIP_ENV_VALIDATION: 'true'
  },

  // External packages for server components
  experimental: {
    serverComponentsExternalPackages: ['@anthropic-ai/sdk', '@prisma/client'],
  },

  // Image optimization for static export
  images: {
    unoptimized: true,
  },

  // Ensure API routes work in serverless environment
  async rewrites() {
    return [
      {
        source: '/api/:path*',
        destination: '/.netlify/functions/___netlify-handler/:path*',
      },
    ]
  },
};

module.exports = nextConfig;
