import { resolveSiteUrl, resumeFileBase } from '@/lib/resume-content'
import { buildResumeDocx } from '@/lib/resume-docx'

export async function GET(request: Request) {
  const buffer = await buildResumeDocx(resolveSiteUrl(request.headers))

  return new Response(new Uint8Array(buffer), {
    headers: {
      'Content-Type': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'Content-Disposition': `attachment; filename="${resumeFileBase}.docx"`,
      'Cache-Control': 'public, max-age=0, s-maxage=3600, stale-while-revalidate=86400',
    },
  })
}
