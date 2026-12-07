import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  poweredByHeader: false,
  allowedDevOrigins: ["10.36.48.118"],
  images: {
    formats: ["image/avif", "image/webp"],
    qualities: [100, 75, 50],
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  async headers() {
    const mediaCacheHeaders = [
      {
        key: "Cache-Control",
        value: "public, max-age=86400, stale-while-revalidate=604800",
      },
    ];

    return [
      {
        source: "/giscus-theme.css",
        headers: [
          {
            key: "Access-Control-Allow-Origin",
            value: "*",
          },
          {
            key: "Cache-Control",
            value: "public, max-age=3600, stale-while-revalidate=86400",
          },
        ],
      },
      {
        source: "/videos/:path*",
        headers: mediaCacheHeaders,
      },
      {
        source: "/articles/:path*.:ext(mp4|webm|avif|webp|png|jpg|jpeg|gif|svg)",
        headers: mediaCacheHeaders,
      },
    ];
  },
};

export default nextConfig;
