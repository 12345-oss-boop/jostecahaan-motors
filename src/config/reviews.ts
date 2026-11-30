/**
 * Customer reviews shown in the Reviews section and on /reviews.
 *
 * Add ONLY genuine reviews, with the customer's permission, copied word for
 * word (spelling fixes aside). Record where each one came from so it can be
 * verified later. Do not add star ratings unless the customer gave one.
 *
 * Example:
 *   {
 *     name: 'First name or initials',
 *     quote: 'Exactly what the customer wrote.',
 *     date: '2026-12-01',
 *     source: 'Google',
 *     vehicle: '2019 Toyota Prado',   // optional
 *     location: 'Nakuru',             // optional
 *     rating: 5,                      // optional, only if the customer gave it
 *   },
 *
 * While this list is empty the site shows an honest empty state.
 */
export type Review = {
  name: string
  quote: string
  /** ISO date the review was given, e.g. "2026-12-01". */
  date: string
  source: 'Google' | 'Facebook' | 'Instagram' | 'WhatsApp' | 'In person' | 'Other'
  vehicle?: string
  location?: string
  /** 1–5, only when the customer actually gave a rating. */
  rating?: 1 | 2 | 3 | 4 | 5
}

export const reviews: Review[] = []
