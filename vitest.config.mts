import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vitest/config'

const rootDir = fileURLToPath(new URL('.', import.meta.url))

export default defineConfig({
  plugins: [
    {
      name: 'contentlayer-generated-fallback',
      resolveId(id) {
        if (id === 'contentlayer/generated') return '\0contentlayer/generated'
      },
      load(id) {
        if (id === '\0contentlayer/generated') {
          return 'export const allBlogs = []; export const allAuthors = []; export const allStructuredInterviews = []'
        }
      },
    },
  ],
  resolve: {
    alias: {
      '@': rootDir,
      app: `${rootDir}/app`,
      css: `${rootDir}/css`,
    },
  },
  oxc: {
    jsx: {
      runtime: 'automatic',
    },
  },
  test: {
    environment: 'jsdom',
    setupFiles: ['./vitest.setup.ts'],
    include: ['**/*.{test,spec}.{js,jsx,ts,tsx}'],
    exclude: ['node_modules', 'out', '.next', '.contentlayer'],
    coverage: {
      provider: 'v8',
      exclude: [
        '**/*.test.{js,jsx,ts,tsx}',
        '**/*.spec.{js,jsx,ts,tsx}',
        '**/__tests__/**',
        '**/*.d.ts',
        '**/*.config.{js,mjs,ts,mts}',
        '**/.contentlayer/**',
      ],
      reporter: ['text', 'lcov', 'html'],
    },
  },
})
