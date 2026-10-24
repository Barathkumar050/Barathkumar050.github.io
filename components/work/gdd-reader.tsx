'use client'

import { useEffect, useRef, useState } from 'react'
import { BookOpen, FileText, X } from 'lucide-react'
import { Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { cn } from '@/lib/utils'
import type { GddBlock, GddDocument } from '@/lib/gdd'

type GddReaderProps = {
  title: string
  accent: 'p1' | 'p2'
  doc?: GddDocument
  pdfUrl?: string
}

export function GddReader({ title, accent, doc, pdfUrl }: GddReaderProps) {
  const [open, setOpen] = useState(false)
  const accentText = accent === 'p2' ? 'text-p2' : 'text-p1'

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger className="btn btn-ghost group">
        <FileText className="size-4 transition-transform duration-300 group-hover:-rotate-6" aria-hidden />
        Read the GDD
        <BookOpen className="size-4 opacity-60 transition-opacity group-hover:opacity-100" aria-hidden />
      </DialogTrigger>

      <DialogContent
        showCloseButton={false}
        className="flex h-[94dvh] w-[min(1400px,96vw)] max-w-none flex-col gap-0 overflow-hidden rounded-2xl border-2 border-ink bg-background p-0 text-foreground shadow-[6px_6px_0_var(--ink)] ring-0 sm:max-w-none"
      >
        <header className="flex shrink-0 items-center justify-between gap-4 border-b-2 border-ink px-5 py-3 md:px-6">
          <div className="flex min-w-0 flex-col gap-0.5">
            <DialogTitle className="truncate font-display text-base font-bold tracking-tight md:text-lg">
              {title} <span className="text-muted-foreground">· Game Design Document</span>
            </DialogTitle>
            <DialogDescription className="font-mono text-[10px] uppercase tracking-[0.22em] text-muted-foreground">
              {doc
                ? `${doc.sections.length} sections · ~${Math.round(doc.wordCount / 100) / 10}k words${doc.pages > 1 ? ` · ${doc.pages} pages` : ''}`
                : 'Full PDF · hosted on Google Drive'}
            </DialogDescription>
          </div>
          <button
            type="button"
            onClick={() => setOpen(false)}
            className="inline-flex size-9 shrink-0 items-center justify-center rounded-full border-2 border-ink bg-card text-foreground shadow-[2px_2px_0_var(--ink)] transition-[background-color,transform,box-shadow] hover:bg-p1 active:translate-x-px active:translate-y-px active:shadow-none"
            aria-label="Close document"
          >
            <X className="size-4" aria-hidden />
          </button>
        </header>

        {doc ? (
          <TextDocument doc={doc} accentText={accentText} />
        ) : pdfUrl ? (
          <PdfDocument url={pdfUrl} title={title} />
        ) : null}
      </DialogContent>
    </Dialog>
  )
}

/* ------------------------------------------------------------------ */

function PdfDocument({ url, title }: { url: string; title: string }) {
  const isDrive = /drive\.google\.com\/file\/d\//.test(url)
  // Drive's /preview endpoint is the embeddable viewer; /view is the full-page one for the fallback link.
  const openUrl = isDrive ? url.replace(/\/preview\/?$/, '/view') : url
  const embedUrl = isDrive ? url : `${url}#view=FitH`
  return (
    <div className="relative flex min-h-0 flex-1 flex-col">
      <iframe
        src={embedUrl}
        title={`${title} game design document`}
        allow="autoplay"
        className="min-h-0 flex-1 bg-surface"
      />
      <p className="shrink-0 border-t-2 border-ink px-5 py-2 font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
        Viewer not loading?{' '}
        <a href={openUrl} target="_blank" rel="noopener noreferrer" className="font-bold text-p2 underline-offset-4 hover:underline">
          Open the PDF in Google Drive
        </a>
      </p>
    </div>
  )
}

function TextDocument({ doc, accentText }: { doc: GddDocument; accentText: string }) {
  const scrollRef = useRef<HTMLDivElement>(null)
  const [active, setActive] = useState<string>(doc.sections[0]?.id ?? '')

  useEffect(() => {
    const root = scrollRef.current
    if (!root) return
    const headings = Array.from(root.querySelectorAll<HTMLElement>('[data-section]'))
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)
        const id = visible[0]?.target.getAttribute('data-section')
        if (id) setActive(id)
      },
      { root, rootMargin: '0px 0px -70% 0px', threshold: 0 },
    )
    headings.forEach((h) => observer.observe(h))
    return () => observer.disconnect()
  }, [doc])

  const jump = (id: string) => {
    const el = scrollRef.current?.querySelector<HTMLElement>(`[data-section="${id}"]`)
    el?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  return (
    <div className="grid min-h-0 flex-1 md:grid-cols-[260px_1fr] lg:grid-cols-[300px_1fr]">
      <nav aria-label="Document sections" className="hidden min-h-0 flex-col border-r border-border md:flex">
        <p className="shrink-0 px-5 pt-5 pb-3 font-mono text-[10px] uppercase tracking-[0.25em] text-muted-foreground">Contents</p>
        <ol className="min-h-0 flex-1 overflow-y-auto px-3 pb-5">
          {doc.sections.map((s, i) => {
            const isActive = s.id === active
            const numbered = /^\d/.test(s.title)
            return (
              <li key={s.id}>
                <button
                  type="button"
                  onClick={() => jump(s.id)}
                  aria-current={isActive ? 'true' : undefined}
                  className={cn(
                    'flex w-full items-start gap-3 rounded-md px-2 py-2 text-left text-[13px] leading-snug transition-colors',
                    isActive ? 'bg-ink text-background' : 'text-muted-foreground hover:bg-secondary hover:text-foreground',
                  )}
                >
                  <span className={cn('mt-px shrink-0 font-mono text-[10px]', isActive ? accentText : 'opacity-60')}>
                    {numbered ? '§' : String(i).padStart(2, '0')}
                  </span>
                  <span className="text-pretty">{s.title}</span>
                </button>
              </li>
            )
          })}
        </ol>
      </nav>

      <div className="flex min-h-0 flex-col">
        <div className="shrink-0 border-b border-border px-4 py-2 md:hidden">
          <label className="sr-only" htmlFor="gdd-section-select">
            Jump to section
          </label>
          <select
            id="gdd-section-select"
            value={active}
            onChange={(e) => {
              setActive(e.target.value)
              jump(e.target.value)
            }}
            className="w-full rounded-md border border-border bg-surface px-3 py-2 text-sm text-foreground"
          >
            {doc.sections.map((s) => (
              <option key={s.id} value={s.id}>
                {s.title}
              </option>
            ))}
          </select>
        </div>

        <div ref={scrollRef} className="min-h-0 flex-1 overflow-y-auto scroll-smooth">
          <article className="mx-auto flex max-w-3xl flex-col gap-8 px-5 py-8 md:px-10 md:py-12">
            {doc.sections.map((s) => (
              <section key={s.id} className="flex scroll-mt-6 flex-col gap-4">
                <h2
                  data-section={s.id}
                  className="flex items-baseline gap-3 border-b border-border pb-3 font-display text-xl font-semibold tracking-tight text-balance md:text-2xl"
                >
                  <span className={cn('font-mono text-xs', accentText)} aria-hidden>
                    §
                  </span>
                  {s.title}
                </h2>
                {renderBlocks(s.blocks, accentText)}
              </section>
            ))}
          </article>
        </div>
      </div>
    </div>
  )
}

function renderBlocks(blocks: GddBlock[], accentText: string) {
  const out: React.ReactNode[] = []
  let list: string[] = []
  let key = 0

  const flushList = () => {
    if (list.length === 0) return
    out.push(
      <ul key={`ul-${key++}`} className="flex flex-col gap-2 pl-1">
        {list.map((item, i) => (
          <li key={i} className="flex gap-3 text-[15px] leading-relaxed text-foreground/85">
            <span className={cn('mt-[0.7em] size-1.5 shrink-0 rounded-full', accentText.replace('text-', 'bg-'))} aria-hidden />
            <span className="text-pretty">{item}</span>
          </li>
        ))}
      </ul>,
    )
    list = []
  }

  for (const b of blocks) {
    if (b.type === 'li') {
      list.push(b.text)
      continue
    }
    flushList()
    if (b.type === 'h3') {
      out.push(
        <h3 key={`h-${key++}`} className="pt-2 font-display text-base font-semibold tracking-tight text-pretty">
          {b.text}
        </h3>,
      )
    } else if (b.type === 'p') {
      out.push(
        <p key={`p-${key++}`} className="text-[15px] leading-relaxed text-pretty text-foreground/85">
          {b.text}
        </p>,
      )
    } else if (b.type === 'table') {
      const [head, ...rows] = b.rows
      out.push(
        <div key={`t-${key++}`} className="overflow-x-auto rounded-lg border border-border">
          <table className="w-full border-collapse text-left text-sm">
            <thead className="bg-surface">
              <tr>
                {head.map((c, i) => (
                  <th key={i} className="border-b border-border px-3 py-2 font-mono text-[10px] uppercase tracking-[0.18em] text-muted-foreground">
                    {c}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((r, ri) => (
                <tr key={ri} className="border-b border-border last:border-0">
                  {r.map((c, ci) => (
                    <td key={ci} className="px-3 py-2 align-top leading-snug text-foreground/85">
                      {c}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>,
      )
    } else if (b.type === 'page') {
      out.push(
        <div key={`pg-${key++}`} className="flex items-center gap-3 py-1 font-mono text-[9px] uppercase tracking-[0.3em] text-muted-foreground/60" aria-hidden>
          <span className="h-px flex-1 bg-border" />
          page break
          <span className="h-px flex-1 bg-border" />
        </div>,
      )
    }
  }
  flushList()
  return out
}
