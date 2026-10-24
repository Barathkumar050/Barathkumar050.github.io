import { Reveal } from '@/components/reveal'
import { SectionHeading } from '@/components/section-heading'
import { SkillChips } from '@/components/home/skill-chips'

export function Skills() {
  return (
    <section className="py-20 md:py-28" aria-labelledby="skills-title">
      <div className="mx-auto grid max-w-7xl gap-12 px-5 md:px-8 lg:grid-cols-[0.8fr_1.2fr]">
        <Reveal>
          <SectionHeading
            index="03"
            label="Skills & tools"
            title={<span id="skills-title">Loadout</span>}
            description="What I bring to a design team, from systems thinking to the engines I prototype in. Build your own loadout from the chips."
          />
        </Reveal>
        <Reveal delay={0.08}>
          <SkillChips />
        </Reveal>
      </div>
    </section>
  )
}
