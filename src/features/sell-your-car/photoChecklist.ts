/*
 * Photos customers send for a Sell Your Car request.
 *
 * The website does not upload photos: customers attach them in the WhatsApp
 * chat that opens after the form. The form and its final screen both use this
 * wording, so the two always ask for the same photos.
 */

export type PhotoChecklistItem = {
  /** Part of the vehicle, e.g. "Exterior". */
  area: string
  /** What to photograph, written to follow the area name. */
  detail: string
}

export const photoChecklist: readonly PhotoChecklistItem[] = [
  { area: 'Exterior', detail: 'front, rear and both sides, with the whole vehicle in view.' },
  { area: 'Interior', detail: 'front seats, rear seats and the cabin.' },
  { area: 'Dashboard', detail: 'with the ignition on, so the mileage is clearly readable.' },
  { area: 'Engine bay', detail: 'with the bonnet open, in good light.' },
]

export const photoTips =
  'Take photos in daylight, with the vehicle clean. Include close-ups of any scratches, dents or damage. This helps us give you an accurate assessment.'

/** One-line version for the final step, when the customer is about to attach them. */
export const photoChecklistSummary =
  'the exterior (front, rear and both sides), the interior, the dashboard showing the mileage, and the engine bay'
