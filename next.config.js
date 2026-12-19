// What the pages are allowed to load. The site pulls nothing from other places in the browser
// except the Cloudflare analytics script, so almost everything is limited to its own address.
// 'unsafe-inline' for scripts is needed for the small inline scripts Next.js writes into every
// page (and the theme script in app/layout.tsx); a per-page nonce would make every page dynamic.
const policy = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline' https://static.cloudflareinsights.com",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self' data:",
  "connect-src 'self' https://cloudflareinsights.com",
  "worker-src 'self' blob:",
  "manifest-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
].join('; ')

// Start with 'Content-Security-Policy-Report-Only' to see what would break without breaking it,
// then switch to 'Content-Security-Policy' once the browser console shows no violations.
const POLICY_HEADER = 'Content-Security-Policy-Report-Only'

const securityHeaders = [
  { key: POLICY_HEADER, value: policy },
  { key: 'X-Frame-Options', value: 'DENY' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=(), payment=(), usb=()' },
  { key: 'Cross-Origin-Opener-Policy', value: 'same-origin' },
  { key: 'X-Content-Type-Options', value: 'nosniff' },
]

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  async headers() {
    return [{ source: '/:path*', headers: securityHeaders }]
  },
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
