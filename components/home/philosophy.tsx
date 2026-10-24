import { Reveal } from '@/components/reveal'
import { SectionHeading } from '@/components/section-heading'
import { SpotlightCard } from '@/components/spotlight-card'
import { philosophy, process } from '@/lib/portfolio-data'

export function Philosophy() {
  return (
    <section className="relative border-y-2 border-ink bg-surface py-20 md:py-28" aria-labelledby="philosophy-title">
      <div className="bg-grid-fine mask-fade-b pointer-events-none absolute inset-0 opacity-70" aria-hidden />
      <div className="relative mx-auto flex max-w-7xl flex-col gap-16 px-5 md:px-8">
        <Reveal>
          <SectionHeading index="02" label="Design philosophy" tone="p2" title={<span id="philosophy-title">Three rules I design by</span>} />
        </Reveal>

        <div className="grid gap-6 md:grid-cols-3">
          {philosophy.map((p, i) => (
            <Reveal key={p.title} delay={i * 0.08}>
              <SpotlightCard accent={i === 1 ? 'p2' : 'p1'} className="flex h-full flex-col gap-5 p-6">
                <div className="flex items-center justify-between">
                  <span className="sticker bg-card text-foreground">Rule {i + 1}</span>
                  <span
                    className={`font-display text-5xl leading-none font-extrabold tracking-tighter ${i === 1 ? 'text-p2' : 'text-p1'}`}
                    aria-hidden
                  >
                    {String(i + 1).padStart(2, '0')}
                  </span>
                </div>
                <h3 className="font-display text-2xl leading-tight font-bold tracking-tight text-balance">{p.title}</h3>
                <p className="text-pretty text-sm leading-relaxed text-muted-foreground">{p.body}</p>
              </SpotlightCard>
            </Reveal>
          ))}
        </div>

        <div className="flex flex-col gap-8">
          <Reveal>
            <div className="flex items-center gap-3 font-mono text-[11px] uppercase tracking-[0.25em] text-muted-foreground">
              <span className="font-bold text-foreground">Process</span>
              <span className="h-0.5 flex-1 bg-ink" aria-hidden />
              <span>Concept to live-ops</span>
            </div>
          </Reveal>
          <ol className="grid gap-3 sm:grid-cols-2 lg:grid-cols-6">
            {process.map((s, i) => (
              <Reveal
                key={s.step}
                as="li"
                delay={i * 0.05}
                className="ink-card-flat group flex flex-col gap-3 p-5 transition-[background-color,transform] duration-300 hover:-translate-y-1 hover:bg-card"
              >
                <span className="flex size-7 items-center justify-center rounded-md border-2 border-ink bg-background font-mono text-[11px] font-bold transition-colors duration-300 group-hover:bg-p1">
                  {i + 1}
                </span>
                <h3 className="font-display text-base font-bold tracking-tight">{s.step}</h3>
                <p className="text-xs leading-relaxed text-muted-foreground">{s.body}</p>
              </Reveal>
            ))}
          </ol>
        </div>
      </div>
    </section>
  )
}
