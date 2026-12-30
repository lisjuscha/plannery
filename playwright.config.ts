import { defineConfig, devices } from '@playwright/test'

/**
 * E2E smoke tests. The dev server is served under the GitHub Pages base path
 * (`/plannery/`), so the baseURL includes it. Without a Firebase config the app
 * boots into the setup screen; that is still a real end-to-end boot of the shell.
 */
export default defineConfig({
  testDir: './e2e',
  timeout: 30_000,
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? 'line' : 'list',
  use: {
    baseURL: 'http://localhost:4173/plannery/',
    trace: 'on-first-retry',
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
  webServer: {
    command: 'npm run dev -- --port 4173 --strictPort',
    url: 'http://localhost:4173/plannery/',
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
  },
})
