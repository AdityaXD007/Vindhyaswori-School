import type { NextConfig } from "next";

const mediaHost = process.env.NEXT_PUBLIC_MEDIA_HOST;

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: "http",
        hostname: "localhost",
        port: "8000",
        pathname: "/media/**",
      },
      {
        protocol: "http",
        hostname: "127.0.0.1",
        port: "8000",
        pathname: "/media/**",
      },
      ...(mediaHost
        ? [
            {
              protocol: "https" as const,
              hostname: mediaHost,
              pathname: "/media/**",
            },
          ]
        : []),
    ],
  },
};

export default nextConfig;
