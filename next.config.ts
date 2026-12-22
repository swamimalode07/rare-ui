import type { NextConfig } from "next";

const PUBLIC_CACHE = [
  {
    key: "Cache-Control",
    value: "public, max-age=345600, stale-while-revalidate=604800",
  },
];

const IMMUTABLE_CACHE = [
  { key: "Cache-Control", value: "public, max-age=31536000, immutable" },
];

const PRIVATE_PAGE = [
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
];

const nextConfig: NextConfig = {
  env: {
    // always a fixed value, so a hidden build drops the pro list from browser code
    PRO_ENABLED: String(
      Boolean(
        process.env.NEXT_PUBLIC_PRO_MONTHLY_CHECKOUT &&
          process.env.NEXT_PUBLIC_PRO_LIFETIME_CHECKOUT,
      ),
    ),
  },
  async rewrites() {
    if (process.env.NODE_ENV !== "development") return [];
    return [
      {
        source: "/pro-api/:path*",
        destination: "http://localhost:8787/:path*",
      },
      {
        source: "/auth/:path*",
        destination: "http://localhost:8787/auth/:path*",
      },
    ];
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [{ key: "X-Content-Type-Options", value: "nosniff" }],
      },
      { source: "/sign-in/:path*", headers: PRIVATE_PAGE },
      { source: "/account/:path*", headers: PRIVATE_PAGE },
      {
        source: "/:dir(logos|assets|fonts)/:path*",
        headers: PUBLIC_CACHE,
      },
      // rename a video when replacing it, browsers will never refetch the same url
      { source: "/componentdemos/:path*", headers: IMMUTABLE_CACHE },
      { source: "/ogimage.webp", headers: PUBLIC_CACHE },
    ];
  },
};

export default nextConfig;
