import { expect, test, type Locator, type Page } from '@playwright/test'
import { photographedVehicles, publicRoutes } from './routes'

/*
 * WhatsApp buttons: every link opens a chat with the confirmed business
 * number, in a new tab, with a correctly encoded pre-filled message.
 *
 * The expected wording is written out here on purpose (not imported from the
 * app), so an accidental change to a customer-facing message fails a test.
 */

const chatAddress = 'https://wa.me/254115401635'
const greeting = 'Hello JOSTECAHAAN MOTORS! 👋'
const generalGreeting = [
  greeting,
  "I'm interested in learning more about your vehicles and services.",
  'Driven by Excellence. Defined by Trust.',
].join('\n')

const message = (...lines: string[]) => [greeting, ...lines].join('\n')

/**
 * Checks one link's address and returns its pre-filled message:
 * the confirmed number, only a `text` parameter, and exactly the encoding
 * the browser expects (decoding and re-encoding gives the same address).
 */
function messageOf(href: string | null): string {
  expect(href, 'WhatsApp link').not.toBeNull()
  const [address = '', query = ''] = (href as string).split('?')
  expect(address, 'WhatsApp number').toBe(chatAddress)
  const params = new URLSearchParams(query)
  expect([...params.keys()], 'link parameters').toEqual(['text'])
  const text = params.get('text') ?? ''
  expect(query, 'message encoding').toBe(`text=${encodeURIComponent(text)}`)
  return text
}

async function linkMessage(link: Locator): Promise<string> {
  await expect(link).toHaveAttribute('target', '_blank')
  await expect(link).toHaveAttribute('rel', 'noopener noreferrer')
  return messageOf(await link.getAttribute('href'))
}

const allWhatsAppLinks = (scope: Page | Locator) => scope.locator('a[href*="wa.me"]')

async function open(page: Page, route: string) {
  await page.goto(route, { waitUntil: 'networkidle' })
}

test.describe('every WhatsApp link', () => {
  for (const route of publicRoutes) {
    test(`uses the business number and a correctly encoded message: ${route}`, async ({ page }) => {
      await open(page, route)
      const links = await allWhatsAppLinks(page).all()
      expect(links.length).toBeGreaterThan(0)
      for (const link of links) {
        const text = await linkMessage(link)
        expect(text.startsWith(`${greeting}\n`), `message starts with the greeting: ${text}`).toBe(
          true,
        )
      }
    })
  }

  test('no other WhatsApp address or number is used anywhere', async ({ page }) => {
    for (const route of publicRoutes) {
      await open(page, route)
      const hrefs = await page
        .locator('a[href*="whatsapp" i], a[href*="wa.me"]')
        .evaluateAll((links) => links.map((a) => a.getAttribute('href') ?? ''))
      for (const href of hrefs) expect(href.startsWith(`${chatAddress}?`), href).toBe(true)
    }
  })
})

test.describe('general chat buttons use the standard greeting', () => {
  test('floating button, header, phone menu and footer', async ({ page, isMobile }) => {
    await open(page, '/about')

    const floating = page.getByRole('link', { name: 'Chat with us on WhatsApp' })
    expect(await linkMessage(floating)).toBe(generalGreeting)

    const footer = page.locator('footer').getByRole('link', { name: 'WhatsApp enquiries' })
    expect(await linkMessage(footer)).toBe(generalGreeting)

    if (isMobile) {
      await page.getByRole('button', { name: 'Open menu' }).click()
      const menu = page.getByRole('link', { name: 'Chat on WhatsApp' })
      await expect(menu).toBeVisible()
      expect(await linkMessage(menu)).toBe(generalGreeting)
    } else {
      const header = page.locator('header').getByRole('link', { name: 'WhatsApp', exact: true })
      await expect(header).toBeVisible()
      expect(await linkMessage(header)).toBe(generalGreeting)
    }
  })

  test('Contact page', async ({ page }) => {
    await open(page, '/contact')
    const button = page.locator('main').getByRole('link', { name: 'Enquire on WhatsApp' })
    await expect(button).toHaveCount(1)
    expect(await linkMessage(button)).toBe(generalGreeting)
  })

  test('the floating button is replaced by the vehicle enquiry on vehicle pages', async ({
    page,
  }) => {
    await open(page, photographedVehicles.c200)
    await expect(page.getByRole('link', { name: 'Chat with us on WhatsApp' })).toHaveCount(0)
  })
})

test.describe('vehicle enquiries name the vehicle', () => {
  test('available vehicle: availability and a viewing', async ({ page, isMobile, baseURL }) => {
    await open(page, photographedVehicles.c200)
    const expected = message(
      "I'm interested in the 2018 Mercedes-Benz C200 Avantgarde (KSh 4,650,000).",
      'Is it still available, and when could I arrange a viewing?',
      '',
      `${baseURL}${photographedVehicles.c200}`,
    )

    // The button beside the price, plus the sticky bar on phones.
    const buttons = page.locator('main').getByRole('link', { name: 'Enquire on WhatsApp' })
    await expect(buttons).toHaveCount(isMobile ? 2 : 1)
    for (const button of await buttons.all()) {
      const text = await linkMessage(button)
      expect(text).toBe(expected)
      for (const detail of ['2018', 'Mercedes-Benz', 'C200', 'available', 'viewing']) {
        expect(text).toContain(detail)
      }
    }
  })

  test('sold vehicle: asks about similar vehicles instead', async ({ page, isMobile, baseURL }) => {
    const route = '/vehicles/2017-bmw-x5-xdrive30d'
    await open(page, route)
    const expected = message(
      'I saw the 2017 BMW X5 xDrive30d on your website (marked as sold). Do you have anything similar available?',
      '',
      `${baseURL}${route}`,
    )

    const beside = page.locator('main').getByRole('link', { name: 'Enquire on WhatsApp' })
    expect(await linkMessage(beside)).toBe(expected)
    if (isMobile) {
      const sticky = page.getByRole('link', { name: 'Ask about similar' })
      expect(await linkMessage(sticky)).toBe(expected)
    }
  })
})

test.describe('section enquiries keep their own message', () => {
  const cases = [
    {
      route: '/',
      name: 'Enquire on WhatsApp',
      text: message("I'm looking for a vehicle."),
    },
    {
      route: '/about',
      name: 'Enquire on WhatsApp',
      text: message("I'd like to arrange a viewing."),
    },
    {
      route: '/brands',
      name: 'Enquire on WhatsApp',
      text: message('Which car brands do you currently have available?'),
    },
    {
      route: '/reviews',
      name: 'Share your review',
      text: message("I'd like to share a review of my experience."),
    },
    {
      route: '/vehicles?make=NoSuchMake',
      name: 'Enquire on WhatsApp',
      text: message("I'm looking for a vehicle and couldn't find it on your website."),
    },
    {
      route: '/vehicles?condition=new&make=NoSuchMake',
      name: 'Enquire on WhatsApp',
      text: message("I'm looking for a new vehicle and couldn't find it on your website."),
    },
    {
      route: '/vehicles?condition=used&make=NoSuchMake',
      name: 'Enquire on WhatsApp',
      text: message("I'm looking for a used vehicle and couldn't find it on your website."),
    },
  ]

  for (const { route, name, text } of cases) {
    test(`${route}: "${name}"`, async ({ page }) => {
      await open(page, route)
      const buttons = page.locator('main').getByRole('link', { name, exact: true })
      const messages = await Promise.all((await buttons.all()).map((b) => linkMessage(b)))
      expect(messages).toContain(text)
    })
  }

  test('the reviews button says what it does', async ({ page }) => {
    await open(page, '/reviews')
    const review = page.locator('main').getByRole('link', { name: 'Share your review' })
    await expect(review).toHaveCount(1)
    await expect(
      page.locator('main').getByRole('link', { name: 'Enquire on WhatsApp' }),
    ).toHaveCount(0)
  })
})

test('Sell Your Car sends the vehicle details on WhatsApp', async ({ page }) => {
  await open(page, '/sell-your-car')
  await page.getByText('Sell directly to us', { exact: true }).click()
  await page.getByLabel('Full name').fill('Test Customer')
  await page.getByLabel('Phone number').fill('0712 345 678')
  await page.getByLabel('Make', { exact: true }).fill('Toyota')
  await page.getByLabel('Model', { exact: true }).fill('Land Cruiser Prado')
  await page.getByLabel('Year').fill('2019')
  await page.getByLabel('Mileage (km)').fill('68,000')
  await page.getByLabel('Transmission').selectOption('Automatic')
  await page.getByLabel('Fuel type').selectOption('Diesel')
  await page.getByLabel('Asking price (KSh)').fill('4,500,000')
  await page.getByRole('checkbox').check()
  await page.getByRole('button', { name: 'Continue' }).click()

  const send = page.getByRole('link', { name: 'Send on WhatsApp' })
  await expect(send).toBeVisible()
  expect(await linkMessage(send)).toBe(
    message(
      'I would like to sell my vehicle.',
      '',
      'Option: Sell directly to us',
      'Vehicle: 2019 Toyota Land Cruiser Prado',
      'Mileage: 68,000 km',
      'Transmission: Automatic',
      'Fuel: Diesel',
      'Asking price: KSh 4,500,000',
      '',
      'Name: Test Customer',
      'Phone: +254712345678',
      '',
      'I will attach photos of the vehicle in this chat.',
      'I understand that sending these details does not guarantee acceptance, purchase or a consignment agreement.',
    ),
  )
})
