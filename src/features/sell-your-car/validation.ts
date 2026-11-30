import { fuelTypes, transmissions } from '@/features/vehicles/types'
import { saleOptions, type SellFormValues, type SellRequest } from '@/features/sell-your-car/types'

/*
 * Validation for the Sell Your Car form. Written without dependencies so the
 * same rules can be reused by the server-side endpoint planned for Step 3
 * (never trust browser validation alone).
 */

export const photoRules = {
  maxCount: 12,
  maxBytes: 10 * 1024 * 1024,
  /** Common phone-camera formats. */
  accept: ['image/jpeg', 'image/png', 'image/webp', 'image/heic', 'image/heif'],
} as const

export type SellFormErrors = Partial<Record<keyof SellFormValues | 'photos', string>>

const currentYear = new Date().getFullYear()

/** Accepts 07…, 01…, 7…, +2547…, 2547… (spaces/dashes allowed). Returns +254XXXXXXXXX or null. */
export function normaliseKenyanPhone(input: string): string | null {
  const digits = input.replace(/[\s\-().]/g, '')
  const match = /^(?:\+?254|0)?([17]\d{8})$/.exec(digits)
  return match ? `+254${match[1]}` : null
}

/** "1,250,000" or "1 250 000" -> 1250000; null if not a whole number. */
function parseWholeNumber(input: string): number | null {
  const cleaned = input.replace(/[\s,]/g, '')
  if (!/^\d+$/.test(cleaned)) return null
  const value = Number(cleaned)
  return Number.isSafeInteger(value) ? value : null
}

function text(value: string, max: number): string {
  return value.trim().replace(/\s+/g, ' ').slice(0, max)
}

export function validateSellForm(
  values: SellFormValues,
  photos: File[],
): { errors: SellFormErrors; request: SellRequest | null } {
  const errors: SellFormErrors = {}

  if (!saleOptions.some((o) => o.value === values.saleOption))
    errors.saleOption = 'Choose how you would like to sell your vehicle.'

  const name = text(values.name, 80)
  if (name.length < 2) errors.name = 'Enter your name.'

  const phone = normaliseKenyanPhone(values.phone)
  if (!phone) errors.phone = 'Enter a Kenyan phone number, for example 0712 345 678.'

  const email = values.email.trim()
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
    errors.email = 'Enter a valid email address, or leave this empty.'

  const make = text(values.make, 40)
  if (!make) errors.make = 'Enter the make, for example Toyota.'
  const model = text(values.model, 60)
  if (!model) errors.model = 'Enter the model, for example Land Cruiser Prado.'

  const year = parseWholeNumber(values.year)
  if (year === null || year < 1980 || year > currentYear + 1)
    errors.year = `Enter a year between 1980 and ${currentYear + 1}.`

  const mileageKm = parseWholeNumber(values.mileageKm)
  if (mileageKm === null || mileageKm > 2_000_000)
    errors.mileageKm = 'Enter the mileage in kilometres, for example 68,000.'

  if (!transmissions.includes(values.transmission as never))
    errors.transmission = 'Choose the transmission.'
  if (!fuelTypes.includes(values.fuelType as never)) errors.fuelType = 'Choose the fuel type.'

  const askingPriceKsh = parseWholeNumber(values.askingPriceKsh)
  if (askingPriceKsh === null || askingPriceKsh < 10_000)
    errors.askingPriceKsh = 'Enter your asking price in Kenyan Shillings, for example 4,500,000.'

  const description = values.description.trim().slice(0, 1500)

  if (photos.length > photoRules.maxCount)
    errors.photos = `Choose up to ${photoRules.maxCount} photos.`
  else if (photos.some((f) => !(photoRules.accept as readonly string[]).includes(f.type)))
    errors.photos = 'Photos must be JPEG, PNG, WebP or HEIC images.'
  else if (photos.some((f) => f.size > photoRules.maxBytes))
    errors.photos = 'Each photo must be 10 MB or smaller.'

  if (!values.acceptedTerms)
    errors.acceptedTerms = 'Please confirm you have read and understood the terms above.'

  if (Object.keys(errors).length > 0) return { errors, request: null }

  return {
    errors,
    request: {
      saleOption: values.saleOption as SellRequest['saleOption'],
      name,
      phone: phone as string,
      email: email || null,
      make,
      model,
      year: year as number,
      mileageKm: mileageKm as number,
      transmission: values.transmission as SellRequest['transmission'],
      fuelType: values.fuelType as SellRequest['fuelType'],
      askingPriceKsh: askingPriceKsh as number,
      description: description || null,
    },
  }
}
