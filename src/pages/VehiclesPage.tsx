import { useMemo } from 'react'
import { useSearchParams } from 'react-router'
import { EnquiryButtons } from '@/components/contact/EnquiryButtons'
import { PageHeader } from '@/components/layout/PageHeader'
import { Seo } from '@/components/seo/Seo'
import { Container } from '@/components/ui/Container'
import { DemoNotice } from '@/components/vehicles/DemoNotice'
import { VehicleFilters } from '@/components/vehicles/VehicleFilters'
import { VehicleGrid } from '@/components/vehicles/VehicleGrid'
import { routes } from '@/config/routes'
import { site } from '@/config/site'
import {
  applyFilters,
  availableMakes,
  availableModels,
  countActiveFilters,
  parseFilters,
} from '@/features/vehicles/filters'
import { useVehicles } from '@/features/vehicles/queries'
import { usingDemoInventory } from '@/features/vehicles/vehicleService'

export function VehiclesPage() {
  const { data: vehicles, isPending, isError } = useVehicles()
  const [params, setParams] = useSearchParams()
  const query = params.toString()
  const filters = useMemo(() => parseFilters(new URLSearchParams(query)), [query])

  const results = useMemo(() => applyFilters(vehicles ?? [], filters), [vehicles, filters])
  const makes = useMemo(() => availableMakes(vehicles ?? []), [vehicles])
  const models = useMemo(
    () => availableModels(vehicles ?? [], filters.make),
    [vehicles, filters.make],
  )
  // New Cars and Used Cars are menu pages, so they keep their own canonical
  // address; every other filter, sort or tracking code points to the page it
  // belongs to (see Seo.tsx).
  const heading =
    filters.category === 'new'
      ? { seo: 'New Cars', title: 'New cars', canonical: routes.newCars }
      : filters.category === 'used'
        ? { seo: 'Used Cars', title: 'Used cars', canonical: routes.usedCars }
        : { seo: 'Inventory', title: 'Vehicles for sale', canonical: routes.vehicles }

  function updateFilter(key: string, value: string | null) {
    setParams(
      (prev) => {
        const next = new URLSearchParams(prev)
        if (value === null) next.delete(key)
        else next.set(key, value)
        // A model only makes sense for the make it belongs to.
        if (key === 'make') next.delete('model')
        return next
      },
      { replace: true, preventScrollReset: true },
    )
  }

  function resetFilters() {
    setParams(filters.includeSold ? { sold: '1' } : {}, { replace: true, preventScrollReset: true })
  }

  return (
    <>
      <Seo
        title={heading.seo}
        canonicalPath={heading.canonical}
        description={`Browse vehicles for sale at ${site.name}, ${site.location.city}. Prices in Kenyan Shillings.`}
      />
      <PageHeader
        eyebrow="Inventory"
        title={heading.title}
        intro="Every listing shows its price in Kenyan Shillings. Enquire on WhatsApp and we will reply with full details."
      />

      <Container className="py-12 sm:py-16">
        {usingDemoInventory && <DemoNotice className="mb-8" />}

        <VehicleFilters
          filters={filters}
          makes={makes}
          models={models}
          onChange={updateFilter}
          onReset={resetFilters}
        />

        {/* Keeps the heading outline in order: page title (h1) > this > vehicle names (h3). */}
        <h2 className="sr-only">Available vehicles</h2>
        <p className="mt-8 mb-6 text-sm text-ivory-muted" aria-live="polite">
          {isPending
            ? 'Loading vehicles…'
            : `${results.length} ${results.length === 1 ? 'vehicle' : 'vehicles'}`}
        </p>

        {isError ? (
          <p className="border border-line p-10 text-center text-ivory-muted">
            We couldn’t load the inventory. Please refresh the page.
          </p>
        ) : !isPending && results.length === 0 ? (
          <div className="border border-dashed border-line px-6 py-16 text-center sm:px-12">
            <p className="font-display text-3xl text-ivory">
              {filters.category && countActiveFilters(filters) === 1
                ? `No ${filters.category} vehicles are listed at the moment.`
                : 'No vehicles match those filters.'}
            </p>
            <p className="mx-auto mt-4 max-w-md text-sm leading-relaxed text-ivory-muted">
              Try widening your search, or tell us what you are looking for and we will let you know
              what is available.
            </p>
            <EnquiryButtons
              className="mt-8 justify-center"
              message={`Hello ${site.shortName}, I'm looking for ${filters.category === 'new' ? 'a new' : filters.category === 'used' ? 'a used' : 'a'} vehicle and couldn't find it on your website.`}
            />
          </div>
        ) : (
          <VehicleGrid vehicles={results} isLoading={isPending} priorityCount={1} />
        )}
      </Container>
    </>
  )
}
