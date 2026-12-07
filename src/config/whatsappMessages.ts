import { site } from '@/config/site'
import type { VehicleCategory } from '@/features/vehicles/types'

/*
 * Every pre-filled WhatsApp message, in one place, so the wording stays
 * consistent. Each message starts with the same greeting and uses the
 * official dealership name (site.name). Links are built by whatsappLink()
 * in src/lib/contact.ts, which also encodes the text for the web address.
 *
 * Messages about a specific vehicle or a Sell Your Car submission need its
 * details, so they are built in src/features/vehicles/enquiry.ts and
 * src/features/sell-your-car/submit.ts, starting with the same greeting.
 */

/** First line of every message. */
export const whatsappGreeting = `Hello ${site.name}! 👋`

/** Builds a message: the greeting, then each line on its own row ('' = blank row). */
export function whatsappMessage(...lines: string[]): string {
  return [whatsappGreeting, ...lines].join('\n')
}

/** Article for the inventory's "couldn't find it" message. */
const vehicleKind: Record<VehicleCategory | 'any', string> = {
  new: 'a new vehicle',
  used: 'a used vehicle',
  any: 'a vehicle',
}

export const whatsappMessages = {
  /**
   * General "chat with us" buttons: floating button, header, phone menu,
   * footer and the Contact page. Used whenever no other message is given.
   */
  general: whatsappMessage(
    "I'm interested in learning more about your vehicles and services.",
    site.slogan,
  ),
  /** Home page, final call to action. */
  findVehicle: whatsappMessage("I'm looking for a vehicle."),
  /** About page, "Visit us" section. */
  arrangeViewing: whatsappMessage("I'd like to arrange a viewing."),
  /** Brands section while no brands are listed. */
  brands: whatsappMessage('Which car brands do you currently have available?'),
  /** Reviews section while no reviews are published. */
  shareReview: whatsappMessage("I'd like to share a review of my experience."),
  /** Inventory page when no vehicles match the chosen filters. */
  vehicleNotFound: (category: VehicleCategory | null) =>
    whatsappMessage(
      `I'm looking for ${vehicleKind[category ?? 'any']} and couldn't find it on your website.`,
    ),
}
