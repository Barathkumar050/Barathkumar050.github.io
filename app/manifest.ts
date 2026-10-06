import type { MetadataRoute } from 'next'

export const dynamic = 'force-static'

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'Bike Company Tycoon',
    short_name: 'Bike Tycoon',
    description:
      'Build a motorcycle empire from a one-room workshop. Engineer engines, design bikes, run factories, race, and conquer the global market from 1960 to the electric era.',
    start_url: '/',
    display: 'standalone',
    orientation: 'portrait',
    background_color: '#0f1419',
    theme_color: '#0f1419',
    categories: ['games', 'simulation'],
    icons: [
      { src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
      { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
      { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    ],
  }
}
