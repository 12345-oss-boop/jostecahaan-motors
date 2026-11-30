/** Central list of URLs so links never drift out of sync with the router. */
export const routes = {
  home: '/',
  vehicles: '/vehicles',
  newCars: '/vehicles?condition=new',
  usedCars: '/vehicles?condition=used',
  vehicle: (slug: string) => `/vehicles/${slug}`,
  brands: '/brands',
  sellYourCar: '/sell-your-car',
  reviews: '/reviews',
  about: '/about',
  contact: '/contact',
  terms: '/terms',
  privacy: '/privacy',
  admin: '/admin',
  adminLogin: '/admin/login',
} as const

export type NavItem = { label: string; to: string }

/** Desktop header links (kept short so the header is not crowded). */
export const primaryNav: NavItem[] = [
  { label: 'New Cars', to: routes.newCars },
  { label: 'Used Cars', to: routes.usedCars },
  { label: 'Brands', to: routes.brands },
  { label: 'Sell Your Car', to: routes.sellYourCar },
  { label: 'Contact Us', to: routes.contact },
]

/** Phone menu: everything in the header plus the remaining quick links. */
export const mobileNav: NavItem[] = [
  { label: 'All Vehicles', to: routes.vehicles },
  ...primaryNav.slice(0, 4),
  { label: 'Reviews', to: routes.reviews },
  { label: 'About', to: routes.about },
  primaryNav[4] as NavItem,
]

/** Footer link groups. */
export const footerNav: { title: string; links: NavItem[] }[] = [
  {
    title: 'Vehicles',
    links: [
      { label: 'All Vehicles', to: routes.vehicles },
      { label: 'New Cars', to: routes.newCars },
      { label: 'Used Cars', to: routes.usedCars },
      { label: 'Brands', to: routes.brands },
    ],
  },
  {
    title: 'Company',
    links: [
      { label: 'Sell Your Car', to: routes.sellYourCar },
      { label: 'Reviews', to: routes.reviews },
      { label: 'About', to: routes.about },
      { label: 'Contact Us', to: routes.contact },
    ],
  },
]

/** Is `to` (which may include ?query) the page currently shown? */
export function isNavItemActive(to: string, pathname: string, search: string): boolean {
  const [path = '', query] = to.split('?')
  if (path !== pathname) return false
  const current = new URLSearchParams(search)
  if (!query) {
    // Plain /vehicles is "All Vehicles" only when no condition is chosen.
    return path === routes.vehicles ? !current.get('condition') : true
  }
  return [...new URLSearchParams(query)].every(([key, value]) => current.get(key) === value)
}
