import { portfolioUrl, resumeFileBase } from '@/lib/resume-content'
import { renderResumePdf } from '@/lib/resume-pdf'

// Rendered once at build time so the file also exists on static hosts (GitHub Pages).
// Download vs. open-in-tab is decided by the link's `download` attribute, not a query string.
export const dynamic = 'force-static'

export async function GET() {
  const buffer = await renderResumePdf(portfolioUrl)

  return new Response(new Uint8Array(buffer), {
    headers: {
      'Content-Type': 'application/pdf',
      'Content-Disposition': `inline; filename="${resumeFileBase}.pdf"`,
      'Cache-Control': 'public, max-age=0, s-maxage=3600, stale-while-revalidate=86400',
    },
  })
}
