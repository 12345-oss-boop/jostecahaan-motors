import { imageViews, type ImageView, type VehicleImage } from '@/features/vehicles/types'

export const imageViewLabels: Record<ImageView, string> = {
  'front-three-quarter': 'Front three-quarter view',
  'side-profile': 'Side profile',
  'rear-three-quarter': 'Rear three-quarter view',
  dashboard: 'Dashboard',
  'front-seats': 'Front seats',
  'rear-cabin-seats': 'Rear cabin seats',
}

function fileName(src: string): string {
  return src.split('?')[0]?.split('/').pop() ?? ''
}

/**
 * The view a photo shows: its `view` field, otherwise an exact match from the
 * file name ("04-dashboard.webp" -> "dashboard"). Returns null rather than
 * guessing, so a photo is never labelled as something it may not show.
 */
export function imageViewOf(image: VehicleImage): ImageView | null {
  if (image.view) return image.view
  const name = fileName(image.src)
    .replace(/\.[a-z0-9]+$/i, '') // extension
    .replace(/^\d+[-_]/, '') // "04-" ordering prefix
    .toLowerCase()
  return (imageViews as readonly string[]).includes(name) ? (name as ImageView) : null
}

/** Human-readable caption, e.g. "Dashboard", or "Photo 3" if the view is unknown. */
export function imageLabel(image: VehicleImage, index: number): string {
  const view = imageViewOf(image)
  return view ? imageViewLabels[view] : `Photo ${index + 1}`
}

/**
 * Small thumbnail stored beside the full photo in a "thumbs" folder:
 *   /images/vehicles/<slug>/01-side-profile.webp
 *   /images/vehicles/<slug>/thumbs/01-side-profile.webp
 * Components fall back to the full photo if the thumbnail does not exist.
 */
export function thumbnailSrc(image: VehicleImage): string {
  const name = fileName(image.src)
  const dir = image.src.slice(0, image.src.lastIndexOf(name))
  return `${dir}thumbs/${name}`
}
