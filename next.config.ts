import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  // Case studies moved from /projects to /case-studies; keep old links working.
  async redirects() {
    return [
      { source: '/projects', destination: '/case-studies', permanent: true },
      { source: '/projects/:slug', destination: '/case-studies/:slug', permanent: true },
      // The Idea Lab page is now Contact.
      { source: '/idea-lab', destination: '/contact', permanent: true },
    ];
  },
};

export default nextConfig;
