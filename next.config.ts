import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    // Every image here is either an Unsplash URL (already sized and
    // format-negotiated through its own `w=` / `auto=format` params) or a Laravel
    // upload served from http://localhost:8000/storage/... . Proxy them through
    // the built-in optimizer and the server had to fetch each source itself with
    // a hard upstream timeout, which produced `504 Gateway Timeout` as soon as a
    // page requested many images at once on a slow link. So sources are loaded
    // directly instead; flip this off once uploads are pre-resized on ingest and
    // the CDN assets are mirrored locally.
    unoptimized: true,
    // Inert while `unoptimized` is on, but required again the moment it is turned
    // off: Next refuses to optimize local/private IPs without the first flag,
    // which shows up as `400 "url" parameter is not allowed`.
    dangerouslyAllowLocalIP: true,
    remotePatterns: [
      { protocol: "https", hostname: "images.unsplash.com" },
      { protocol: "https", hostname: "lingeriequeen.atechleb.com" },
      { protocol: "http", hostname: "localhost", port: "8000" },
      { protocol: "http", hostname: "127.0.0.1", port: "8000" },
    ],
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
