import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // The register file is read on the server at runtime; make sure Vercel ships it.
  outputFileTracingIncludes: {
    "/api/**": ["./data/greenbook.json"],
    "/": ["./data/greenbook.json"],
  },
  poweredByHeader: false,
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Permissions-Policy", value: "camera=(self), microphone=(), geolocation=()" },
        ],
      },
    ];
  },
};

export default nextConfig;
