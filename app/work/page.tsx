import type { Metadata } from 'next'
import { ProjectLibrary } from '@/components/work/project-library'
import { Reveal } from '@/components/reveal'
import { projects } from '@/lib/portfolio-data'

export const metadata: Metadata = {
  title: 'Work',
  description: 'Eight game design projects: five shipped titles across web and Android, plus Unreal Engine 5 and Unity prototypes.',
}

export default function WorkPage() {
  const shipped = projects.filter((p) => p.category === 'Shipped').length
  return (
    <div className="relative pt-28 pb-24 md:pt-36">
      <div className="bg-grid mask-fade-b pointer-events-none absolute inset-x-0 top-0 h-[520px]" aria-hidden />
      <div className="relative mx-auto flex max-w-7xl flex-col gap-12 px-5 md:px-8">
        <Reveal className="flex flex-col gap-5">
          <p className="flex items-center gap-3 font-mono text-[11px] uppercase tracking-[0.25em] text-muted-foreground">
            <span className="text-primary">Library</span>
            <span className="h-px w-8 bg-border" aria-hidden />
            {projects.length} projects · {shipped} shipped
          </p>
          <h1 className="font-display text-5xl leading-[0.95] font-bold tracking-[-0.03em] text-balance md:text-7xl">
            Every build, <span className="text-primary">catalogued</span>.
          </h1>
          <p className="max-w-2xl text-pretty leading-relaxed text-muted-foreground md:text-lg">
            Solo web titles with full design documents, studio escape rooms on Google Play, and the Unreal and
            Unity projects where it started. Filter by status or platform.
          </p>
        </Reveal>
        <ProjectLibrary projects={projects} />
      </div>
    </div>
  )
}
