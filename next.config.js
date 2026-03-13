/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  swcMinify: true,
  // Important for Vercel
  images: {
    unoptimized: true
  },
  // Ensure trailing slashes don't cause issues
  trailingSlash: false,
  // Disable x-powered-by header
  poweredByHeader: false
}

module.exports = nextConfig