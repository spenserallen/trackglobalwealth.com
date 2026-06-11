import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async redirects() {
    // The wealth map moved to the homepage; keep old links working.
    return [
      {
        source: "/global-wealth",
        destination: "/",
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
