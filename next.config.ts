import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  images:{
    remotePatterns:[
      {
        protocol: "https",
        hostname: "images.moneycontrol.com",
      },
       {
        protocol: "https",
        hostname: "www.azosensors.com",
        pathname: "/**",
      },
    ]
  }
};

export default nextConfig;
