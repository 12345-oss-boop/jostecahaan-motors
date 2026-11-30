/**
 * Business details in one place. Update them here and every page follows.
 * (The street address is still to be supplied by the client.)
 */
export const site = {
  name: 'JOSTECAHAAN MOTORS',
  shortName: 'Jostecahaan Motors',
  tagline: 'Premium vehicles, Nakuru',
  /** Approved brand slogan. */
  slogan: 'Driven by Excellence. Defined by Trust.',
  description:
    'JOSTECAHAAN MOTORS is a premium car dealership in Nakuru, Kenya, offering carefully selected vehicles with transparent pricing in Kenyan Shillings.',
  location: {
    city: 'Nakuru',
    country: 'Kenya',
    /** To be supplied by the client. */
    streetAddress: null as string | null,
  },
  /** Approved business hours. */
  openingHours: [
    { days: 'Monday – Friday', hours: '8:00 AM – 6:00 PM' },
    { days: 'Saturday', hours: '8:00 AM – 5:00 PM' },
    { days: 'Sunday', hours: 'Closed' },
    { days: 'Public holidays', hours: 'By appointment' },
  ],
  contact: {
    /** International format, digits only, as required by WhatsApp links. */
    whatsapp: '254115401635',
    /** Phone number for the "Call" button (E.164 format). */
    phone: '+254115401635',
    phoneDisplay: '+254 115 401 635',
    /** Official business email (also used for privacy requests). */
    email: 'info@jostecahaanmotors.co.ke',
  },
  /**
   * Official social accounts. Paste each verified profile URL in place of
   * `null` (e.g. 'https://www.facebook.com/...'); until then the footer shows
   * the account name without a link.
   */
  social: {
    facebook: { accountName: 'Jostecahaan Motors', url: null as string | null },
    instagram: { accountName: 'Jostecahaan Motors', url: null as string | null },
  },
  builtBy: { name: 'NovaPixel Labs' },
} as const
