import type { NextConfig } from "next";

const rawBasePath = (process.env.SITE_BASE_PATH ?? "").trim().replace(/\/+$/, "");
const basePath = rawBasePath && !rawBasePath.startsWith("/") ? `/${rawBasePath}` : rawBasePath;
const isStandaloneBuild = process.env.NEXT_STANDALONE === "1";

const nextConfig: NextConfig = {
  // Docker builds set NEXT_STANDALONE=1 to emit .next/standalone; local and CI
  // `next start` / Playwright keep the default server output.
  ...(isStandaloneBuild ? { output: "standalone" as const } : {}),
  // GitHub Pages project sites are served from /<repository-name>.
  // Leave this empty for deployments mounted at a domain root.
  basePath,
  env: {
    NEXT_PUBLIC_BASE_PATH: basePath,
  },
  trailingSlash: true,
  poweredByHeader: false,
  images: { unoptimized: true },
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
          { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
        ],
      },
    ];
  },
};

export default nextConfig;
