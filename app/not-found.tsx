import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'

export default function NotFound() {
  return (
    <div className="relative flex min-h-dvh items-center justify-center overflow-hidden px-5 pt-16">
      <div className="bg-grid mask-fade-radial pointer-events-none absolute inset-0" aria-hidden />
      <div className="relative flex max-w-md flex-col items-center gap-6 text-center">
        <p className="font-mono text-[11px] uppercase tracking-[0.25em] font-bold text-p1">Door not found</p>
        <h1 className="font-display text-7xl font-bold tracking-[-0.04em] md:text-9xl">404</h1>
        <p className="text-pretty text-muted-foreground">This room was never built. Head back to the library and pick another door.</p>
        <Link href="/" className="inline-flex h-11 items-center gap-2 rounded-md bg-primary px-5 font-display text-sm font-semibold text-primary-foreground">
          <ArrowLeft className="size-4" aria-hidden />
          Return to start
        </Link>
      </div>
    </div>
  )
}
