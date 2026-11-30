import { useId, useMemo, useState, type FormEvent, type ReactNode } from 'react'
import { Link, useNavigate } from 'react-router'
import { ArrowIcon } from '@/components/ui/Icons'
import { routes } from '@/config/routes'
import { availableMakes, availableModels, inventoryUrl } from '@/features/vehicles/filters'
import { useVehicles } from '@/features/vehicles/queries'
import {
  vehicleCategories,
  vehicleCategoryLabels,
  type VehicleCategory,
} from '@/features/vehicles/types'

const selectClass =
  'w-full appearance-none border border-line bg-ink px-3.5 py-3.5 pr-9 text-sm text-ivory transition-colors hover:border-ivory-faint focus:border-gold focus:outline-none disabled:cursor-not-allowed disabled:opacity-50'

function Field({ label, children }: { label: string; children: (id: string) => ReactNode }) {
  const id = useId()
  return (
    <div className="min-w-0">
      <label
        htmlFor={id}
        className="mb-2 block text-[0.65rem] font-semibold tracking-label text-ivory-faint uppercase"
      >
        {label}
      </label>
      <div className="relative">
        {children(id)}
        <svg
          aria-hidden="true"
          viewBox="0 0 12 12"
          className="pointer-events-none absolute top-1/2 right-3.5 size-2.5 -translate-y-1/2 text-gold"
        >
          <path d="M2 4l4 4 4-4" fill="none" stroke="currentColor" strokeWidth="1.5" />
        </svg>
      </div>
    </div>
  )
}

/**
 * Homepage search: condition, make, and a model list that depends on the
 * chosen make. Submitting opens the inventory with the same filters in the
 * URL, so the results can be shared.
 */
export function VehicleSearch() {
  const navigate = useNavigate()
  const { data: vehicles = [] } = useVehicles()
  const available = useMemo(() => vehicles.filter((v) => v.status === 'available'), [vehicles])

  const [condition, setCondition] = useState<VehicleCategory | ''>('')
  const [make, setMake] = useState('')
  const [model, setModel] = useState('')

  const category = condition || null
  const makes = useMemo(() => availableMakes(available, category), [available, category])
  const models = useMemo(
    () => availableModels(available, make || null, category),
    [available, make, category],
  )

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    void navigate(inventoryUrl({ condition: category, make: make || null, model: model || null }))
  }

  return (
    <search aria-label="Search vehicles">
      <form onSubmit={handleSubmit} className="border border-line bg-charcoal p-5 sm:p-6">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-[1fr_1fr_1fr_auto] lg:items-end">
          <Field label="Condition">
            {(id) => (
              <select
                id={id}
                className={selectClass}
                value={condition}
                onChange={(e) => {
                  setCondition(e.target.value as VehicleCategory | '')
                  setMake('')
                  setModel('')
                }}
              >
                <option value="">All</option>
                {vehicleCategories.map((c) => (
                  <option key={c} value={c}>
                    {vehicleCategoryLabels[c]}
                  </option>
                ))}
              </select>
            )}
          </Field>
          <Field label="Make">
            {(id) => (
              <select
                id={id}
                className={selectClass}
                value={make}
                disabled={makes.length === 0}
                onChange={(e) => {
                  setMake(e.target.value)
                  setModel('')
                }}
              >
                <option value="">{makes.length ? 'Any make' : 'None listed yet'}</option>
                {makes.map((m) => (
                  <option key={m}>{m}</option>
                ))}
              </select>
            )}
          </Field>
          <Field label="Model">
            {(id) => (
              <select
                id={id}
                className={selectClass}
                value={model}
                disabled={!make}
                onChange={(e) => setModel(e.target.value)}
              >
                <option value="">{make ? 'Any model' : 'Choose a make first'}</option>
                {models.map((m) => (
                  <option key={m}>{m}</option>
                ))}
              </select>
            )}
          </Field>
          <button
            type="submit"
            className="inline-flex items-center justify-center gap-2.5 bg-gold px-7 py-3.5 text-xs font-semibold tracking-label text-ink uppercase transition-colors duration-300 hover:bg-gold-light sm:col-span-2 lg:col-span-1"
          >
            Search
            <ArrowIcon />
          </button>
        </div>

        <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-line pt-4 text-xs">
          <span className="font-semibold tracking-label text-ivory-faint uppercase">
            Quick links
          </span>
          {[
            { label: 'New Cars', to: routes.newCars },
            { label: 'Used Cars', to: routes.usedCars },
            { label: 'All Vehicles', to: routes.vehicles },
          ].map((link) => (
            <Link
              key={link.to}
              to={link.to}
              className="font-semibold tracking-label text-gold uppercase underline-offset-4 hover:underline"
            >
              {link.label}
            </Link>
          ))}
        </div>
      </form>
    </search>
  )
}
