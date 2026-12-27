import type { NextConfig } from 'next'

const config: NextConfig = {
  env: { NEXT_PUBLIC_OFFLINE_VERSION: Date.now().toString(36) },
  trailingSlash: true,
  devIndicators: false,
}

export default config
