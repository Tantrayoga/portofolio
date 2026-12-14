/**
 * The site's public origin, with no domain hardcoded.
 *
 * 1. NEXT_PUBLIC_SITE_URL, if set (e.g. once there is a custom domain).
 * 2. On Vercel, the project's production URL, which Vercel injects at build
 *    time as VERCEL_PROJECT_PRODUCTION_URL (a hostname, no scheme).
 * 3. Locally, http://localhost:3000.
 *
 * Used for metadataBase, the sitemap and robots.txt. Server-only.
 */
export const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ??
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : "http://localhost:3000");
