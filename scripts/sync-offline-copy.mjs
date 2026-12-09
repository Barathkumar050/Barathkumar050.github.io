// The offline copy (public/Barathkumar-B-Portfolio.html) is a pre-generated single file with the
// site address and the resume files baked in. After a GitHub Pages build this rewrites the copy in
// out/ so it carries the address it is published at and the resume files from the same build.
import { readFile, writeFile } from 'node:fs/promises'

const OUT_DIR = 'out'
const OFFLINE_FILE = `${OUT_DIR}/Barathkumar-B-Portfolio.html`
const RESUME_BASE = `${OUT_DIR}/Barathkumar-B-Resume`
/** Address the committed offline copy was generated with. */
const BAKED_URL = 'https://barathportfolio-mauve.vercel.app'

const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL ?? '').replace(/\/$/, '')
if (!siteUrl) {
  throw new Error('NEXT_PUBLIC_SITE_URL is not set; cannot update the offline copy.')
}

const stripProtocol = (url) => url.replace(/^https?:\/\//, '')

const embedded = [
  { mime: 'application/pdf', file: `${RESUME_BASE}.pdf` },
  { mime: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', file: `${RESUME_BASE}.docx` },
]

let html = await readFile(OFFLINE_FILE, 'utf8')

html = html.replaceAll(BAKED_URL, siteUrl).replaceAll(stripProtocol(BAKED_URL), stripProtocol(siteUrl))

for (const { mime, file } of embedded) {
  const prefix = `data:${mime};base64,`
  const payload = (await readFile(file)).toString('base64')
  const parts = html.split(prefix)
  if (parts.length < 2) {
    throw new Error(`No embedded ${mime} file found in ${OFFLINE_FILE}.`)
  }
  html =
    parts[0] +
    parts
      .slice(1)
      .map((rest) => prefix + payload + rest.slice(rest.search(/[^A-Za-z0-9+/=]/)))
      .join('')
}

await writeFile(OFFLINE_FILE, html)
console.log(`Offline copy updated for ${siteUrl}`)
