import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vitest/config'
import { preloadFonts } from './build/preloadFonts.ts'
import { structuredData } from './build/structuredData.ts'

// User site (khaledx5.github.io) is served from the domain root.
export default defineConfig({
  base: '/',
  plugins: [react(), tailwindcss(), preloadFonts(), structuredData()],
  test: {
    environment: 'jsdom',
    setupFiles: ['./src/test/setup.ts'],
    include: ['src/**/*.test.{ts,tsx}', 'build/**/*.test.ts'],
    restoreMocks: true,
    coverage: {
      provider: 'v8',
      include: ['src/**/*.{ts,tsx}', 'build/**/*.ts'],
      exclude: [
        '**/*.test.{ts,tsx}',
        'src/test/**',
        // Entry points and build scripts: they only wire things up, and e2e tests run them.
        'src/main.tsx',
        'src/entry-server.tsx',
        'build/prerender.ts',
        'build/readmeScreenshots.ts',
        'build/socialImages.ts',
        'build/visualInDocker.ts',
      ],
      reporter: ['text-summary', 'html'],
      thresholds: { lines: 80, functions: 80, branches: 80, statements: 80 },
    },
  },
})
