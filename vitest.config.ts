import { storybookTest } from '@storybook/addon-vitest/vitest-plugin'
import { playwright } from '@vitest/browser-playwright'
import { defineConfig } from 'vitest/config'

import viteConfig from './vite.config.ts'

const storyTests = (theme: 'dark' | 'light') => ({
  plugins: [...(viteConfig.plugins ?? []), storybookTest({ configDir: '.storybook' })],
  test: {
    name: theme,
    env: { VITE_TWILL_THEME: theme },
    browser: {
      enabled: true,
      headless: true,
      provider: playwright(),
      instances: [{ browser: 'chromium' as const }],
    },
  },
})

/**
 * Runs every story in Chromium, once per theme: it must render, pass its play function and have no
 * a11y errors, contrast included.
 */
export default defineConfig({
  test: { projects: [storyTests('dark'), storyTests('light')] },
})
