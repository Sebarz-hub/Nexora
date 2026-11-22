import withPWAInit from "@ducanh2912/next-pwa";

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  experimental: {
    typedRoutes: false,
  },
};

export default withPWAInit({
  dest: "public",
  cacheOnFrontEndNav: true,
  aggressiveFrontEndNavCaching: true,
  reloadOnOnline: true,
  disable: false,
  workboxOptions: {
    // Mantener solo assets estáticos en runtime cache.
    runtimeCaching: [
      {
        urlPattern: ({ request }) =>
          request.destination === "style" ||
          request.destination === "script" ||
          request.destination === "image" ||
          request.destination === "font",
        handler: "StaleWhileRevalidate",
        options: {
          cacheName: "nexora-static",
          expiration: { maxEntries: 200, maxAgeSeconds: 60 * 60 * 24 * 30 },
        },
      },
      {
        urlPattern: ({ url }) => url.pathname.startsWith("/api/health"),
        handler: "NetworkFirst",
        options: { cacheName: "nexora-api", networkTimeoutSeconds: 3 },
      },
    ],
  },
})(nextConfig);