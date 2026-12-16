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
  },
})
