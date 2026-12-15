import type { MetadataRoute } from 'next';

export const dynamic = 'force-static';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'DriesTech — Custom Software & Apps',
    short_name: 'DriesTech',
    start_url: '/',
    display: 'standalone',
    background_color: '#0e4b35',
    theme_color: '#0e4b35',
    icons: [
      { src: '/favicon.svg', sizes: 'any', type: 'image/svg+xml' },
      { src: '/apple-touch-icon.png', sizes: '180x180', type: 'image/png' },
      { src: '/brand/mark-green.png', sizes: '240x240', type: 'image/png' },
    ],
  };
}
