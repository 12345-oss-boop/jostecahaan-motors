import { site } from '@/config/site'
import { whatsappMessages } from '@/config/whatsappMessages'

/**
 * Builds a wa.me link that opens a WhatsApp chat with the dealership, with
 * the message already typed. Without a message, it uses the standard general
 * greeting (see src/config/whatsappMessages.ts).
 */
export function whatsappLink(message: string = whatsappMessages.general): string {
  return `https://wa.me/${site.contact.whatsapp}?text=${encodeURIComponent(message)}`
}

export function phoneLink(): string {
  return `tel:${site.contact.phone}`
}

/** mailto: link to the business email, with an optional subject line. */
export function emailLink(subject?: string): string {
  const base = `mailto:${site.contact.email}`
  return subject ? `${base}?subject=${encodeURIComponent(subject)}` : base
}
