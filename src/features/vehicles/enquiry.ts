import { routes } from '@/config/routes'
import { whatsappMessage } from '@/config/whatsappMessages'
import { vehicleTitle, type Vehicle } from '@/features/vehicles/types'
import { formatKSh } from '@/lib/format'

/**
 * Pre-filled WhatsApp message for a specific vehicle. Always names the
 * year, make and model (and trim, if any) so the dealership knows exactly
 * which car is meant, and ends with the page link.
 */
export function vehicleEnquiryMessage(vehicle: Vehicle, origin = window.location.origin): string {
  const title = vehicleTitle(vehicle)
  const link = `${origin}${routes.vehicle(vehicle.slug)}`

  if (vehicle.status === 'sold') {
    return whatsappMessage(
      `I saw the ${title} on your website (marked as sold). Do you have anything similar available?`,
      '',
      link,
    )
  }

  return whatsappMessage(
    `I'm interested in the ${title} (${formatKSh(vehicle.priceKsh)}).`,
    'Is it still available, and when could I arrange a viewing?',
    '',
    link,
  )
}
