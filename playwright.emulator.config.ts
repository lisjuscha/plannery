import { defineConfig, devices } from '@playwright/test'

/**
 * E2E against the Firebase Emulator Suite. The dev server runs with
 * VITE_FB_EMULATOR=1 so the app talks to the local Auth + Firestore emulators
 * (started by `firebase emulators:exec`, see the test:e2e:emulator script).
 */
export default defineConfig({
  testDir: './e2e-emulator',
  timeout: 60_000,
  forbidOnly: !!process.env.CI,
  retries: 0,
  reporter: process.env.CI ? 'line' : 'list',
  use: {
    baseURL: 'http://localhost:4174/plannery/',
    trace: 'on-first-retry',
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
  webServer: {
    command: 'VITE_FB_EMULATOR=1 npm run dev -- --port 4174 --strictPort',
    url: 'http://localhost:4174/plannery/',
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
    env: { VITE_FB_EMULATOR: '1' },
  },
})
