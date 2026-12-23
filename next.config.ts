import type { NextConfig } from "next";

const rawBasePath = (process.env.SITE_BASE_PATH ?? "").trim().replace(/\/+$/, "");
const basePath = rawBasePath && !rawBasePath.startsWith("/") ? `/${rawBasePath}` : rawBasePath;

const nextConfig: NextConfig = {
  output: "export",
  // GitHub Pages project sites are served from /<repository-name>.
  // Leave this empty for deployments mounted at a domain root.
  basePath,
  env: {
    NEXT_PUBLIC_BASE_PATH: basePath,
  },
  trailingSlash: true,
  poweredByHeader: false,
  images: { unoptimized: true },
};

export default nextConfig;
