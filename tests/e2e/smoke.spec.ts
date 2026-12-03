import { expect, test } from '@playwright/test'
import { allRoutes } from './routes'

/*
 * Every page loads cleanly: no JavaScript errors, no console errors or
 * warnings, no failed requests, no broken images and no sideways scrolling.
 */
for (const route of allRoutes) {
  test(`loads cleanly: ${route}`, async ({ page }) => {
    const problems: string[] = []
    page.on('pageerror', (error) => problems.push(`page error: ${error.message}`))
    page.on('console', (message) => {
      if (message.type() === 'error' || message.type() === 'warning') {
        problems.push(`console ${message.type()}: ${message.text()}`)
      }
    })
    page.on('response', (response) => {
      if (response.status() >= 400) problems.push(`HTTP ${response.status()}: ${response.url()}`)
    })
    page.on('requestfailed', (request) => {
      // The browser may cancel the hero video download when it is not needed.
      if (!request.url().endsWith('.mp4')) problems.push(`request failed: ${request.url()}`)
    })

    await page.goto(route, { waitUntil: 'networkidle' })

    await expect(page.locator('main')).toHaveCount(1)
    await expect(page.locator('h1')).toHaveCount(1)

    const brokenImages = await page.$$eval(
      'img',
      (images) => images.filter((img) => img.complete && img.naturalWidth === 0).length,
    )
    expect(brokenImages, 'broken images').toBe(0)

    const overflows = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth,
    )
    expect(overflows, 'page scrolls sideways').toBe(false)

    expect(problems).toEqual([])
  })
}
