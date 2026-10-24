import { Hero } from '@/components/hero/hero'
import { Marquee } from '@/components/home/marquee'
import { FeaturedWork } from '@/components/home/featured-work'
import { Philosophy } from '@/components/home/philosophy'
import { Skills } from '@/components/home/skills'
import { Experience } from '@/components/home/experience'
import { Lab } from '@/components/home/lab'
import { Contact } from '@/components/home/contact'

export default function HomePage() {
  return (
    <>
      <Hero />
      <Marquee />
      <FeaturedWork />
      <Philosophy />
      <Skills />
      <Experience />
      <Lab />
      <Contact />
    </>
  )
}
