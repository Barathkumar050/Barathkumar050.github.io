import type { Metadata, Viewport } from 'next'
import { Bricolage_Grotesque, DM_Sans, Space_Mono } from 'next/font/google'
import { Analytics } from '@vercel/analytics/next'
import { CustomCursor } from '@/components/custom-cursor'
import { SiteHeader } from '@/components/site-header'
import { SiteFooter } from '@/components/site-footer'
import { profile } from '@/lib/portfolio-data'
import { asset, siteOrigin } from '@/lib/site'
import './globals.css'

const dmSans = DM_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-dm-sans',
  display: 'swap',
})

const bricolage = Bricolage_Grotesque({
  subsets: ['latin'],
  weight: ['500', '600', '700', '800'],
  variable: '--font-bricolage',
  display: 'swap',
})

const spaceMono = Space_Mono({
  subsets: ['latin'],
  weight: ['400', '700'],
  variable: '--font-code',
  display: 'swap',
})

// Vercel Analytics is served by Vercel; on GitHub Pages its script would only 404.
const isGitHubPages = process.env.GITHUB_PAGES === 'true'

export const metadata: Metadata = {
  metadataBase: new URL(siteOrigin),
  title: {
    default: `${profile.name} | Game Designer`,
    template: `%s | ${profile.name}`,
  },
  description:
    'Game Designer crafting systems, puzzles and player journeys. Shipped Motorcycle Company Tycoon, Cosmo Master, Life Story, Doom Doors, Prison Out Break and Mission Wildlife.',
  applicationName: `${profile.name} Portfolio`,
  keywords: ['game designer', 'systems design', 'puzzle design', 'Unreal Engine 5', 'Unity', 'portfolio', 'Bangalore'],
  authors: [{ name: profile.name, url: profile.linkedin }],
  openGraph: {
    title: `${profile.name} | Game Designer`,
    description: 'Systems, puzzles and player journeys. A game design portfolio.',
    type: 'website',
    images: [{ url: asset('/covers/motorcycle-company-tycoon.webp'), width: 1280, height: 720, alt: 'Motorcycle Company Tycoon key art' }],
  },
  icons: {
    icon: [{ url: asset('/icon.svg'), type: 'image/svg+xml' }],
  },
}

export const viewport: Viewport = {
  themeColor: '#f4f2ec',
  width: 'device-width',
  initialScale: 1,
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" className={`bg-background ${dmSans.variable} ${bricolage.variable} ${spaceMono.variable}`}>
      <body className="min-h-dvh antialiased">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[100] focus:rounded-full focus:border-2 focus:border-ink focus:bg-primary focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-primary-foreground"
        >
          Skip to content
        </a>
        <SiteHeader />
        <main id="main">{children}</main>
        <SiteFooter />
        <CustomCursor />
        {isGitHubPages ? null : <Analytics />}
      </body>
    </html>
  )
}
