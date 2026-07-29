import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'spotlytmediav1.blob.core.windows.net',
      },
    ],
  },
  // allowedDevOrigins: ['192.168.178.144'],
  // turbopack: {
  //   root: __dirname,
  // },
  async headers() {
    return [
      {
        // Apply to all routes — Twilio Voice SDK needs mic access and cross-origin isolation
        source: '/(.*)',
        headers: [
          // Allow microphone access in this origin
          {
            key: 'Permissions-Policy',
            value: 'microphone=(self)',
          },
          // Required for SharedArrayBuffer used by some audio worklets
          {
            key: 'Cross-Origin-Opener-Policy',
            value: 'same-origin',
          },
          {
            key: 'Cross-Origin-Embedder-Policy',
            value: 'credentialless',
          },
        ],
      },
    ];
  },
};

export default nextConfig;
