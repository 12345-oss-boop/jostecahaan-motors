import { site } from '@/config/site'

/** Builds a wa.me link that opens WhatsApp with an optional pre-filled message. */
export function whatsappLink(message?: string): string {
  const base = `https://wa.me/${site.contact.whatsapp}`
  return message ? `${base}?text=${encodeURIComponent(message)}` : base
}

export function phoneLink(): string {
  return `tel:${site.contact.phone}`
}

/** mailto: link to the business email, with an optional subject line. */
export function emailLink(subject?: string): string {
  const base = `mailto:${site.contact.email}`
  return subject ? `${base}?subject=${encodeURIComponent(subject)}` : base
}
