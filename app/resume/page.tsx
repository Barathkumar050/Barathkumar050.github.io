import type { Metadata } from 'next'
import { Download, FileText } from 'lucide-react'
import { ResumeSheet } from '@/components/resume/resume-sheet'
import { profile } from '@/lib/portfolio-data'
import { portfolioUrl, resumeFileBase } from '@/lib/resume-content'
import { asset } from '@/lib/site'

const pdfHref = asset(`/${resumeFileBase}.pdf`)
const docxHref = asset(`/${resumeFileBase}.docx`)

export const metadata: Metadata = {
  title: 'Resume',
  description: `${profile.name}: Game Designer resume. Download as PDF or Word.`,
}

export default function ResumePage() {
  return (
    <div className="relative pt-28 pb-24 md:pt-36">
      <div className="bg-grid mask-fade-b pointer-events-none absolute inset-x-0 top-0 h-[420px]" aria-hidden />
      <div className="relative mx-auto flex max-w-4xl flex-col gap-10 px-5 md:px-8">
        <div className="flex flex-col gap-5">
          <p className="flex items-center gap-3 font-mono text-[11px] uppercase tracking-[0.25em] text-muted-foreground">
            <span className="text-primary">Character sheet</span>
            <span className="h-px w-8 bg-border" aria-hidden />
            One page
          </p>
          <h1 className="font-display text-5xl leading-[0.95] font-bold tracking-[-0.03em] text-balance md:text-6xl">
            Resume
          </h1>
          <p className="max-w-2xl text-pretty leading-relaxed text-muted-foreground">
            A one-page, ATS-friendly resume. Grab the PDF for applications, or the Word file if a portal asks for .docx.
          </p>
          <div className="flex flex-wrap gap-3">
            <a href={pdfHref} download={`${resumeFileBase}.pdf`} className="btn btn-primary">
              <Download className="size-4" aria-hidden />
              Download PDF
            </a>
            <a href={docxHref} download={`${resumeFileBase}.docx`} className="btn btn-p2">
              <FileText className="size-4" aria-hidden />
              Download Word
            </a>
            <a href={pdfHref} target="_blank" rel="noopener noreferrer" className="btn btn-ghost">
              Open PDF in new tab
            </a>
          </div>
        </div>

        <ResumeSheet siteUrl={portfolioUrl} />
      </div>
    </div>
  )
}
