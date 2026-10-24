import { Reveal } from '@/components/reveal'
import { experience } from '@/lib/portfolio-data'

export function ExperienceTimeline() {
  return (
    <ol className="relative flex flex-col gap-10 border-l-2 border-ink pl-8 md:pl-12">
      {experience.map((e, i) => (
        <Reveal key={`${e.company}-${e.period}`} as="li" delay={i * 0.06} className="group relative flex flex-col gap-3">
          <span
            className="absolute top-1 -left-8 flex size-4 -translate-x-1/2 items-center justify-center rounded-full border-2 border-ink bg-card transition-transform duration-300 group-hover:scale-125 md:-left-12"
            aria-hidden
          >
            {i === 0 && (
              <span className="relative flex size-2">
                <span className="animate-pulse-ring absolute inset-0 rounded-full bg-p1" />
                <span className="relative size-2 rounded-full bg-p1" />
              </span>
            )}
          </span>
          <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-muted-foreground">{e.period}</p>
          <div className="flex flex-col gap-1">
            <h3 className="font-display text-xl font-semibold tracking-tight md:text-2xl">{e.role}</h3>
            <p className="text-sm font-semibold text-p2">
              {e.company} <span className="text-muted-foreground">· {e.location}</span>
            </p>
          </div>
          <p className="max-w-2xl text-pretty text-sm leading-relaxed text-muted-foreground md:text-base">{e.body}</p>
          <ul className="flex flex-wrap gap-2 pt-1">
            {e.tags.map((t) => (
              <li key={t} className="sticker bg-card text-foreground transition-transform hover:-rotate-2">
                {t}
              </li>
            ))}
          </ul>
        </Reveal>
      ))}
    </ol>
  )
}
