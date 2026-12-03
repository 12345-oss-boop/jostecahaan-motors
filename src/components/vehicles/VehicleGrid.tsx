import { VehicleCard, VehicleCardSkeleton } from '@/components/vehicles/VehicleCard'
import type { Vehicle } from '@/features/vehicles/types'

type VehicleGridProps = {
  vehicles?: Vehicle[]
  isLoading?: boolean
  skeletonCount?: number
  /**
   * Number of cards whose photos load straight away. Use it only where the
   * grid is at the top of the page; elsewhere photos load as they scroll near.
   */
  priorityCount?: number
}

export function VehicleGrid({
  vehicles = [],
  isLoading = false,
  skeletonCount = 6,
  priorityCount = 0,
}: VehicleGridProps) {
  return (
    <div
      className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6"
      aria-busy={isLoading || undefined}
    >
      {isLoading
        ? Array.from({ length: skeletonCount }, (_, i) => <VehicleCardSkeleton key={i} />)
        : vehicles.map((vehicle, i) => (
            <VehicleCard key={vehicle.id} vehicle={vehicle} priority={i < priorityCount} />
          ))}
    </div>
  )
}
