import type { NextConfig } from "next";

/**
 * Next.js Configuration
 * 
 * Production-ready settings for LegalDraftAI
 */
const nextConfig: NextConfig = {
  // ==========================================================================
  // Build & Performance
  // ==========================================================================
  
  // Enable React strict mode for better error detection
  reactStrictMode: true,
  
  // Optimize production builds
  productionBrowserSourceMaps: false,
  
  // Compress responses
  compress: true,
  
  // Generate ETags for caching
  generateEtags: true,
  
  // ==========================================================================
  // Security Headers
  // ==========================================================================
  
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          {
            key: 'X-DNS-Prefetch-Control',
            value: 'on',
          },
          {
            key: 'Strict-Transport-Security',
            value: 'max-age=63072000; includeSubDomains; preload',
          },
          {
            key: 'X-Content-Type-Options',
            value: 'nosniff',
          },
          {
            key: 'X-Frame-Options',
            value: 'SAMEORIGIN',
          },
          {
            key: 'X-XSS-Protection',
            value: '1; mode=block',
          },
          {
            key: 'Referrer-Policy',
            value: 'strict-origin-when-cross-origin',
          },
          {
            key: 'Permissions-Policy',
            value: 'camera=(), microphone=(), geolocation=()',
          },
        ],
      },
    ];
  },
  
  // ==========================================================================
  // Turbopack Configuration (Next.js 16 default bundler)
  // ==========================================================================
  
  turbopack: {
    // Turbopack handles Node.js modules automatically
    // No additional configuration needed for most cases
  },
  
  // ==========================================================================
  // Experimental Features
  // ==========================================================================
  
  experimental: {
    // Optimize package imports
    optimizePackageImports: ['@/components/ui', '@/lib'],
  },
  
  // ==========================================================================
  // Logging
  // ==========================================================================
  
  logging: {
    fetches: {
      fullUrl: true,
    },
  },
};

export default nextConfig;
