import type { Metadata } from 'next'
import type { ReactNode } from 'react'
import './gdd.css'

export const metadata: Metadata = {
  title: 'Bike Company Tycoon — Game Design Document',
  description: 'Production game design document for Bike Company Tycoon: game loop, mechanics, economy, parts catalogue, art direction and monetization.',
  robots: { index: false },
}

export default function GddLayout({ children }: { children: ReactNode }) {
  return <div className="gdd min-h-screen bg-background font-sans text-foreground">{children}</div>
}
