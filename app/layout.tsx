import type { Metadata, Viewport } from 'next'
import { Inter, Lilita_One } from 'next/font/google'
import './globals.css'

const inter = Inter({
  subsets: ['latin'],
  weight: ['300', '400', '500', '600', '700'],
  variable: '--font-inter',
  display: 'swap',
})

const lilita = Lilita_One({
  subsets: ['latin'],
  weight: '400',
  variable: '--font-lilita',
  display: 'swap',
})

export const metadata: Metadata = {
  title: 'Bike Company Tycoon',
  description:
    'Build a motorcycle empire from a one-room workshop. Engineer engines, design bikes, run factories, race, and conquer the global market from 1960 to the electric era.',
  applicationName: 'Bike Company Tycoon',
  manifest: '/manifest.webmanifest',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'black-translucent',
    title: 'Bike Tycoon',
  },
  icons: {
    icon: [{ url: '/icons/icon-192.png', sizes: '192x192', type: 'image/png' }],
    apple: '/apple-icon.png',
  },
}

export const viewport: Viewport = {
  themeColor: '#0b2d7a',
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  viewportFit: 'cover',
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" className={`bg-background ${inter.variable} ${lilita.variable}`}>
      <body className="antialiased">{children}</body>
    </html>
  )
}
