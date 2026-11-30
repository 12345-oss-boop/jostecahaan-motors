import {
  vehicleCategoryLabels,
  type VehicleCategory,
  type VehicleStatus,
} from '@/features/vehicles/types'

const badge =
  'inline-flex items-center px-2.5 py-1 text-[0.6rem] font-bold tracking-label uppercase'

export function StatusBadge({ status }: { status: VehicleStatus }) {
  return status === 'sold' ? (
    <span className={`${badge} bg-ivory text-ink`}>Sold</span>
  ) : (
    <span className={`${badge} bg-ink/80 text-gold ring-1 ring-gold/40 backdrop-blur-sm`}>
      Available
    </span>
  )
}

/** New or Used. Solid so it stays readable on photos. */
export function CategoryBadge({ category }: { category: VehicleCategory }) {
  return <span className={`${badge} bg-ivory/90 text-ink`}>{vehicleCategoryLabels[category]}</span>
}

/**
 * Marks sample content so it is never mistaken for real stock.
 * Solid charcoal with ivory text, so it stays readable on any photo.
 */
export function DemoBadge() {
  return (
    <span
      className={`${badge} bg-charcoal text-ivory shadow-sm ring-1 shadow-black/40 ring-gold/50`}
    >
      Demo listing
    </span>
  )
}
