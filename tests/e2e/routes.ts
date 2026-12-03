/** Every page the tests visit, including filtered inventory and not-found cases. */
export const publicRoutes = [
  '/',
  '/vehicles',
  '/vehicles?condition=new',
  '/vehicles?condition=used',
  '/vehicles/2019-toyota-land-cruiser-prado-tx-l',
  '/vehicles/2018-mercedes-benz-c200-avantgarde',
  '/vehicles/does-not-exist',
  '/brands',
  '/reviews',
  '/about',
  '/contact',
  '/sell-your-car',
  '/terms',
  '/privacy',
  '/this-page-does-not-exist',
] as const

export const adminRoutes = ['/admin', '/admin/login', '/admin/does-not-exist'] as const

export const allRoutes = [...publicRoutes, ...adminRoutes] as const

/** Vehicles that have real photographs (the others show an illustration). */
export const photographedVehicles = {
  prado: '/vehicles/2019-toyota-land-cruiser-prado-tx-l',
  c200: '/vehicles/2018-mercedes-benz-c200-avantgarde',
} as const
