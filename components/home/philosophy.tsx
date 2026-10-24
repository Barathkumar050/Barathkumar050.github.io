import { Reveal } from '@/components/reveal'
import { SectionHeading } from '@/components/section-heading'
import { SpotlightCard } from '@/components/spotlight-card'
import { philosophy, process } from '@/lib/portfolio-data'

export function Philosophy() {
  return (
    <section className="relative border-y border-border bg-surface py-20 md:py-28" aria-labelledby="philosophy-title">
      <div className="bg-grid-fine pointer-events-none absolute inset-0 opacity-50" aria-hidden />
      <div className="relative mx-auto flex max-w-7xl flex-col gap-16 px-5 md:px-8">
        <Reveal>
          <SectionHeading
            index="02"
            label="Design philosophy"
            title={<span id="philosophy-title">Three rules I design by</span>}
          />
        </Reveal>

        <div className="grid gap-5 md:grid-cols-3">
          {philosophy.map((p, i) => (
            <Reveal key={p.title} delay={i * 0.08}>
              <SpotlightCard accent={i === 1 ? 'amber' : 'cyan'} className="flex h-full flex-col gap-4 p-6">
                <span className="font-mono text-[10px] uppercase tracking-[0.25em] text-primary">Rule {i + 1}</span>
                <h3 className="font-display text-xl font-semibold tracking-tight text-balance">{p.title}</h3>
                <p className="text-pretty text-sm leading-relaxed text-muted-foreground">{p.body}</p>
              </SpotlightCard>
            </Reveal>
          ))}
        </div>

        <div className="flex flex-col gap-8">
          <Reveal>
            <div className="flex items-center gap-3 font-mono text-[11px] uppercase tracking-[0.25em] text-muted-foreground">
              <span className="text-primary">Process</span>
              <span className="h-px flex-1 bg-border" aria-hidden />
              <span>Concept to live-ops</span>
            </div>
          </Reveal>
          <ol className="grid gap-px overflow-hidden rounded-xl border border-border bg-border sm:grid-cols-2 lg:grid-cols-6">
            {process.map((s, i) => (
              <Reveal key={s.step} as="li" delay={i * 0.05} className="flex flex-col gap-3 bg-card p-5">
                <span className="font-mono text-[10px] tracking-[0.2em] text-muted-foreground">
                  {String(i + 1).padStart(2, '0')}
                </span>
                <h3 className="font-display text-base font-semibold tracking-tight">{s.step}</h3>
                <p className="text-xs leading-relaxed text-muted-foreground">{s.body}</p>
              </Reveal>
            ))}
          </ol>
        </div>
      </div>
    </section>
  )
}
