import { createBrowserRouter } from 'react-router'
import { AdminRouteLoading } from '@/components/layout/AdminRouteLoading'
import { PublicLayout } from '@/components/layout/PublicLayout'
import { RouteErrorPage } from '@/pages/RouteErrorPage'
import { HomePage } from '@/pages/HomePage'
import { VehiclesPage } from '@/pages/VehiclesPage'
import { VehicleDetailsPage } from '@/pages/VehicleDetailsPage'
import { AboutPage } from '@/pages/AboutPage'
import { ContactPage } from '@/pages/ContactPage'
import { NotFoundPage } from '@/pages/NotFoundPage'
import { BrandsPage } from '@/pages/BrandsPage'
import { ReviewsPage } from '@/pages/ReviewsPage'
import { SellYourCarPage } from '@/pages/SellYourCarPage'
import { PrivacyPolicyPage } from '@/pages/legal/PrivacyPolicyPage'
import { TermsOfUsePage } from '@/pages/legal/TermsOfUsePage'
import { routes } from '@/config/routes'

/*
 * Public pages are bundled normally so they load instantly.
 *
 * Everything under /admin uses `lazy`, which tells Vite to put that code in
 * separate files that are only downloaded when someone visits /admin.
 * Public visitors never download admin code.
 */
export const router = createBrowserRouter([
  {
    path: '/',
    Component: PublicLayout,
    ErrorBoundary: RouteErrorPage,
    children: [
      { index: true, Component: HomePage },
      { path: routes.vehicles.slice(1), Component: VehiclesPage },
      { path: 'vehicles/:slug', Component: VehicleDetailsPage },
      { path: routes.about.slice(1), Component: AboutPage },
      { path: routes.contact.slice(1), Component: ContactPage },
      { path: routes.brands.slice(1), Component: BrandsPage },
      { path: routes.sellYourCar.slice(1), Component: SellYourCarPage },
      { path: routes.reviews.slice(1), Component: ReviewsPage },
      { path: routes.terms.slice(1), Component: TermsOfUsePage },
      { path: routes.privacy.slice(1), Component: PrivacyPolicyPage },
      { path: '*', Component: NotFoundPage },
    ],
  },
  {
    path: '/admin',
    ErrorBoundary: RouteErrorPage,
    // Shown while the admin code downloads on a first visit straight to /admin.
    HydrateFallback: AdminRouteLoading,
    lazy: async () => ({
      Component: (await import('@/components/layout/AdminLayout')).AdminLayout,
    }),
    children: [
      {
        index: true,
        lazy: async () => ({
          Component: (await import('@/pages/admin/AdminDashboardPage')).AdminDashboardPage,
        }),
      },
      {
        path: 'login',
        lazy: async () => ({
          Component: (await import('@/pages/admin/AdminLoginPage')).AdminLoginPage,
        }),
      },
    ],
  },
])
