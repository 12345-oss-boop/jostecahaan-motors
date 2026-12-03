import { AxeBuilder } from '@axe-core/playwright'
import { expect, test } from '@playwright/test'
import { allRoutes } from './routes'

/*
 * Automated accessibility check (axe-core) on every page, desktop and phone.
 * Any violation fails the test and is listed with the elements affected.
 */
for (const route of allRoutes) {
  test(`no accessibility violations: ${route}`, async ({ page }) => {
    await page.goto(route, { waitUntil: 'networkidle' })
    const { violations } = await new AxeBuilder({ page }).analyze()
    const summary = violations.map(
      (v) => `${v.impact}: ${v.id} (${v.nodes.map((n) => n.target.join(' ')).join(', ')})`,
    )
    expect(summary).toEqual([])
  })
}

test('/vehicles heading outline has no skipped levels', async ({ page }) => {
  await page.goto('/vehicles', { waitUntil: 'networkidle' })
  const levels = await page.$$eval('main :is(h1, h2, h3, h4, h5, h6)', (headings) =>
    headings.map((h) => Number(h.tagName.slice(1))),
  )
  expect(levels[0]).toBe(1)
  for (let i = 1; i < levels.length; i++) {
    expect(levels[i]! - levels[i - 1]!, `heading ${i + 1} skips a level`).toBeLessThanOrEqual(1)
  }
})
