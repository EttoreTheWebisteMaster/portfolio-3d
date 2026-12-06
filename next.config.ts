import type { NextConfig } from "next";

// CSP is enforced in production only: the dev server needs eval for hot reload.
const dev = process.env.NODE_ENV === "development";

const security = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=(), interest-cohort=()",
  },
  {
    key: "Strict-Transport-Security",
    value: "max-age=63072000; includeSubDomains",
  },
  {
    key: "Content-Security-Policy",
    value:
      "default-src 'self'; script-src 'self' 'unsafe-inline' 'wasm-unsafe-eval'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; media-src 'self' blob:; font-src 'self' data:; connect-src 'self' blob: data:; worker-src 'self' blob:; frame-ancestors 'none'; base-uri 'self'; form-action 'self'",
  },
].filter(header => !(dev && header.key === "Content-Security-Policy"));

const nextConfig: NextConfig = {
  poweredByHeader: false,
  // Dev only: lets a phone on the home network load the dev server by its IP, or the page never hydrates and the loader sits on 0.
  allowedDevOrigins: ["192.168.*.*"],
  experimental: {
    agentFeedback: true,
  },
  cacheComponents: true,
  partialPrefetching: true,
  // Heavy static files (the robot, the films, the pictures): downloaded once, then served from the browser for a month and refreshed quietly. Never the /projects pages themselves, only their media.
  async headers() {
    const cached = [
      {
        key: "Cache-Control",
        value: "public, max-age=2592000, stale-while-revalidate=86400",
      },
    ];
    return [
      { source: "/:path*", headers: security },
      ...[
        "/models/:path*",
        "/video/:path*",
        "/projects/:file(.+\\.(?:jpg|png|webp|avif|mp4|webm))",
      ].map(source => ({ source, headers: cached })),
    ];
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
