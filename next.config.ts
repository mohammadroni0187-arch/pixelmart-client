
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async rewrites() {
    if (process.env.NODE_ENV !== "production") {
      return [];
    }

    const apiOrigin = process.env.NEXT_PUBLIC_API_URL?.replace(/\/+$/, "");

    if (!apiOrigin) {
      throw new Error(
        "NEXT_PUBLIC_API_URL must point to the backend origin in production."
      );
    }

    const ownHosts = [
      process.env.VERCEL_URL,
      process.env.VERCEL_PROJECT_PRODUCTION_URL,
      process.env.VERCEL_BRANCH_URL,
    ]
      .filter((host): host is string => Boolean(host))
      .map((host) =>
        host
          .replace(/^https?:\/\//, "")
          .replace(/\/+$/, "")
          .toLowerCase()
      );

    const apiHost = new URL(apiOrigin).host.toLowerCase();

    if (ownHosts.includes(apiHost)) {
      throw new Error(
        "NEXT_PUBLIC_API_URL points at this frontend deployment. It must be the BACKEND (Express) origin."
      );
    }

    return {
      beforeFiles: [
        {
          source: "/api/:path*",
          destination: `${apiOrigin}/api/:path*`,
        },
      ],
    };
  },

  experimental: {
    agentFeedback: true,
  },

  cacheComponents: true,
  partialPrefetching: true,
  reactCompiler: true,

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
