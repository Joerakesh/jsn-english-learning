import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  experimental: { serverActions: { bodySizeLimit: "50mb" } },
  async redirects() {
    return [
      { source: "/user/dashboard", destination: "/portal", permanent: false },
      { source: "/online-tests", destination: "/portal/courses", permanent: false },
      { source: "/tests", destination: "/portal/courses", permanent: false },
      { source: "/materials/:path*", destination: "/portal/materials/:path*", permanent: false },
      { source: "/take-test/:id", destination: "/portal/take-test/:id", permanent: false },
      { source: "/test-result/:resultId", destination: "/portal/test-result/:resultId", permanent: false },
      { source: "/test-review/:resultId", destination: "/portal/test-review/:resultId", permanent: false },
    ];
  },
};
export default nextConfig;
