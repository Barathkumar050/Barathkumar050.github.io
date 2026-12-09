const securityHeaders = [
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'Strict-Transport-Security', value: 'max-age=63072000' },
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
]

// Set by .github/workflows/deploy-pages.yml. GitHub Pages serves static files only,
// so that build is a static export; everywhere else the app runs as a normal Next.js server.
const isGitHubPages = process.env.GITHUB_PAGES === 'true'

/** @type {import('next').NextConfig} */
const nextConfig = {
  typescript: {
    ignoreBuildErrors: true,
  },
  images: {
    unoptimized: true,
  },
  ...(isGitHubPages
    ? {
        output: 'export',
        trailingSlash: true,
        basePath: (process.env.NEXT_PUBLIC_BASE_PATH ?? '').replace(/\/$/, ''),
      }
    : {
        // GitHub Pages cannot send custom response headers, so these only apply off Pages.
        async headers() {
          return [{ source: '/:path*', headers: securityHeaders }]
        },
      }),
}

export default nextConfig
