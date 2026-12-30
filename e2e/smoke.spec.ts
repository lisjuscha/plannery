import { test, expect } from '@playwright/test'

test('boots and renders the Plannery shell', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByText('Plannery').first()).toBeVisible()
})

test('shows an initial gate screen (Firebase setup or login)', async ({ page }) => {
  await page.goto('/')
  // No Firebase config in CI -> setup screen; with config -> login (email / master password).
  await expect(page.locator('#root')).toContainText(/Firebase|E-?Mail|Email|Master/i)
})
