// Next.js settings. The app is mostly client-side (time slider, 3D, saved profile),
// so the classic rendering model is kept on purpose: no cacheComponents.
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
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
