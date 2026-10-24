import 'server-only'
import { readFile } from 'node:fs/promises'
import path from 'node:path'

export type GddBlock =
  | { type: 'h3'; text: string }
  | { type: 'p'; text: string }
  | { type: 'li'; text: string }
  | { type: 'table'; rows: string[][] }
  | { type: 'page' }

export type GddSection = { id: string; title: string; blocks: GddBlock[] }
export type GddDocument = { sections: GddSection[]; wordCount: number; pages: number }

const GDD_DIR = path.join(process.cwd(), 'content', 'gdd')

export async function loadGdd(file: string): Promise<GddDocument> {
  const raw = await readFile(path.join(GDD_DIR, file), 'utf8')
  return parseGdd(raw)
}

/* ------------------------------------------------------------------ */

const SPACED_CAPS = /^(?:[A-Z0-9·]\s{1,3}){3,}[A-Z0-9·]?$/
const PAGE_FOOTER = /(\|\s*Page\s+\d+\s*$)|(^Page\s+\d+(\s+of\s+\d+)?$)/i
const SECTION_MARKER = /^SECTION\s*(\d+)$/i
const CHAPTER = /^Chapter\s+\d+/i
const STEP_NUMBER = /^\d{2}$/
const BULLET = /^[•■▪●○◦\-–*]\s*/
const NUMBERED = /^(\d{1,2})\.\s+(\S.*)$/
const MD_HEADING = /^(#{1,6})\s+(.*)$/
const NOISE_HEADING = /^(-\s*)?(Text|Images):?$/i
const ALL_CAPS = /^[A-Z0-9][A-Z0-9\s&/:,()'’.\-—·+%]{2,80}$/

function slugify(s: string) {
  return s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')
}

function collapseSpacedCaps(line: string) {
  return line
    .replace(/\s{2,}/g, '|')
    .replace(/\s/g, '')
    .replace(/\|/g, ' ')
}

function cleanInline(s: string) {
  return s.replace(/\*\*/g, '').replace(/\s+/g, ' ').trim()
}

function isAllCaps(line: string) {
  return ALL_CAPS.test(line) && /[A-Z]{3,}/.test(line) && line === line.toUpperCase()
}

function looksLikeHeading(line: string, buffer: string[]) {
  if (buffer.length > 0) return false
  if (line.length > 56) return false
  if (!/^[A-Z]/.test(line)) return false
  if (/[.,;:]$/.test(line)) return false
  const words = line.split(/\s+/)
  if (words.length > 7) return false
  return true
}

export function parseGdd(raw: string): GddDocument {
  const lines = raw.replace(/\r/g, '').split('\n')
  const usesMarkdown = lines.some((l) => /^#{1,3}\s+\S/.test(l))

  const sections: GddSection[] = []
  let current: GddSection = { id: 'front-matter', title: 'Front matter', blocks: [] }
  let buffer: string[] = []
  let bufferType: 'p' | 'li' = 'p'
  let pages = 1
  let pendingSection: string | null = null
  let pendingStep: string | null = null
  let tableRows: string[][] = []

  const flush = () => {
    if (buffer.length === 0) return
    const text = cleanInline(buffer.join(' '))
    if (text) current.blocks.push({ type: bufferType, text })
    buffer = []
    bufferType = 'p'
  }
  const flushTable = () => {
    if (tableRows.length === 0) return
    current.blocks.push({ type: 'table', rows: tableRows })
    tableRows = []
  }
  const startSection = (title: string) => {
    flush()
    flushTable()
    if (current.blocks.length > 0 || sections.length === 0) sections.push(current)
    const base = slugify(title) || `section-${sections.length + 1}`
    current = { id: `${base}-${sections.length + 1}`, title, blocks: [] }
  }
  const pushHeading = (text: string) => {
    flush()
    flushTable()
    const last = current.blocks[current.blocks.length - 1]
    if (last && last.type === 'h3' && isAllCaps(last.text) && isAllCaps(text)) {
      last.text = `${last.text} ${text}`
      return
    }
    current.blocks.push({ type: 'h3', text })
  }

  for (let i = 0; i < lines.length; i++) {
    let line = lines[i].trim()

    if (!line) {
      flush()
      flushTable()
      continue
    }
    if (/^- Context:/.test(line) || /^Images:\s*None/i.test(line)) continue
    if (/^- Text:/.test(line)) {
      line = line.replace(/^- Text:\s*/, '')
      if (!line) continue
    }
    if (PAGE_FOOTER.test(line)) {
      flush()
      flushTable()
      current.blocks.push({ type: 'page' })
      pages += 1
      continue
    }

    if (SPACED_CAPS.test(line)) line = collapseSpacedCaps(line)

    const sectionMatch = line.match(SECTION_MARKER)
    if (sectionMatch) {
      pendingSection = sectionMatch[1]
      continue
    }
    if (pendingSection) {
      startSection(`${pendingSection} · ${cleanInline(line)}`)
      pendingSection = null
      continue
    }

    if (line.startsWith('|')) {
      if (/^\|?\s*:?-{2,}/.test(line)) continue
      flush()
      const cells = line
        .replace(/^\|/, '')
        .replace(/\|$/, '')
        .split('|')
        .map((c) => cleanInline(c))
      tableRows.push(cells)
      continue
    }
    flushTable()

    const md = line.match(MD_HEADING)
    if (md) {
      const text = cleanInline(md[2])
      if (NOISE_HEADING.test(text)) continue
      if (md[1].length <= 2) startSection(text)
      else pushHeading(text)
      continue
    }

    const numbered = cleanInline(line).match(NUMBERED)
    if (numbered) {
      const title = numbered[2]
      const nextLine = lines.slice(i + 1).find((l) => l.trim())?.trim() ?? ''
      const isHeading =
        title.length <= 70 && /^[A-Z]/.test(title) && !/[.:;,]$/.test(title) && !NUMBERED.test(nextLine)
      if (isHeading) {
        startSection(`${numbered[1]}. ${title}`)
      } else {
        flush()
        bufferType = 'li'
        buffer.push(cleanInline(line))
      }
      continue
    }

    if (CHAPTER.test(line)) {
      let title = line
      const next = lines[i + 1]?.trim()
      if (next && next.length < 48 && /^[A-Z(]/.test(next) && !BULLET.test(next)) {
        title = `${title} ${next}`
        i += 1
      }
      startSection(cleanInline(title))
      continue
    }

    if (STEP_NUMBER.test(line) && !usesMarkdown) {
      pendingStep = line
      continue
    }
    if (pendingStep) {
      pushHeading(`${pendingStep} — ${cleanInline(line)}`)
      pendingStep = null
      continue
    }

    if (BULLET.test(line)) {
      flush()
      bufferType = 'li'
      buffer.push(line.replace(BULLET, ''))
      continue
    }

    if (!usesMarkdown && (isAllCaps(line) || looksLikeHeading(line, buffer))) {
      const next = lines[i + 1]?.trim()
      const nextIsBody = next && next.length > line.length
      if (isAllCaps(line) || nextIsBody) {
        pushHeading(cleanInline(line))
        continue
      }
    }

    if (bufferType === 'li' && buffer.length > 0 && /^[a-z(0-9]/.test(line)) {
      buffer.push(line)
      continue
    }
    if (bufferType === 'li') {
      flush()
      bufferType = 'p'
    }
    buffer.push(line)
  }

  flush()
  flushTable()
  if (current.blocks.length > 0) sections.push(current)

  const wordCount = sections.reduce(
    (n, s) =>
      n +
      s.blocks.reduce((m, b) => {
        if (b.type === 'p' || b.type === 'li' || b.type === 'h3') return m + b.text.split(/\s+/).length
        if (b.type === 'table') return m + b.rows.flat().join(' ').split(/\s+/).length
        return m
      }, 0),
    0,
  )

  return { sections, wordCount, pages }
}
