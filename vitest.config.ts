import path from 'node:path'
import { defineConfig } from 'vitest/config'

export default defineConfig({
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src')
    }
  },
  test: {
    environment: 'jsdom',
    setupFiles: [ './src/test/setup.tsx' ],
    css: true,
    coverage: {
      provider: 'v8',
      reporter: [ 'text', 'html' ],
      include: [ 'src/**/*.{ts,tsx}' ],
      exclude: [
        'src/**/*.d.ts',
        'src/type/**',
        'src/components/index.ts',
        'src/test/**'
      ]
    }
  }
})
