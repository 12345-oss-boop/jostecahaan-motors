import { expect, test } from '@playwright/test'

/* Keyboard and motion preferences. */

test('Escape closes the mobile menu and returns focus to the menu button', async ({
  page,
  isMobile,
}) => {
  test.skip(!isMobile, 'the menu button only appears on small screens')
  await page.goto('/about')
  const toggle = page.getByRole('button', { name: 'Open menu' })
  await toggle.click()
  await expect(page.locator('#mobile-menu')).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(page.locator('#mobile-menu')).toHaveCount(0)
  await expect(page.getByRole('button', { name: 'Open menu' })).toBeFocused()
})

test('reduced motion makes transitions and animations instant', async ({ browser }, testInfo) => {
  const timing = async (reducedMotion: 'reduce' | 'no-preference') => {
    const context = await browser.newContext({ ...testInfo.project.use, reducedMotion })
    const page = await context.newPage()
    await page.goto('/vehicles')
    const result = await page
      .locator('main article')
      .first()
      .evaluate((el) => getComputedStyle(el).transitionDuration)
    await context.close()
    return result
  }
  expect(await timing('no-preference')).toBe('0.3s')
  expect(parseFloat(await timing('reduce'))).toBeLessThan(0.001)
})

test('the header logo name matches its visible text (for voice control)', async ({ page }) => {
  await page.goto('/')
  const logo = page.locator('header a').first()
  await expect(logo).toHaveAccessibleName('JOSTECAHAAN MOTORS (home)')
  const text = await logo.evaluate((el) => (el.textContent ?? '').replace(/\s+/g, ' ').trim())
  expect(text).toBe('JOSTECAHAAN MOTORS')
})
