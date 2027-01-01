import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  serverExternalPackages: ["@electric-sql/pglite"],
  // Only used for local development, no need to ship it.
  outputFileTracingExcludes: { "/*": ["node_modules/**/@electric-sql/**"] },
  experimental: {
    // One resized photo per request, under Vercel's 4.5 MB limit.
    serverActions: { bodySizeLimit: "4mb" },
  },
  async redirects() {
    return [{ source: "/todo", destination: "/taches", permanent: false }];
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Robots-Tag", value: "noindex, nofollow" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Referrer-Policy", value: "same-origin" },
        ],
      },
    ];
  },
};

export default nextConfig;
