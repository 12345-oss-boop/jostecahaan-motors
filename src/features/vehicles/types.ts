/**
 * Vehicle data shape. This mirrors the database table planned for Step 3
 * (Supabase), so pages will not need to change when real data is connected.
 */

/** Brand-new or pre-owned. Used for the New Cars / Used Cars split and filters. */
export const vehicleCategories = ['new', 'used'] as const
export type VehicleCategory = (typeof vehicleCategories)[number]
export const vehicleCategoryLabels: Record<VehicleCategory, string> = { new: 'New', used: 'Used' }

export const vehicleStatuses = ['available', 'sold'] as const
export type VehicleStatus = (typeof vehicleStatuses)[number]

export const bodyTypes = ['SUV', 'Saloon', 'Hatchback', 'Pickup', 'Station Wagon', 'Coupe'] as const
export type BodyType = (typeof bodyTypes)[number]

export const transmissions = ['Automatic', 'Manual'] as const
export type Transmission = (typeof transmissions)[number]

export const fuelTypes = ['Petrol', 'Diesel', 'Hybrid', 'Electric'] as const
export type FuelType = (typeof fuelTypes)[number]

export type Drive = '2WD' | '4WD' | 'AWD'
export type Condition = 'Foreign Used' | 'Locally Used' | 'New'

/** The standard gallery views, in the recommended display order. */
export const imageViews = [
  'front-three-quarter',
  'side-profile',
  'rear-three-quarter',
  'dashboard',
  'front-seats',
  'rear-cabin-seats',
] as const
export type ImageView = (typeof imageViews)[number]

export type VehicleImage = {
  src: string
  alt: string
  /**
   * Which view the photo shows. Optional: when missing, the label is taken
   * from the file name (e.g. "04-dashboard.webp"), or left generic.
   */
  view?: ImageView
  /** Pixel size of `src`, the full-size photo. */
  width?: number
  height?: number
  /**
   * Smaller copies of the same photo, so browsers can download only the size
   * they need (e.g. a 960 px copy in a "medium" folder). Copies cropped to
   * 16:10 are fine: every place that shows them uses a 16:10 frame.
   * The full-screen viewer always uses `src`.
   */
  smaller?: { src: string; width: number }[]
}

export type Vehicle = {
  id: string
  /** URL-friendly identifier, e.g. "2019-toyota-land-cruiser-prado-tx-l". */
  slug: string
  make: string
  model: string
  /** Trim or grade, e.g. "TX-L". Optional. */
  variant?: string
  year: number
  priceKsh: number
  mileageKm: number
  engineCc: number
  transmission: Transmission
  fuelType: FuelType
  bodyType: BodyType
  drive: Drive
  colour: string
  /** New or used (pre-owned). */
  category: VehicleCategory
  /** Detailed condition grade shown in the specifications, e.g. "Foreign Used". */
  condition: Condition
  status: VehicleStatus
  featured: boolean
  description: string
  features: string[]
  /** First image is the cover. Empty means "photos coming soon". */
  images: VehicleImage[]
  /** True for demonstration listings that are not real stock. */
  isDemo: boolean
  createdAt: string
}

/** "2019 Toyota Land Cruiser Prado TX-L" */
export function vehicleTitle(vehicle: Pick<Vehicle, 'year' | 'make' | 'model' | 'variant'>) {
  return [vehicle.year, vehicle.make, vehicle.model, vehicle.variant].filter(Boolean).join(' ')
}
