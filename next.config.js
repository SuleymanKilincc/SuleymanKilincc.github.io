/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // Netlify sets CONTEXT only while building. Pages regenerated later (the home page
  // revalidates daily) run without it, so the value is baked into the code here.
  env: {
    BUILD_CONTEXT: process.env.CONTEXT ?? '',
  },
  images: {
    // Project screenshots are served from their own GitHub repositories
    remotePatterns: [{ protocol: 'https', hostname: 'raw.githubusercontent.com', pathname: '/SuleymanKilincc/**' }],
  },
}

module.exports = nextConfig
