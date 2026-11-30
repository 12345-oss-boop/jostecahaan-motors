import { routes } from '@/config/routes'
import {
  bodyTypes,
  fuelTypes,
  transmissions,
  type BodyType,
  type FuelType,
  type Transmission,
  type Vehicle,
  type VehicleCategory,
  vehicleCategories,
} from '@/features/vehicles/types'

/*
 * Inventory filters are stored in the page URL (e.g. /vehicles?body=SUV),
 * so a filtered view can be bookmarked or shared on WhatsApp.
 *   /vehicles?condition=new                 New Cars
 *   /vehicles?condition=used&make=Toyota    Used Toyotas
 */

export const sortOptions = [
  { value: 'newest', label: 'Newest listings' },
  { value: 'price-asc', label: 'Price: low to high' },
  { value: 'price-desc', label: 'Price: high to low' },
  { value: 'year-desc', label: 'Year: newest first' },
  { value: 'mileage-asc', label: 'Mileage: lowest first' },
] as const
export type SortOption = (typeof sortOptions)[number]['value']

export const maxPriceOptions = [3_000_000, 4_000_000, 5_000_000, 6_000_000, 8_000_000] as const

export type VehicleFilters = {
  category: VehicleCategory | null
  make: string | null
  /** Only applies together with `make`. */
  model: string | null
  body: BodyType | null
  transmission: Transmission | null
  fuel: FuelType | null
  maxPrice: number | null
  includeSold: boolean
  sort: SortOption
}

function oneOf<T extends string>(value: string | null, allowed: readonly T[]): T | null {
  return value !== null && (allowed as readonly string[]).includes(value) ? (value as T) : null
}

export function parseFilters(params: URLSearchParams): VehicleFilters {
  const maxPrice = Number(params.get('maxPrice'))
  const make = params.get('make') || null
  return {
    category: oneOf(params.get('condition'), vehicleCategories),
    make,
    model: make ? params.get('model') || null : null,
    body: oneOf(params.get('body'), bodyTypes),
    transmission: oneOf(params.get('transmission'), transmissions),
    fuel: oneOf(params.get('fuel'), fuelTypes),
    maxPrice: Number.isFinite(maxPrice) && maxPrice > 0 ? maxPrice : null,
    includeSold: params.get('sold') === '1',
    sort:
      oneOf(
        params.get('sort'),
        sortOptions.map((o) => o.value),
      ) ?? 'newest',
  }
}

export function countActiveFilters(filters: VehicleFilters): number {
  return [
    filters.category,
    filters.make,
    filters.model,
    filters.body,
    filters.transmission,
    filters.fuel,
    filters.maxPrice,
  ].filter((value) => value !== null).length
}

const sorters: Record<SortOption, (a: Vehicle, b: Vehicle) => number> = {
  newest: () => 0, // the service already returns newest first
  'price-asc': (a, b) => a.priceKsh - b.priceKsh,
  'price-desc': (a, b) => b.priceKsh - a.priceKsh,
  'year-desc': (a, b) => b.year - a.year,
  'mileage-asc': (a, b) => a.mileageKm - b.mileageKm,
}

export function applyFilters(vehicles: Vehicle[], filters: VehicleFilters): Vehicle[] {
  return vehicles
    .filter(
      (v) =>
        (filters.includeSold || v.status === 'available') &&
        (!filters.category || v.category === filters.category) &&
        (!filters.make || v.make === filters.make) &&
        (!filters.model || v.model === filters.model) &&
        (!filters.body || v.bodyType === filters.body) &&
        (!filters.transmission || v.transmission === filters.transmission) &&
        (!filters.fuel || v.fuelType === filters.fuel) &&
        (!filters.maxPrice || v.priceKsh <= filters.maxPrice),
    )
    .sort(sorters[filters.sort])
}

function uniqueSorted(values: string[]): string[] {
  return [...new Set(values)].sort((a, b) => a.localeCompare(b))
}

/** Makes that actually exist in the inventory (optionally only new or used), alphabetically. */
export function availableMakes(
  vehicles: Vehicle[],
  category: VehicleCategory | null = null,
): string[] {
  return uniqueSorted(
    vehicles.filter((v) => !category || v.category === category).map((v) => v.make),
  )
}

/** Models listed for one make (optionally only new or used), alphabetically. */
export function availableModels(
  vehicles: Vehicle[],
  make: string | null,
  category: VehicleCategory | null = null,
): string[] {
  if (!make) return []
  return uniqueSorted(
    vehicles
      .filter((v) => v.make === make && (!category || v.category === category))
      .map((v) => v.model),
  )
}

/** Builds a shareable inventory URL, e.g. /vehicles?condition=used&make=Toyota. */
export function inventoryUrl(query: {
  condition?: VehicleCategory | null
  make?: string | null
  model?: string | null
}): string {
  const params = new URLSearchParams()
  if (query.condition) params.set('condition', query.condition)
  if (query.make) params.set('make', query.make)
  if (query.make && query.model) params.set('model', query.model)
  const qs = params.toString()
  return qs ? `${routes.vehicles}?${qs}` : routes.vehicles
}
