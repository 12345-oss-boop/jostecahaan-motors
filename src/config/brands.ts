/**
 * Manufacturers shown in the Brands section and on /brands.
 *
 * Add a brand ONLY once the dealership has confirmed it stocks or supplies
 * it. Each brand links to the inventory filtered by `make`, so `make` must
 * match the vehicle data exactly (e.g. 'Toyota', 'Mercedes-Benz').
 *
 * Example:
 *   { make: 'Toyota' },
 *   { make: 'Mercedes-Benz', note: 'New and pre-owned' },
 *
 * While this list is empty the site shows a neutral "coming soon" message.
 */
export type Brand = {
  /** Manufacturer name, exactly as used in the vehicle data. */
  make: string
  /** Optional short line under the name, e.g. "Pre-owned only". */
  note?: string
}

export const brands: Brand[] = []
