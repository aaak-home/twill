import { defineConfig } from 'tsdown'

export default defineConfig({
  entry: {
    index: 'src/index.ts',
    charts: 'src/charts/index.ts',
    nuqs: 'src/nuqs/index.ts',
    factory: 'src/factory/index.ts',
    practice: 'src/practice/index.ts',
  },
  format: 'esm',
  platform: 'browser',
  target: 'es2022',
  dts: true,
  sourcemap: true,
  // Every entry holds interactive components, so React Server Components apps can import them.
  banner: { js: "'use client';" },
})
