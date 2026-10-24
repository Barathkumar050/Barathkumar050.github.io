import { Reveal } from '@/components/reveal'
import { SectionHeading } from '@/components/section-heading'
import { skills } from '@/lib/portfolio-data'

export function Skills() {
  return (
    <section className="py-20 md:py-28" aria-labelledby="skills-title">
      <div className="mx-auto grid max-w-7xl gap-12 px-5 md:px-8 lg:grid-cols-[0.8fr_1.2fr]">
        <Reveal>
          <SectionHeading
            index="03"
            label="Skills & tools"
            title={<span id="skills-title">Loadout</span>}
            description="What I bring to a design team, from systems thinking to the engines I prototype in."
          />
        </Reveal>
        <div className="flex flex-col divide-y divide-border border-y border-border">
          {skills.map((group, i) => (
            <Reveal key={group.group} delay={i * 0.06} className="grid gap-4 py-6 sm:grid-cols-[140px_1fr]">
              <h3 className="font-mono text-[11px] uppercase tracking-[0.25em] text-primary">{group.group}</h3>
              <ul className="flex flex-wrap gap-2">
                {group.items.map((s) => (
                  <li
                    key={s}
                    className="rounded-md border border-border bg-surface px-3 py-1.5 text-sm text-foreground/90 transition-colors hover:border-primary/40"
                  >
                    {s}
                  </li>
                ))}
              </ul>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}
