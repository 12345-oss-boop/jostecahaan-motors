import { expect, test, type Page } from '@playwright/test'

/*
 * Sell Your Car: the form collects the vehicle and customer details, explains
 * which photos to send, and opens WhatsApp with the details written out.
 * The website never uploads photos, so the form has no photo picker; the
 * customer attaches photos in the WhatsApp chat.
 *
 * The expected wording is written out here on purpose, so an accidental
 * change to what customers read fails a test.
 */

const checklist = [
  'Exterior: front, rear and both sides, with the whole vehicle in view.',
  'Interior: front seats, rear seats and the cabin.',
  'Dashboard: with the ignition on, so the mileage is clearly readable.',
  'Engine bay: with the bonnet open, in good light.',
]

const checklistSummary =
  'Attach photos in the same chat: the exterior (front, rear and both sides), the interior, the dashboard showing the mileage, and the engine bay. The website does not upload them for you.'

async function open(page: Page) {
  await page.goto('/sell-your-car', { waitUntil: 'networkidle' })
}

/** Fills every field; without `optional`, skips the optional email and description. */
async function fillCompleteForm(page: Page, { optional = true } = {}) {
  await page.getByText('Offer on consignment', { exact: true }).click()
  await page.getByLabel('Full name').fill('Test Customer')
  await page.getByLabel('Phone number').fill('0712 345 678')
  if (optional) await page.getByLabel('Email').fill('test.customer@example.com')
  await page.getByLabel('Make', { exact: true }).fill('Toyota')
  await page.getByLabel('Model', { exact: true }).fill('Harrier')
  await page.getByLabel('Year').fill('2020')
  await page.getByLabel('Mileage (km)').fill('45000')
  await page.getByLabel('Transmission').selectOption('Automatic')
  await page.getByLabel('Fuel type').selectOption('Petrol')
  await page.getByLabel('Asking price (KSh)').fill('3800000')
  if (optional) await page.getByLabel('Description').fill('One owner, full service history.')
  await page.getByRole('checkbox').check()
}

const decodedMessage = async (page: Page) =>
  new URL(
    (await page.getByRole('link', { name: 'Send on WhatsApp' }).getAttribute('href')) ?? '',
  ).searchParams.get('text')

test.describe('photos', () => {
  test('the form has no photo picker, previews or remove buttons', async ({ page }) => {
    await open(page)
    await expect(page.locator('input[type="file"]')).toHaveCount(0)
    await expect(page.getByText('Choose photos')).toHaveCount(0)
    await expect(page.getByRole('list', { name: 'Selected photos' })).toHaveCount(0)
    await expect(page.getByRole('button', { name: /Remove photo/ })).toHaveCount(0)
    await expect(page.locator('main img[src^="blob:"]')).toHaveCount(0)
  })

  test('the checklist lists the four photo groups, in order', async ({ page }) => {
    await open(page)
    const section = page.getByRole('region', { name: 'Photographs' })
    await expect(section).toBeVisible()
    await expect(section.getByText('Photos to send in WhatsApp')).toBeVisible()

    const items = section.getByRole('listitem')
    await expect(items).toHaveText(checklist)
    for (const detail of ['front', 'rear', 'both sides', 'seats', 'cabin', 'mileage', 'bonnet']) {
      await expect(section.getByRole('list')).toContainText(detail)
    }
    await expect(section).toContainText(
      'Tips: Take photos in daylight, with the vehicle clean. Include close-ups of any scratches, dents or damage. This helps us give you an accurate assessment.',
    )
  })

  test('it explains that photos are attached in WhatsApp, not uploaded', async ({ page }) => {
    await open(page)
    const section = page.getByRole('region', { name: 'Photographs' })
    await expect(section).toContainText(
      'This website does not upload photos. After you press Continue, WhatsApp opens with your vehicle details already written. Send that message, then attach these photos in the same chat:',
    )
    // "How it works", beside the form (the floating WhatsApp button is another, outside <main>).
    await expect(page.getByRole('main').getByRole('complementary')).toContainText(
      'Send the details to us on WhatsApp and attach your photos.',
    )
  })

  test('the checklist fits the screen: one column on phones, two on wider screens', async ({
    page,
    isMobile,
  }) => {
    await open(page)
    const items = page.getByRole('region', { name: 'Photographs' }).getByRole('listitem')
    const [first, second] = await Promise.all([
      items.nth(0).boundingBox(),
      items.nth(1).boundingBox(),
    ])
    expect(first && second).toBeTruthy()
    // Side by side shares a row; stacked puts the second item lower down.
    const sameRow = Math.abs(first!.y - second!.y) < 1
    expect(sameRow).toBe(!isMobile)
    const viewport = page.viewportSize()!
    for (const box of [first!, second!]) {
      expect(box.x + box.width).toBeLessThanOrEqual(viewport.width)
    }
  })

  test('the final screen repeats which photos to attach', async ({ page }) => {
    await open(page)
    await fillCompleteForm(page)
    await page.getByRole('button', { name: 'Continue' }).click()
    await expect(page.getByRole('heading', { name: 'Send your details on WhatsApp' })).toBeVisible()
    await expect(page.getByRole('listitem').filter({ hasText: 'Attach photos' })).toHaveText(
      checklistSummary,
    )
  })
})

test.describe('form', () => {
  test('an empty form shows every required field and focuses the first', async ({ page }) => {
    await open(page)
    await page.getByRole('button', { name: 'Continue' }).click()

    await expect(page.getByRole('alert')).toHaveText('Please check the 11 highlighted fields.')
    for (const message of [
      'Choose how you would like to sell your vehicle.',
      'Enter your name.',
      'Enter a Kenyan phone number, for example 0712 345 678.',
      'Enter the make, for example Toyota.',
      'Enter the model, for example Land Cruiser Prado.',
      'Enter the mileage in kilometres, for example 68,000.',
      'Choose the transmission.',
      'Choose the fuel type.',
      'Enter your asking price in Kenyan Shillings, for example 4,500,000.',
      'Please confirm you have read and understood the terms above.',
    ]) {
      await expect(page.getByText(message, { exact: true })).toBeVisible()
    }
    await expect(page.getByText(/^Enter a year between 1980 and \d{4}\.$/)).toBeVisible()
    await expect(page.getByLabel('Sell directly to us')).toBeFocused()
    // Optional fields are never flagged.
    await expect(page.getByLabel('Email')).not.toHaveAttribute('aria-invalid', 'true')
    await expect(page.getByLabel('Description')).not.toHaveAttribute('aria-invalid', 'true')
  })

  test('invalid details are rejected with a clear message', async ({ page }) => {
    await open(page)
    await fillCompleteForm(page)
    await page.getByLabel('Phone number').fill('12345')
    await page.getByLabel('Email').fill('not-an-email')
    await page.getByLabel('Year').fill('1975')
    await page.getByLabel('Asking price (KSh)').fill('5000')
    await page.getByRole('button', { name: 'Continue' }).click()

    await expect(page.getByRole('alert')).toHaveText('Please check the 4 highlighted fields.')
    await expect(page.getByLabel('Phone number')).toHaveAttribute('aria-invalid', 'true')
    await expect(page.getByLabel('Email')).toHaveAttribute('aria-invalid', 'true')
    await expect(page.getByLabel('Year')).toHaveAttribute('aria-invalid', 'true')
    await expect(page.getByLabel('Asking price (KSh)')).toHaveAttribute('aria-invalid', 'true')
    await expect(page.getByLabel('Phone number')).toBeFocused()
    await expect(page.getByRole('link', { name: 'Send on WhatsApp' })).toHaveCount(0)
  })

  test('all eleven details reach the WhatsApp message', async ({ page }) => {
    await open(page)
    await fillCompleteForm(page)
    await page.getByRole('button', { name: 'Continue' }).click()

    const send = page.getByRole('link', { name: 'Send on WhatsApp' })
    await expect(send).toHaveAttribute('href', /^https:\/\/wa\.me\/254115401635\?text=/)
    expect(await decodedMessage(page)).toBe(
      [
        'Hello JOSTECAHAAN MOTORS! 👋',
        'I would like to sell my vehicle.',
        '',
        'Option: Offer on consignment',
        'Vehicle: 2020 Toyota Harrier',
        'Mileage: 45,000 km',
        'Transmission: Automatic',
        'Fuel: Petrol',
        'Asking price: KSh 3,800,000',
        'Description: One owner, full service history.',
        '',
        'Name: Test Customer',
        'Phone: +254712345678',
        'Email: test.customer@example.com',
        '',
        'I will attach photos of the vehicle in this chat.',
        'I understand that sending these details does not guarantee acceptance, purchase or a consignment agreement.',
      ].join('\n'),
    )
  })

  // Where the final screen lands depends on how far down the page the form
  // was, so both a full and a shorter form are checked.
  for (const optional of [true, false]) {
    test(`the final screen appears below the sticky header, with focus on it (${optional ? 'all fields' : 'required fields only'})`, async ({
      page,
    }) => {
      await open(page)
      await fillCompleteForm(page, { optional })
      await page.getByRole('button', { name: 'Continue' }).click()

      // The box that holds the final screen (the heading's parent) receives focus.
      const box = page.getByRole('heading', { name: 'Send your details on WhatsApp' }).locator('..')
      await expect(box).toBeFocused()

      // Its top edge sits clear of the sticky header, with comfortable spacing,
      // and the page really scrolled to it (it is not left far down the page).
      const [header, final] = await Promise.all([
        page.getByRole('banner').boundingBox(),
        box.boundingBox(),
      ])
      const gap = final!.y - (header!.y + header!.height)
      expect(gap, 'space between the header and the final screen').toBeGreaterThanOrEqual(16)
      expect(gap, 'space between the header and the final screen').toBeLessThanOrEqual(64)
      await expect(page.getByText('Almost done')).toBeInViewport()

      // Keyboard users continue straight to the WhatsApp button.
      await page.keyboard.press('Tab')
      await expect(page.getByRole('link', { name: 'Send on WhatsApp' })).toBeFocused()
    })
  }

  test('Edit details returns to the form with everything still filled in', async ({ page }) => {
    await open(page)
    await fillCompleteForm(page)
    await page.getByRole('button', { name: 'Continue' }).click()
    await page.getByRole('button', { name: 'Edit details' }).click()

    await expect(page.getByLabel('Offer on consignment')).toBeChecked()
    await expect(page.getByLabel('Full name')).toHaveValue('Test Customer')
    await expect(page.getByLabel('Phone number')).toHaveValue('0712 345 678')
    await expect(page.getByLabel('Email')).toHaveValue('test.customer@example.com')
    await expect(page.getByLabel('Make', { exact: true })).toHaveValue('Toyota')
    await expect(page.getByLabel('Model', { exact: true })).toHaveValue('Harrier')
    await expect(page.getByLabel('Year')).toHaveValue('2020')
    await expect(page.getByLabel('Mileage (km)')).toHaveValue('45000')
    await expect(page.getByLabel('Transmission')).toHaveValue('Automatic')
    await expect(page.getByLabel('Fuel type')).toHaveValue('Petrol')
    await expect(page.getByLabel('Asking price (KSh)')).toHaveValue('3800000')
    await expect(page.getByLabel('Description')).toHaveValue('One owner, full service history.')
    await expect(page.getByRole('checkbox')).toBeChecked()

    // A change made after editing reaches the new message.
    await page.getByLabel('Asking price (KSh)').fill('3,650,000')
    await page.getByRole('button', { name: 'Continue' }).click()
    expect(await decodedMessage(page)).toContain('Asking price: KSh 3,650,000')
  })
})
