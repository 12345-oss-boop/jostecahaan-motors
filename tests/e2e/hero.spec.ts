import { devices, expect, test, type BrowserContextOptions } from '@playwright/test'

/*
 * Phase A behaviour of the home page hero: the background video downloads only
 * on large screens with a mouse or trackpad, and never for visitors who ask for
 * reduced motion or reduced data. Everyone else gets the right still poster.
 *
 * These tests create their own devices, so they run once (in the desktop project).
 */
test.skip(({ isMobile }) => isMobile, 'the device list above already covers phones')

const desktop: BrowserContextOptions = { viewport: { width: 1366, height: 850 } }

const cases: { name: string; options: BrowserContextOptions; video: boolean; poster: string }[] = [
  { name: 'iPhone SE', options: devices['iPhone SE'], video: false, poster: 'mobile' },
  { name: 'Pixel 7', options: devices['Pixel 7'], video: false, poster: 'mobile' },
  {
    name: 'Pixel 7 landscape',
    options: devices['Pixel 7 landscape'],
    video: false,
    poster: 'wide',
  },
  { name: 'iPad Mini', options: devices['iPad Mini'], video: false, poster: 'wide' },
  {
    name: 'iPad Pro 11 landscape',
    options: devices['iPad Pro 11 landscape'],
    video: false,
    poster: 'wide',
  },
  {
    name: 'Desktop 1023px',
    options: { viewport: { width: 1023, height: 768 } },
    video: false,
    poster: 'wide',
  },
  { name: 'Desktop 1366px', options: desktop, video: true, poster: 'wide' },
  {
    name: 'Desktop reduced motion',
    options: { ...desktop, reducedMotion: 'reduce' },
    video: false,
    poster: 'wide',
  },
]

for (const { name, options, video, poster } of cases) {
  test(`hero on ${name}: ${video ? 'plays video' : 'poster only'}`, async ({ browser }) => {
    const context = await browser.newContext(options)
    const page = await context.newPage()
    const requested: string[] = []
    page.on('request', (request) => requested.push(request.url()))

    await page.goto('/', { waitUntil: 'networkidle' })

    const videoRequested = requested.some((url) => url.endsWith('/jostecahaan-hero.mp4'))
    expect(videoRequested, 'video downloaded').toBe(video)
    await expect(page.locator('main video')).toHaveCount(video ? 1 : 0)

    const posterFile =
      poster === 'mobile' ? 'jostecahaan-hero-poster-mobile.webp' : 'jostecahaan-hero-poster.webp'
    const currentPoster = await page
      .locator('main picture img')
      .evaluate((img) => (img as HTMLImageElement).currentSrc)
    expect(currentPoster).toContain(posterFile)
    expect(
      requested.some((url) => url.endsWith('.jpg')),
      'JPEG fallback downloaded',
    ).toBe(false)

    if (video) {
      await expect
        .poll(() => page.locator('main video').evaluate((v) => (v as HTMLVideoElement).currentTime))
        .toBeGreaterThan(0)
      expect(await page.locator('main video').evaluate((v) => (v as HTMLVideoElement).muted)).toBe(
        true,
      )
    }
    await context.close()
  })
}

test('hero with Data Saver on: poster only', async ({ browser }) => {
  const context = await browser.newContext(desktop)
  await context.addInitScript(() => {
    Object.defineProperty(navigator, 'connection', {
      value: Object.assign(new EventTarget(), { saveData: true }),
    })
  })
  const page = await context.newPage()
  await page.goto('/', { waitUntil: 'networkidle' })
  await expect(page.locator('main video')).toHaveCount(0)
  await context.close()
})

test('hero video follows window size changes', async ({ browser }) => {
  const context = await browser.newContext(desktop)
  const page = await context.newPage()
  await page.goto('/', { waitUntil: 'networkidle' })
  await expect(page.locator('main video')).toHaveCount(1)
  await page.setViewportSize({ width: 800, height: 850 })
  await expect(page.locator('main video')).toHaveCount(0)
  await page.setViewportSize({ width: 1366, height: 850 })
  await expect(page.locator('main video')).toHaveCount(1)
  await context.close()
})
