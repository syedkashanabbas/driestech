import path from 'node:path';

/** @type {import('next').NextConfig} */
const nextConfig = {
  // pages are still static HTML; only /api, /login and /dashboard run on the server
  trailingSlash: false,
  images: { unoptimized: true }, // images are pre-optimised to WebP by scripts/images.mjs
  reactStrictMode: true,
  transpilePackages: ['lenis', 'gsap'], // compile modern syntax (?. ??) for Chrome 79 / Samsung 12
  poweredByHeader: false,
  outputFileTracingRoot: path.resolve(import.meta.dirname),
  outputFileTracingIncludes: { '/api/drix': ['./content/**/*.md'] }, // DRIX reads the site's own pages
  experimental: { cpus: 1, workerThreads: false }, // one build worker: builds fine on low-RAM machines
};
export default nextConfig;
