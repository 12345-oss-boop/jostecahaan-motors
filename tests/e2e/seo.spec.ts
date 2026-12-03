import { execFileSync, spawn, type ChildProcess } from 'node:child_process'
import { mkdtempSync, readFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { expect, test, type Page } from '@playwright/test'
import { site } from '../../src/config/site'
import { photographedVehicles } from './routes'

/*
 * Search and link-preview metadata.
 *
 * - Raw HTML: what WhatsApp, Facebook, LinkedIn and X read (they do not run
 *   JavaScript), so it must carry the site-wide defaults and a working image.
 * - After JavaScript: each page shows its own title and description, with
 *   exactly one of each tag, and "noindex" only where intended.
 *
 * The tests build without SITE_URL, so no canonical link or og:url exists;
 * the last test builds once with SITE_URL to check the full addresses.
 */

const defaultTitle = `${site.shortName} | ${site.tagline}`
const siteUrlSet = Boolean(process.env.SITE_URL)

/** Page, expected title (without the " | Jostecahaan Motors" ending) and whether it is noindex. */
const pages: { route: string; title: string | null; noIndex: boolean }[] = [
  { route: '/', title: null, noIndex: false },
  { route: '/vehicles', title: 'Inventory', noIndex: false },
  { route: '/vehicles?condition=used', title: 'Used Cars', noIndex: false },
  { route: photographedVehicles.c200, title: '2018 Mercedes-Benz C200 Avantgarde', noIndex: true },
  { route: '/vehicles/does-not-exist', title: 'Page not found', noIndex: true },
  { route: '/about', title: 'About', noIndex: false },
  { route: '/sell-your-car', title: 'Sell Your Car', noIndex: false },
  { route: '/this-page-does-not-exist', title: 'Page not found', noIndex: true },
  { route: '/admin', title: 'Admin', noIndex: true },
]

const fullTitle = (title: string | null) => (title ? `${title} | ${site.shortName}` : defaultTitle)

/** All values of one meta tag in an HTML string. */
function metaValues(html: string, key: string): string[] {
  const pattern = new RegExp(`<meta\\s+(?:name|property)="${key}"\\s+content="([^"]*)"`, 'g')
  return [...html.matchAll(pattern)].map((match) => match[1]!)
}

test.describe('raw HTML (what link previews see)', () => {
  test.skip(({ isMobile }) => isMobile, 'the server response is the same for every device')

  for (const route of ['/', '/vehicles', photographedVehicles.prado]) {
    test(`site-wide defaults: ${route}`, async ({ request }) => {
      const html = await (await request.get(route)).text()
      expect(html.match(/<title>/g)).toHaveLength(1)
      expect(html).toContain(`<title>${defaultTitle}</title>`)
      expect(metaValues(html, 'description')).toEqual([site.description])
      expect(metaValues(html, 'og:type')).toEqual(['website'])
      expect(metaValues(html, 'og:site_name')).toEqual([site.shortName])
      expect(metaValues(html, 'og:title')).toEqual([defaultTitle])
      expect(metaValues(html, 'og:description')).toEqual([site.description])
      expect(metaValues(html, 'og:image')).toHaveLength(1)
      expect(metaValues(html, 'og:image:alt')[0]).toContain(site.slogan)
      expect(metaValues(html, 'twitter:card')).toEqual(['summary_large_image'])
      expect(metaValues(html, 'robots')).toEqual([])
      if (!siteUrlSet) {
        expect(metaValues(html, 'og:image')).toEqual(['/og-image.png'])
        expect(metaValues(html, 'og:url')).toEqual([])
        expect(html).not.toContain('rel="canonical"')
      }
    })
  }

  test('the sharing image loads and matches its declared size and type', async ({ request }) => {
    const html = await (await request.get('/')).text()
    const imageUrl = new URL(metaValues(html, 'og:image')[0]!, 'http://localhost')
    const response = await request.get(imageUrl.pathname)
    expect(response.status()).toBe(200)
    expect(response.headers()['content-type']).toBe(metaValues(html, 'og:image:type')[0])

    // PNG header: width and height are stored at bytes 16-23.
    const image = await response.body()
    expect(image.readUInt32BE(16)).toBe(Number(metaValues(html, 'og:image:width')[0]))
    expect(image.readUInt32BE(20)).toBe(Number(metaValues(html, 'og:image:height')[0]))

    // The interim image is the approved brand artwork, unchanged.
    expect(image.equals(readFileSync('brand/source/Jostecahaan-Primary-Dark.png'))).toBe(true)
  })
})

async function head(page: Page) {
  return page.evaluate(() => {
    const all = (selector: string) =>
      [...document.head.querySelectorAll(selector)].map(
        (el) => el.getAttribute('content') ?? el.getAttribute('href') ?? el.textContent ?? '',
      )
    return {
      title: document.title,
      titles: document.querySelectorAll('title').length,
      description: all('meta[name="description"]'),
      ogTitle: all('meta[property="og:title"]'),
      ogDescription: all('meta[property="og:description"]'),
      ogImage: all('meta[property="og:image"]'),
      robots: all('meta[name="robots"]'),
      canonical: all('link[rel="canonical"]'),
      ogUrl: all('meta[property="og:url"]'),
    }
  })
}

test.describe('after JavaScript runs', () => {
  for (const { route, title, noIndex } of pages) {
    test(`one set of page metadata: ${route}`, async ({ page }) => {
      await page.goto(route, { waitUntil: 'networkidle' })
      const tags = await head(page)
      expect(tags.titles, 'title tags').toBe(1)
      expect(tags.title).toBe(fullTitle(title))
      expect(tags.description, 'description tags').toHaveLength(1)
      expect(tags.description[0]!.length).toBeGreaterThan(40)
      expect(tags.ogTitle).toEqual([tags.title])
      expect(tags.ogDescription).toEqual(tags.description)
      expect(tags.ogImage).toHaveLength(1)
      expect(tags.robots).toEqual(noIndex ? ['noindex, nofollow'] : [])
      if (!siteUrlSet) {
        expect(tags.canonical).toEqual([])
        expect(tags.ogUrl).toEqual([])
      }
    })
  }

  test('vehicle pages describe the vehicle', async ({ page }) => {
    await page.goto(photographedVehicles.c200, { waitUntil: 'networkidle' })
    const { description } = await head(page)
    expect(description[0]).toMatch(/^2018 Mercedes-Benz C200 Avantgarde for sale in Nakuru — KSh /)
  })

  test('moving between pages updates the metadata and removes noindex', async ({ page }) => {
    await page.goto('/this-page-does-not-exist', { waitUntil: 'networkidle' })
    expect((await head(page)).robots).toEqual(['noindex, nofollow'])

    // A link inside the page (client-side navigation, no reload).
    await page.locator('a[href="/vehicles"]:visible').first().click()
    await expect(page).toHaveTitle(fullTitle('Inventory'))
    const tags = await head(page)
    expect(tags.robots).toEqual([])
    expect(tags.titles).toBe(1)
    expect(tags.description).toHaveLength(1)
  })
})

/*
 * Production-style build with SITE_URL set, served on its own port. Checks the
 * full web addresses, which address each page gives as its canonical link and
 * og:url, and that both stay correct while moving around the site.
 */
test.describe('with SITE_URL set', () => {
  test.describe.configure({ mode: 'serial' })
  test.skip(
    ({ isMobile }) => isMobile,
    'build output and address rules are the same for every device',
  )

  const origin = 'https://example.test'
  const port = 4175
  const base = `http://localhost:${port}`
  let outDir = ''
  let server: ChildProcess | undefined

  test.beforeAll(async ({ browserName: _browserName }, testInfo) => {
    if (testInfo.project.name !== 'desktop') return
    testInfo.setTimeout(90_000)
    outDir = mkdtempSync(join(tmpdir(), 'site-url-build-'))
    execFileSync(
      'npx',
      ['vite', 'build', '--outDir', outDir, '--emptyOutDir', '--logLevel', 'error'],
      {
        env: { ...process.env, SITE_URL: `${origin}/` },
      },
    )
    server = spawn(
      'npx',
      [
        'vite',
        'preview',
        '--outDir',
        outDir,
        '--port',
        String(port),
        '--strictPort',
        '--bypass-lock',
      ],
      { stdio: ['ignore', 'pipe', 'pipe'], detached: true },
    )
    let output = ''
    server.stdout?.on('data', (chunk: Buffer) => (output += chunk))
    server.stderr?.on('data', (chunk: Buffer) => (output += chunk))
    for (let attempt = 0; attempt < 100; attempt++) {
      try {
        if ((await fetch(base)).ok) return
      } catch {
        // not ready yet
      }
      await new Promise((resolve) => setTimeout(resolve, 200))
    }
    throw new Error(`The SITE_URL preview server did not start:\n${output}`)
  })

  test.afterAll(() => {
    if (server?.pid && server.exitCode === null) process.kill(-server.pid)
    if (outDir) rmSync(outDir, { recursive: true, force: true })
  })

  /** Checks og:url, the canonical link and robots for the page that is open now. */
  async function expectAddress(page: Page, path: string, noIndex = false) {
    await expect
      .poll(async () => (await head(page)).ogUrl, `og:url for ${path}`)
      .toEqual([`${origin}${path}`])
    const tags = await head(page)
    expect(tags.canonical, `canonical for ${path}`).toEqual(noIndex ? [] : [`${origin}${path}`])
    expect(tags.robots, `robots for ${path}`).toEqual(noIndex ? ['noindex, nofollow'] : [])
    expect(tags.titles).toBe(1)
    expect(tags.description).toHaveLength(1)
  }

  // The server sends the same index.html for every address, so it must not
  // name any one page: only the sharing image gets a full web address.
  for (const address of [
    '/',
    '/about',
    '/vehicles?condition=used',
    '/vehicles?make=Toyota&sort=price-asc&utm_source=whatsapp',
    photographedVehicles.c200,
    '/vehicles/does-not-exist',
    '/this-page-does-not-exist',
  ]) {
    test(`raw HTML has the full image address and no page address: ${address}`, async () => {
      const html = await (await fetch(base + address)).text()
      expect(metaValues(html, 'og:image')).toEqual([`${origin}/og-image.png`])
      expect(metaValues(html, 'og:url')).toEqual([])
      expect(metaValues(html, 'robots')).toEqual([])
      expect(html).not.toMatch(/rel="canonical"/)
      expect(html).not.toContain(origin + '/"')
    })
  }

  const addressRules: { visit: string; canonical: string; noIndex?: boolean }[] = [
    { visit: '/', canonical: '/' },
    { visit: '/?utm_source=whatsapp&fbclid=abc123', canonical: '/' },
    { visit: '/about?utm_campaign=launch', canonical: '/about' },
    { visit: '/vehicles', canonical: '/vehicles' },
    { visit: '/vehicles?make=Toyota&sort=price-asc', canonical: '/vehicles' },
    { visit: '/vehicles?condition=new', canonical: '/vehicles?condition=new' },
    { visit: '/vehicles?condition=used', canonical: '/vehicles?condition=used' },
    {
      visit: '/vehicles?sort=price-desc&condition=used&make=Toyota&model=Prado&fbclid=x',
      canonical: '/vehicles?condition=used',
    },
    { visit: '/vehicles?condition=classic', canonical: '/vehicles' },
    {
      visit: `${photographedVehicles.c200}?utm_source=whatsapp`,
      canonical: photographedVehicles.c200,
      noIndex: true,
    },
    {
      visit: '/this-page-does-not-exist?ref=abc',
      canonical: '/this-page-does-not-exist',
      noIndex: true,
    },
  ]

  for (const { visit, canonical, noIndex } of addressRules) {
    test(`address for ${visit}`, async ({ page }) => {
      await page.goto(base + visit, { waitUntil: 'networkidle' })
      await expectAddress(page, canonical, noIndex)
    })
  }

  test('addresses stay correct while moving around the site', async ({ page }) => {
    await page.goto(`${base}/about`, { waitUntil: 'networkidle' })
    await expectAddress(page, '/about')

    await page.locator('a[href="/vehicles"]:visible').first().click()
    await expectAddress(page, '/vehicles')

    // Filters change the address bar but not the canonical page, except New / Used.
    await page.locator('main select').first().selectOption('used')
    await expectAddress(page, '/vehicles?condition=used')
    await page.locator('main select').nth(1).selectOption('Toyota')
    await expect(page).toHaveURL(/make=Toyota/)
    await expectAddress(page, '/vehicles?condition=used')

    // Normal page -> noindex demo vehicle -> back -> forward.
    await page.locator('main article h3 a').first().click()
    await expectAddress(page, photographedVehicles.prado, true)
    await page.goBack()
    await expectAddress(page, '/vehicles?condition=used')
    await page.goForward()
    await expectAddress(page, photographedVehicles.prado, true)

    // Noindex -> noindex (another vehicle) -> normal page -> back to noindex.
    await page.goto(`${base}/vehicles/does-not-exist`, { waitUntil: 'networkidle' })
    await expectAddress(page, '/vehicles/does-not-exist', true)
    await page.locator('a[href="/vehicles"]:visible').first().click()
    await expectAddress(page, '/vehicles')
    await page.locator('main article h3 a').first().click()
    await expectAddress(page, photographedVehicles.prado, true)
    await page.locator('a[href="/contact"]:visible').first().click()
    await expectAddress(page, '/contact')
    await page.goBack()
    await expectAddress(page, photographedVehicles.prado, true)
  })

  test('while a vehicle page loads, its address never falls back to the home page', async ({
    page,
  }) => {
    await page.goto(`${base}/vehicles`, { waitUntil: 'networkidle' })
    // Record og:url and the canonical link after every change to the page head.
    await page.evaluate(() => {
      const log: {
        ogUrl: string | null
        canonical: string | null
        robots: number
        canonicals: number
        ogUrls: number
      }[] = []
      ;(window as unknown as { addressLog: typeof log }).addressLog = log
      new MutationObserver(() =>
        log.push({
          ogUrl: document.querySelector('meta[property="og:url"]')?.getAttribute('content') ?? null,
          canonical: document.querySelector('link[rel="canonical"]')?.getAttribute('href') ?? null,
          robots: document.querySelectorAll('meta[name="robots"]').length,
          canonicals: document.querySelectorAll('link[rel="canonical"]').length,
          ogUrls: document.querySelectorAll('meta[property="og:url"]').length,
        }),
      ).observe(document.head, { subtree: true, childList: true, attributes: true })
    })

    await page.locator('main article h3 a').first().click()
    await expectAddress(page, photographedVehicles.prado, true)
    await page.locator('a[href="/vehicles"]:visible').first().click()
    await expectAddress(page, '/vehicles')

    const log = await page.evaluate(
      () =>
        (
          window as unknown as {
            addressLog: {
              ogUrl: string | null
              canonical: string | null
              robots: number
              canonicals: number
              ogUrls: number
            }[]
          }
        ).addressLog,
    )
    expect(log.length).toBeGreaterThan(0)
    for (const entry of log) {
      expect(entry.ogUrl).not.toBe(`${origin}/`)
      // Whenever the canonical link is present it matches og:url.
      if (entry.canonical !== null) expect(entry.canonical).toBe(entry.ogUrl)
      // Never duplicates, and a noindex page never has a canonical link.
      expect(entry.ogUrls).toBe(1)
      expect(entry.canonicals).toBeLessThanOrEqual(1)
      expect(entry.robots).toBeLessThanOrEqual(1)
      if (entry.robots) expect(entry.canonicals).toBe(0)
    }
  })
})
