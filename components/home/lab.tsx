import Image from 'next/image'
import { ExternalLink } from 'lucide-react'
import { DifficultyTuner } from '@/components/lab/difficulty-tuner'
import { Reveal } from '@/components/reveal'
import { SectionHeading } from '@/components/section-heading'
import { SpotlightCard } from '@/components/spotlight-card'
import { projects } from '@/lib/portfolio-data'

export function Lab() {
  const playable = projects.filter((p) => p.playUrl && p.platforms.includes('Web'))

  return (
    <section id="lab" className="relative scroll-mt-20 py-20 md:py-28" aria-labelledby="lab-title">
      <div className="mx-auto flex max-w-7xl flex-col gap-12 px-5 md:px-8">
        <Reveal>
          <SectionHeading
            index="05"
            tone="p2"
            label="The lab"
            title={<span id="lab-title">Experiments & playable builds</span>}
            description="A small digital laboratory: an interactive design toy, and three browser-playable titles you can try right now."
          />
        </Reveal>

        <Reveal y={32}>
          <DifficultyTuner />
        </Reveal>

        <div className="grid gap-5 md:grid-cols-3">
          {playable.map((p, i) => (
            <Reveal key={p.slug} delay={i * 0.08}>
              <SpotlightCard accent={p.accent} className="group h-full">
                <a
                  href={p.playUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex h-full flex-col focus-visible:outline-none"
                  aria-label={`${p.playLabel}: ${p.title}`}
                >
                  <div className="relative aspect-[16/9] overflow-hidden border-b-2 border-ink">
                    <Image
                      src={p.cover}
                      alt=""
                      fill
                      sizes="(min-width: 768px) 33vw, 100vw"
                      className="object-cover transition-transform duration-700 group-hover:scale-[1.05]"
                    />
                    <span className="sticker absolute top-3 left-3 -rotate-2 bg-p1 text-p1-foreground transition-transform duration-300 group-hover:-rotate-6 group-hover:scale-105">
                      <span className="size-1.5 rounded-full bg-ink" aria-hidden />
                      Playable
                    </span>
                  </div>
                  <div className="flex flex-1 items-center justify-between gap-3 p-5">
                    <div className="flex flex-col gap-1">
                      <h3 className="font-display text-lg font-bold tracking-tight">{p.title}</h3>
                      <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">{p.playLabel}</p>
                    </div>
                    <span className="flex size-9 shrink-0 items-center justify-center rounded-full border-2 border-ink transition-[background-color,transform] duration-300 group-hover:rotate-12 group-hover:bg-p1">
                      <ExternalLink className="size-4" aria-hidden />
                    </span>
                  </div>
                </a>
              </SpotlightCard>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}
