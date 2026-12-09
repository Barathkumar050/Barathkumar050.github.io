const DEFAULT_SITE_URL = 'https://barathportfolio-mauve.vercel.app'

/** Sub-path the site is served from, e.g. "/repo-name" on a GitHub Pages project site. Empty at a domain root. */
export const basePath = (process.env.NEXT_PUBLIC_BASE_PATH ?? '').replace(/\/$/, '')

/** Public address of this deployment, without a trailing slash. Set by the GitHub Pages workflow. */
export const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || DEFAULT_SITE_URL).replace(/\/$/, '')

export const siteOrigin = new URL(siteUrl).origin

/** "https://www.example.com/path/" -> "example.com/path" for compact display. */
export const siteLabel = siteUrl.replace(/^https?:\/\//, '').replace(/^www\./, '')

/**
 * Prefixes a root-relative path with the base path. Needed for plain <a>, metadata and
 * unoptimized image URLs, which Next.js does not prefix on its own (next/link does).
 */
export function asset(path: string) {
  return `${basePath}${path}`
}
