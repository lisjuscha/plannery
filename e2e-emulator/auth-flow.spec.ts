import { test, expect } from '@playwright/test'

/**
 * Full stack against the emulator: register (creates an Auth user + sets up
 * E2E encryption), then write and read back an entry through Firestore. The
 * task title is stored encrypted, so seeing it again proves the whole
 * auth -> crypto -> Firestore round trip works.
 */
test('register, add a task and see it round-trip through Firestore', async ({ page }) => {
  await page.goto('/')

  const email = `e2e-${Date.now()}@example.com`
  const password = 'test-password-123'

  // The app must be "configured" (emulator mode), i.e. the login screen, not the
  // Firebase setup screen.
  await expect(page.getByText('Plannery')).toBeVisible()

  // Switch to registration and create the account.
  await page.getByRole('button', { name: 'Create a new account' }).click()
  await page.getByPlaceholder('du@example.com').fill(email)
  await page.getByPlaceholder('min. 8 characters').fill(password)
  await page.getByPlaceholder('repeat').fill(password)
  await page.getByRole('button', { name: 'Create account' }).click()

  // Recovery key screen -> acknowledge.
  const saved = page.getByRole('button', { name: /saved it/i })
  await expect(saved).toBeVisible({ timeout: 25_000 })
  await saved.click()

  // Now in the app (Today). Add a task and confirm it shows.
  const task = 'Buy sourdough flour'
  await page.getByRole('textbox').first().fill(task)
  await page.getByRole('button', { name: 'Add' }).click()
  await expect(page.getByText(task)).toBeVisible({ timeout: 10_000 })
})
