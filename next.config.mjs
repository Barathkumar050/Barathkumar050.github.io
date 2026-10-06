// CAPACITOR_BUILD=1 produces a fully static export in ./out for the Android
// shell. Static exports cannot set response headers, so those only apply to
// the hosted web build.
const isCapacitorBuild = process.env.CAPACITOR_BUILD === '1'

const securityHeaders = [
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'Strict-Transport-Security', value: 'max-age=63072000' },
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
]

/** @type {import('next').NextConfig} */
const nextConfig = {
  typescript: {
    ignoreBuildErrors: true,
  },
  images: {
    unoptimized: true,
  },
  ...(isCapacitorBuild
    ? { output: 'export', trailingSlash: true }
    : {
        async headers() {
          return [{ source: '/:path*', headers: securityHeaders }]
        },
      }),
}

export default nextConfig
