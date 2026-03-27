import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Optimize lucide-react imports for better tree-shaking (Rule 2.1)
  experimental: {
    optimizePackageImports: ['lucide-react'],
  },

  // Security headers configuration
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          {
            key: 'Content-Security-Policy',
            // CSP to prevent XSS attacks
            // Note: 'unsafe-inline' and 'unsafe-eval' are needed for development
            // In production, consider tightening these restrictions
            value: [
              "default-src 'self'",
              "script-src 'self' 'unsafe-inline' 'unsafe-eval'",
              "style-src 'self' 'unsafe-inline'",
              "img-src 'self' data: https:",
              "font-src 'self' data:",
              "connect-src 'self'",
              "frame-ancestors 'none'",
              "base-uri 'self'",
              "form-action 'self'",
            ].join('; ')
          },
          {
            key: 'X-Content-Type-Options',
            value: 'nosniff'
          },
          {
            key: 'X-Frame-Options',
            value: 'DENY'
          },
          {
            key: 'X-XSS-Protection',
            value: '1; mode=block'
          },
          {
            key: 'Referrer-Policy',
            value: 'strict-origin-when-cross-origin'
          },
          {
            key: 'Permissions-Policy',
            value: 'camera=(), microphone=(), geolocation=()'
          },
          {
            key: 'Strict-Transport-Security',
            // Only include HSTS in production with HTTPS
            // For local development, this header can cause issues
            value: process.env.NODE_ENV === 'production'
              ? 'max-age=31536000; includeSubDomains'
              : 'max-age=0'
          },
        ],
      },
    ];
  },
};

export default nextConfig;
