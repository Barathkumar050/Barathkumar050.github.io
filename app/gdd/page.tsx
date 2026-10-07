import Link from 'next/link'
import { PrintButton } from '@/components/gdd/print-button'
import { CoreLoop, GameStart, Overview, Setting } from '@/components/gdd/sections/overview'
import { EngineDesign } from '@/components/gdd/sections/engine'
import { BikeDesign, Categories } from '@/components/gdd/sections/bike'
import { Manufacturing, Research } from '@/components/gdd/sections/industry'
import { Economy } from '@/components/gdd/sections/economy'
import { Achievements, Events, Racing, Reviews } from '@/components/gdd/sections/feedback'
import { ArtDirection, Monetization, Technical } from '@/components/gdd/sections/production'

const TOC = [
  ['overview', '01', 'Vision & Overview'],
  ['setting', '02', 'Setting & The Company'],
  ['start', '03', 'How the Game Starts'],
  ['loop', '04', 'Core Game Loop'],
  ['engine', '05', 'Engine Design System'],
  ['categories', '06', 'Motorcycle Categories'],
  ['bike', '07', 'Bike Design & Parts Catalogue'],
  ['research', '08', 'Research & Technology Tree'],
  ['manufacturing', '09', 'Manufacturing & Headquarters'],
  ['economy', '10', 'Market & Game Economy'],
  ['reviews', '11', 'Reviews & Reputation'],
  ['racing', '12', 'Racing'],
  ['events', '13', 'Decision Events'],
  ['achievements', '14', 'Achievements'],
  ['art', '15', 'Art Direction & Audio'],
  ['monetization', '16', 'Monetization'],
  ['technical', '17', 'Technical Overview'],
] as const

export default function GddPage() {
  return (
    <main className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-5 py-10 sm:px-8">
      <header className="gdd-cover relative overflow-hidden rounded-2xl border border-border bg-primary text-primary-foreground">
        <div className="absolute inset-0 opacity-25">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/art/hero.webp" alt="" className="h-full w-full object-cover" />
        </div>
        <div className="relative flex flex-col gap-8 p-8 sm:p-12">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <span className="font-mono text-xs tracking-[0.3em] uppercase">Game Design Document · Production</span>
            <div className="flex items-center gap-3">
              <Link href="/" className="gdd-no-print text-sm underline-offset-4 hover:underline">
                Open the game
              </Link>
              <PrintButton />
            </div>
          </div>
          <div className="flex flex-col gap-3">
            <h1 className="font-display text-6xl leading-[0.95] tracking-tight text-balance sm:text-8xl">Bike Company Tycoon</h1>
            <p className="max-w-2xl text-lg leading-relaxed text-pretty opacity-90">Design every engine, build every motorcycle, and run a manufacturer from a 1960 workshop to a global technology leader.</p>
          </div>
          <dl className="grid grid-cols-2 gap-4 text-sm sm:grid-cols-4">
            <div>
              <dt className="font-mono text-[11px] tracking-widest uppercase opacity-70">Document</dt>
              <dd>GDD v1.0</dd>
            </div>
            <div>
              <dt className="font-mono text-[11px] tracking-widest uppercase opacity-70">Build reference</dt>
              <dd>Save version 1 · uploaded bundle</dd>
            </div>
            <div>
              <dt className="font-mono text-[11px] tracking-widest uppercase opacity-70">Status</dt>
              <dd>Production — source of truth</dd>
            </div>
            <div>
              <dt className="font-mono text-[11px] tracking-widest uppercase opacity-70">Generated</dt>
              <dd>Live from game data</dd>
            </div>
          </dl>
        </div>
      </header>

      <nav aria-label="Table of contents" className="rounded-2xl border border-border bg-card p-6 sm:p-8">
        <p className="mb-4 font-mono text-xs tracking-[0.3em] text-muted-foreground uppercase">Contents</p>
        <ol className="grid gap-x-8 gap-y-2 sm:grid-cols-2 lg:grid-cols-3">
          {TOC.map(([id, n, title]) => (
            <li key={id}>
              <a href={`#${id}`} className="flex items-baseline gap-3 rounded px-1 py-1 hover:bg-muted">
                <span className="font-mono text-xs text-muted-foreground">{n}</span>
                <span className="text-sm">{title}</span>
              </a>
            </li>
          ))}
        </ol>
        <p className="mt-6 text-xs leading-relaxed text-muted-foreground">
          Every table, number and image in this document is rendered from the game&apos;s own data files and calculators (<code>lib/game/data</code>, <code>lib/game/sim</code>). When the balance changes, the document changes with it. Use <em>Export as PDF</em> for a paginated A4 copy.
        </p>
      </nav>

      <Overview />
      <Setting />
      <GameStart />
      <CoreLoop />
      <EngineDesign />
      <Categories />
      <BikeDesign />
      <Research />
      <Manufacturing />
      <Economy />
      <Reviews />
      <Racing />
      <Events />
      <Achievements />
      <ArtDirection />
      <Monetization />
      <Technical />

      <footer className="border-t border-border py-8 text-xs text-muted-foreground">Bike Company Tycoon — Game Design Document. Internal production document.</footer>
    </main>
  )
}
