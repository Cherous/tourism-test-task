import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  /* config options here */
  reactCompiler: true,
  images: {
    remotePatterns: [
      new URL('https://flagcdn.com/**'),
      new URL('https://newimg.otpusk.com/**')
    ]
  }
}

export default nextConfig
