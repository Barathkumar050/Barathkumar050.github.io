import { portfolioUrl, resumeFileBase } from '@/lib/resume-content'
import { buildResumeDocx } from '@/lib/resume-docx'

// Built once at build time so the file also exists on static hosts (GitHub Pages).
export const dynamic = 'force-static'

export async function GET() {
  const buffer = await buildResumeDocx(portfolioUrl)

  return new Response(new Uint8Array(buffer), {
    headers: {
      'Content-Type': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'Content-Disposition': `attachment; filename="${resumeFileBase}.docx"`,
      'Cache-Control': 'public, max-age=0, s-maxage=3600, stale-while-revalidate=86400',
    },
  })
}
