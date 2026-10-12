/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  images: {
    // Project screenshots are served from their own GitHub repositories
    remotePatterns: [{ protocol: 'https', hostname: 'raw.githubusercontent.com', pathname: '/SuleymanKilincc/**' }],
  },
}

module.exports = nextConfig
