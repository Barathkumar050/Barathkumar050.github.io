import { resolveSiteUrl, resumeFileBase } from '@/lib/resume-content'
import { renderResumePdf } from '@/lib/resume-pdf'

export async function GET(request: Request) {
  const buffer = await renderResumePdf(resolveSiteUrl(request.headers))
  const download = new URL(request.url).searchParams.has('download')

  return new Response(new Uint8Array(buffer), {
    headers: {
      'Content-Type': 'application/pdf',
      'Content-Disposition': `${download ? 'attachment' : 'inline'}; filename="${resumeFileBase}.pdf"`,
      'Cache-Control': 'public, max-age=0, s-maxage=3600, stale-while-revalidate=86400',
    },
  })
}
