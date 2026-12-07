import { whatsappMessage } from '@/config/whatsappMessages'
import { saleOptions, type SellRequest } from '@/features/sell-your-car/types'
import { whatsappLink } from '@/lib/contact'
import { formatKSh, formatMileage } from '@/lib/format'

/*
 * How Sell Your Car submissions are delivered.
 *
 * TODAY ("whatsapp"): nothing is stored or uploaded by the website. The
 * customer's details are turned into a WhatsApp message that THEY send to the
 * dealership, and they attach their photos in that chat (the form shows which
 * photos to send, see photoChecklist.ts; it has no photo picker).
 *
 * LATER ("server", Step 3+): the request and photos go to a server-side
 * endpoint (a Supabase Edge Function) that re-validates the data, checks a
 * bot-protection token and rate limits, stores photos in a PRIVATE storage
 * bucket and writes the row using server-side credentials. The browser never
 * writes to the database directly and never holds admin credentials. See
 * docs/sell-your-car-integration.md. The Privacy Policy must be updated
 * before switching.
 */
export const submissionMode: 'whatsapp' | 'server' = 'whatsapp'

export function buildSellMessage(request: SellRequest): string {
  const option = saleOptions.find((o) => o.value === request.saleOption)?.label ?? ''
  const lines = [
    'I would like to sell my vehicle.',
    '',
    `Option: ${option}`,
    `Vehicle: ${request.year} ${request.make} ${request.model}`,
    `Mileage: ${formatMileage(request.mileageKm)}`,
    `Transmission: ${request.transmission}`,
    `Fuel: ${request.fuelType}`,
    `Asking price: ${formatKSh(request.askingPriceKsh)}`,
    request.description ? `Description: ${request.description}` : null,
    '',
    `Name: ${request.name}`,
    `Phone: ${request.phone}`,
    request.email ? `Email: ${request.email}` : null,
    '',
    'I will attach photos of the vehicle in this chat.',
    'I understand that sending these details does not guarantee acceptance, purchase or a consignment agreement.',
  ]
  return whatsappMessage(...lines.filter((line) => line !== null))
}

export type SubmitResult = { mode: 'whatsapp'; url: string }

/** Single entry point the form calls, so switching to a server later is a one-file change. */
export async function submitSellRequest(request: SellRequest): Promise<SubmitResult> {
  return { mode: 'whatsapp', url: whatsappLink(buildSellMessage(request)) }
}
