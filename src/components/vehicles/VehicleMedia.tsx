import { VehicleArtwork } from '@/components/vehicles/VehicleArtwork'
import { responsiveImageProps } from '@/features/vehicles/images'
import { vehicleTitle, type Vehicle } from '@/features/vehicles/types'

type VehicleMediaProps = {
  vehicle: Vehicle
  /** Which photo to show (defaults to the cover photo). */
  index?: number
  /**
   * Load immediately and ahead of other images. Use for the one most visible
   * image at the top of a page (e.g. the first inventory card) only.
   */
  priority?: boolean
  /** How wide the image is shown, so the browser can choose the right file size. */
  sizes?: string
  className?: string
}

/** Shows a vehicle's photo, or a labelled studio illustration if it has none. */
export function VehicleMedia({
  vehicle,
  index = 0,
  priority = false,
  sizes = '100vw',
  className = '',
}: VehicleMediaProps) {
  const image = vehicle.images[index]

  return (
    <div className={`relative aspect-[16/10] overflow-hidden bg-graphite ${className}`}>
      {image ? (
        <img
          {...responsiveImageProps(image)}
          sizes={sizes}
          alt={image.alt || vehicleTitle(vehicle)}
          loading={priority ? 'eager' : 'lazy'}
          fetchPriority={priority ? 'high' : undefined}
          decoding="async"
          className="h-full w-full object-cover"
        />
      ) : (
        <>
          <VehicleArtwork bodyType={vehicle.bodyType} />
          <span className="absolute bottom-3 left-3 text-[0.6rem] font-medium tracking-label text-ivory-faint uppercase">
            {vehicle.isDemo ? 'Illustration' : 'Photos coming soon'}
          </span>
        </>
      )}
    </div>
  )
}
