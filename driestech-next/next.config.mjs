/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'export',          // pure static HTML: hosts anywhere, CDN-cached, handles any traffic
  trailingSlash: false,
  images: { unoptimized: true }, // images are pre-optimised to WebP by scripts/images.mjs
  reactStrictMode: true,
  transpilePackages: ['lenis', 'gsap'], // compile modern syntax (?. ??) for Chrome 79 / Samsung 12
  poweredByHeader: false,
  experimental: { cpus: 1, workerThreads: false }, // one build worker: builds fine on low-RAM machines
};
export default nextConfig;
