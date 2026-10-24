import { Reveal } from '@/components/reveal'
import { experience } from '@/lib/portfolio-data'

export function ExperienceTimeline() {
  return (
    <ol className="relative flex flex-col gap-10 border-l border-border pl-8 md:pl-12">
      {experience.map((e, i) => (
        <Reveal key={`${e.company}-${e.period}`} as="li" delay={i * 0.06} className="relative flex flex-col gap-3">
          <span
            className="absolute top-1.5 -left-8 flex size-3 -translate-x-1/2 items-center justify-center rounded-full border border-primary bg-background md:-left-12"
            aria-hidden
          >
            {i === 0 && <span className="size-1.5 rounded-full bg-primary shadow-[0_0_8px_var(--cyan)]" />}
          </span>
          <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-muted-foreground">{e.period}</p>
          <div className="flex flex-col gap-1">
            <h3 className="font-display text-xl font-semibold tracking-tight md:text-2xl">{e.role}</h3>
            <p className="text-sm text-primary">
              {e.company} <span className="text-muted-foreground">· {e.location}</span>
            </p>
          </div>
          <p className="max-w-2xl text-pretty text-sm leading-relaxed text-muted-foreground md:text-base">{e.body}</p>
          <ul className="flex flex-wrap gap-2 pt-1">
            {e.tags.map((t) => (
              <li key={t} className="rounded-sm border border-border px-2 py-1 font-mono text-[10px] uppercase tracking-[0.15em] text-muted-foreground">
                {t}
              </li>
            ))}
          </ul>
        </Reveal>
      ))}
    </ol>
  )
}
