/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // The whole site is built to plain files (the `out` folder), so any static host can serve it.
  output: 'export',
  // Which build this is, fixed at build time (analytics only counts real visits, see app/layout.tsx).
  // Netlify sets CONTEXT; Cloudflare sets the branch name, and `main` is the live site.
  env: {
    BUILD_CONTEXT:
      process.env.CONTEXT ??
      (process.env.WORKERS_CI_BRANCH === 'main' || process.env.CF_PAGES_BRANCH === 'main' ? 'production' : ''),
  },
  images: {
    // No image server in a static site; the one remote picture is served as it is.
    unoptimized: true,
    // Project screenshots are served from their own GitHub repositories
    remotePatterns: [{ protocol: 'https', hostname: 'raw.githubusercontent.com', pathname: '/SuleymanKilincc/**' }],
  },
}

module.exports = nextConfig
