import type { Metadata, Viewport } from 'next'
import { Inter, Space_Grotesk } from 'next/font/google'
import { Analytics } from '@vercel/analytics/next'
import { SiteHeader } from '@/components/site-header'
import { SiteFooter } from '@/components/site-footer'
import { profile } from '@/lib/portfolio-data'
import './globals.css'

const inter = Inter({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-inter',
  display: 'swap',
})

const spaceGrotesk = Space_Grotesk({
  subsets: ['latin'],
  weight: ['500', '600', '700'],
  variable: '--font-space-grotesk',
  display: 'swap',
})

export const metadata: Metadata = {
  title: {
    default: `${profile.name} | Game Designer`,
    template: `%s | ${profile.name}`,
  },
  description:
    'Game Designer crafting systems, puzzles and player journeys. Shipped Motorcycle Company Tycoon, Cosmo Master, Life Story, Doom Doors and Prison Out Break.',
  applicationName: `${profile.name} Portfolio`,
  keywords: ['game designer', 'systems design', 'puzzle design', 'Unreal Engine 5', 'Unity', 'portfolio', 'Bangalore'],
  authors: [{ name: profile.name, url: profile.linkedin }],
  openGraph: {
    title: `${profile.name} | Game Designer`,
    description: 'Systems, puzzles and player journeys. A game design portfolio.',
    type: 'website',
    images: [{ url: '/covers/motorcycle-company-tycoon.webp', width: 1280, height: 720, alt: 'Motorcycle Company Tycoon key art' }],
  },
  icons: {
    icon: [{ url: '/icon.svg', type: 'image/svg+xml' }],
  },
}

export const viewport: Viewport = {
  themeColor: '#090d15',
  width: 'device-width',
  initialScale: 1,
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" className={`bg-background ${inter.variable} ${spaceGrotesk.variable}`}>
      <body className="min-h-dvh antialiased">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[100] focus:rounded-md focus:bg-primary focus:px-3 focus:py-2 focus:text-sm focus:font-medium focus:text-primary-foreground"
        >
          Skip to content
        </a>
        <SiteHeader />
        <main id="main">{children}</main>
        <SiteFooter />
        <Analytics />
      </body>
    </html>
  )
}
