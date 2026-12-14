import type { NextConfig } from "next";

/*
  Deployed on Vercel (Hobby plan), which runs Next.js natively: no output
  mode or adapter is needed. Every page is prerendered at build time.

  No domain is hardcoded. On Vercel, the site URL comes from
  NEXT_PUBLIC_SITE_URL if set, otherwise from Vercel's own production URL
  (see lib/site-url.ts).
*/
const nextConfig: NextConfig = {};

export default nextConfig;
