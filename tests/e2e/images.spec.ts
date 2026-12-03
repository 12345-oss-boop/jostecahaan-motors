import {
  devices,
  expect,
  test,
  type Browser,
  type BrowserContextOptions,
  type Page,
} from '@playwright/test'
import { photographedVehicles } from './routes'

/*
 * Vehicle photos: the browser downloads the smallest copy that still looks
 * sharp, the `sizes` hints match the real layout, only the photo at the top of
 * the page is fetched straight away, and the full-screen viewer always shows
 * the full-size original.
 *
 * These tests create their own devices, so they run once (in the desktop project).
 */
test.skip(({ isMobile }) => isMobile, 'the device list below already covers phones')

type Copy = 'thumbs' | 'medium' | 'original'

/** Which copy an image URL points to. */
function copyOf(url: string): Copy {
  if (url.includes('/thumbs/')) return 'thumbs'
  if (url.includes('/medium/')) return 'medium'
  return 'original'
}

const desktop = { viewport: { width: 1366, height: 850 } }
const profiles: {
  name: string
  options: BrowserContextOptions
  card: Copy
  gallery: Copy
}[] = [
  {
    name: 'desktop 1x',
    options: { ...desktop, deviceScaleFactor: 1 },
    card: 'thumbs',
    gallery: 'medium',
  },
  {
    name: 'desktop 2x',
    options: { ...desktop, deviceScaleFactor: 2 },
    card: 'medium',
    gallery: 'original',
  },
  { name: 'Pixel 7', options: devices['Pixel 7'], card: 'original', gallery: 'original' },
]

async function open(browser: Browser, options: BrowserContextOptions, route: string) {
  const context = await browser.newContext(options)
  const page = await context.newPage()
  await page.goto(route, { waitUntil: 'networkidle' })
  return { context, page }
}

const photo = (page: Page, selector: string) => page.locator(`${selector} img[srcset]`).first()

for (const { name, options, card, gallery } of profiles) {
  test(`${name}: picks the right photo size`, async ({ browser }) => {
    const list = await open(browser, options, '/vehicles')
    const cardSrc = await photo(list.page, 'main article').evaluate(
      (img) => (img as HTMLImageElement).currentSrc,
    )
    expect(copyOf(cardSrc), 'inventory card').toBe(card)
    await list.context.close()

    const detail = await open(browser, options, photographedVehicles.c200)
    const gallerySrc = await photo(
      detail.page,
      'main section[aria-roledescription="carousel"]',
    ).evaluate((img) => (img as HTMLImageElement).currentSrc)
    expect(copyOf(gallerySrc), 'vehicle page photo').toBe(gallery)
    await detail.context.close()
  })
}

for (const width of [375, 700, 1100, 1366, 1920]) {
  test(`sizes hints match the layout at ${width}px wide`, async ({ browser }) => {
    for (const route of ['/vehicles', photographedVehicles.c200]) {
      const { context, page } = await open(browser, { viewport: { width, height: 900 } }, route)
      const results = await page.$$eval('img[sizes]', (images: HTMLImageElement[]) =>
        images.map((img) => {
          // Turn the `sizes` list into pixels the same way the browser does.
          let hint = 0
          for (const entry of img.sizes.split(/,(?![^(]*\))/).map((s) => s.trim())) {
            const match = entry.match(/^(\([^)]*\))\s+(.+)$/)
            const [query, length] = match ? [match[1]!, match[2]!] : [null, entry]
            if (query && !matchMedia(query).matches) continue
            const probe = document.createElement('div')
            probe.style.width = length
            document.body.append(probe)
            hint = probe.getBoundingClientRect().width
            probe.remove()
            break
          }
          return { hint, shown: img.getBoundingClientRect().width }
        }),
      )
      expect(results.length).toBeGreaterThan(0)
      for (const { hint, shown } of results) {
        // The hint may include the 1 px card border on each side, never less than shown.
        expect(hint, `${route}: sizes hint vs shown width`).toBeGreaterThanOrEqual(shown - 0.5)
        expect(hint - shown, `${route}: sizes hint vs shown width`).toBeLessThanOrEqual(4)
      }
      await context.close()
    }
  })
}

/** "loading/fetchpriority" for every card photo on the page, e.g. "eager/high". */
const cardLoading = (page: Page) =>
  page
    .locator('main article img')
    .evaluateAll((imgs) =>
      imgs.map(
        (i) => `${(i as HTMLImageElement).loading}/${i.getAttribute('fetchpriority') ?? '-'}`,
      ),
    )

test('only the photo at the top of the page loads straight away', async ({ browser }) => {
  const options = devices['Pixel 7']

  // Inventory: only the first card is fetched immediately, with high priority.
  const list = await open(browser, options, '/vehicles')
  expect(await cardLoading(list.page)).toEqual(['eager/high', 'lazy/-'])
  await list.context.close()

  // Home page cards sit below the hero: all lazy, none prioritised.
  const home = await open(browser, options, '/')
  const homeCards = await cardLoading(home.page)
  expect(homeCards.length).toBeGreaterThan(0)
  expect(
    homeCards.every((value) => value === 'lazy/-'),
    'home page cards',
  ).toBe(true)
  await home.context.close()

  const detail = await open(browser, options, photographedVehicles.c200)
  const main = photo(detail.page, 'main section[aria-roledescription="carousel"]')
  await expect(main).toHaveAttribute('loading', 'eager')
  await expect(main).toHaveAttribute('fetchpriority', 'high')
  await expect(main).toHaveAttribute('width', '1600')
  await expect(main).toHaveAttribute('height', '975')
  // "You may also like" cards further down wait, and only one photo is high priority.
  const similarCards = await cardLoading(detail.page)
  expect(similarCards.length).toBeGreaterThan(0)
  expect(similarCards.every((value) => value === 'lazy/-')).toBe(true)
  expect(await detail.page.locator('img[fetchpriority="high"]').count()).toBe(1)
  await detail.context.close()
})

test('the full-screen viewer shows the full-size original', async ({ browser }) => {
  const { context, page } = await open(
    browser,
    { ...desktop, deviceScaleFactor: 1 },
    photographedVehicles.c200,
  )
  await page.getByRole('button', { name: 'View photos full screen' }).click()
  const viewer = page.locator('dialog[open] img')
  await expect(viewer).toBeVisible()
  const src = await viewer.evaluate((img) => (img as HTMLImageElement).currentSrc)
  expect(src).toMatch(/\/2018-mercedes-benz-c200-avantgarde\/01-front-three-quarter\.webp$/)
  await expect
    .poll(() => viewer.evaluate((img) => (img as HTMLImageElement).naturalWidth))
    .toBe(1600)
  await context.close()
})
