import { Link } from 'react-router'
import { EnquiryButtons } from '@/components/contact/EnquiryButtons'
import { ArrowIcon } from '@/components/ui/Icons'
import { brands } from '@/config/brands'
import { site } from '@/config/site'
import { inventoryUrl } from '@/features/vehicles/filters'
import { useVehicles } from '@/features/vehicles/queries'

type BrandGridProps = { className?: string }

/**
 * Manufacturer tiles, each linking to the inventory filtered by that make.
 * The list comes from src/config/brands.ts and is empty until the dealership
 * confirms which brands it stocks.
 */
export function BrandGrid({ className = '' }: BrandGridProps) {
  const { data: vehicles = [] } = useVehicles()

  if (brands.length === 0) {
    return (
      <div
        className={`border border-dashed border-line px-6 py-12 text-center sm:px-12 ${className}`}
      >
        <p className="font-display text-2xl text-ivory sm:text-3xl">
          Our brand line-up will be published here soon.
        </p>
        <p className="mx-auto mt-4 max-w-md text-sm leading-relaxed text-ivory-muted">
          Looking for a particular manufacturer? Ask us and we will tell you what is currently
          available.
        </p>
        <EnquiryButtons
          className="mt-8 justify-center"
          message={`Hello ${site.shortName}, which car brands do you currently have available?`}
        />
      </div>
    )
  }

  return (
    <ul
      className={`grid grid-cols-2 gap-px border border-line bg-line sm:grid-cols-3 lg:grid-cols-4 ${className}`}
    >
      {brands.map((brand) => {
        const count = vehicles.filter(
          (v) => v.make === brand.make && v.status === 'available',
        ).length
        return (
          <li key={brand.make}>
            <Link
              to={inventoryUrl({ make: brand.make })}
              className="group flex h-full flex-col justify-between gap-6 bg-charcoal p-5 transition-colors hover:bg-graphite sm:p-6"
            >
              <span>
                <span className="block font-display text-2xl text-ivory">{brand.make}</span>
                {brand.note && (
                  <span className="mt-1 block text-xs text-ivory-muted">{brand.note}</span>
                )}
              </span>
              <span className="flex items-center justify-between text-[0.65rem] font-semibold tracking-label text-gold uppercase">
                {count > 0 ? `${count} listed` : 'View vehicles'}
                <ArrowIcon className="size-4 transition-transform group-hover:translate-x-1" />
              </span>
            </Link>
          </li>
        )
      })}
    </ul>
  )
}
