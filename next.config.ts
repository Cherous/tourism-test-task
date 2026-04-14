import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  /* config options here */
  output: 'export',
  reactCompiler: true,
  images: {
    unoptimized: true,
    remotePatterns: [
      new URL('https://flagcdn.com/**'),
      new URL('https://newimg.otpusk.com/**')
    ]
  }
}

export default nextConfig
