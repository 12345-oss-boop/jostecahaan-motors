import { expect, test, type Page } from '@playwright/test'
import { photographedVehicles } from './routes'

/*
 * Layout stability. Pages must not jump while they load, and the fallback
 * fonts must take up the same space as the web fonts they stand in for.
 */

/** Total layout shift (CLS-style sum) recorded from the start of page load. */
async function layoutShift(page: Page, route: string): Promise<number> {
  await page.addInitScript(() => {
    const w = window as unknown as { layoutShiftTotal: number }
    w.layoutShiftTotal = 0
    new PerformanceObserver((list) => {
      for (const entry of list.getEntries() as (PerformanceEntry & {
        value: number
        hadRecentInput: boolean
      })[]) {
        if (!entry.hadRecentInput) w.layoutShiftTotal += entry.value
      }
    }).observe({ type: 'layout-shift', buffered: true })
  })
  await page.goto(route, { waitUntil: 'networkidle' })
  await page.waitForTimeout(500)
  return page.evaluate(() => (window as unknown as { layoutShiftTotal: number }).layoutShiftTotal)
}

for (const route of ['/', '/vehicles', photographedVehicles.prado, '/about', '/sell-your-car']) {
  test(`no layout shift while loading: ${route}`, async ({ page }) => {
    expect(await layoutShift(page, route)).toBeLessThan(0.01)
  })
}

test('fallback fonts keep the hero text the same size and position', async ({
  browser,
}, testInfo) => {
  const measure = async (blockFonts: boolean) => {
    const context = await browser.newContext({ ...testInfo.project.use, reducedMotion: 'reduce' })
    const page = await context.newPage()
    if (blockFonts) await page.route(/\.woff2?$/, (route) => route.abort())
    await page.goto('/', { waitUntil: 'networkidle' })
    const box = await page.locator('main section .max-w-2xl').boundingBox()
    await context.close()
    return box
  }
  const withFallback = await measure(true)
  const withWebFonts = await measure(false)
  expect(withFallback).not.toBeNull()
  expect(Math.abs(withFallback!.y - withWebFonts!.y)).toBeLessThanOrEqual(2)
  expect(Math.abs(withFallback!.height - withWebFonts!.height)).toBeLessThanOrEqual(2)
})
