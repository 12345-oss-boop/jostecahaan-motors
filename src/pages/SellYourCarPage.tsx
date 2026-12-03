import {
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type ChangeEvent,
  type FormEvent,
  type ReactNode,
} from 'react'
import { Link } from 'react-router'
import { PageHeader } from '@/components/layout/PageHeader'
import { Seo } from '@/components/seo/Seo'
import { ButtonAnchor } from '@/components/ui/ButtonLink'
import { Container } from '@/components/ui/Container'
import { CloseIcon, WhatsAppIcon } from '@/components/ui/Icons'
import { routes } from '@/config/routes'
import { site } from '@/config/site'
import { submitSellRequest } from '@/features/sell-your-car/submit'
import { emptySellForm, saleOptions, type SellFormValues } from '@/features/sell-your-car/types'
import {
  photoRules,
  validateSellForm,
  type SellFormErrors,
} from '@/features/sell-your-car/validation'
import { fuelTypes, transmissions } from '@/features/vehicles/types'

const inputClass =
  'w-full border border-line bg-ink px-3.5 py-3 text-base text-ivory placeholder:text-ivory-faint transition-colors hover:border-ivory-faint focus:border-gold focus:outline-none aria-[invalid=true]:border-red-400/70 sm:text-sm'

const steps = [
  'Tell us about your vehicle and choose how you would like to sell.',
  'Send the details to us on WhatsApp and attach your photos.',
  'We review your vehicle and contact you to discuss next steps.',
] as const

/** Label + control + hint + error, wired up for screen readers. */
function Field({
  label,
  name,
  error,
  hint,
  optional,
  children,
  className = '',
}: {
  label: string
  name: string
  error?: string
  hint?: string
  optional?: boolean
  children: (props: {
    id: string
    'aria-describedby'?: string
    'aria-invalid'?: boolean
    name: string
  }) => ReactNode
  className?: string
}) {
  const id = useId()
  const describedBy = [hint && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(' ')
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-2 block text-sm font-medium text-ivory">
        {label}
        {optional && (
          <span className="ml-1.5 text-xs font-normal text-ivory-faint">(optional)</span>
        )}
      </label>
      {children({
        id,
        name,
        'aria-describedby': describedBy || undefined,
        'aria-invalid': error ? true : undefined,
      })}
      {hint && (
        <p id={`${id}-hint`} className="mt-1.5 text-xs text-ivory-faint">
          {hint}
        </p>
      )}
      {error && (
        <p id={`${id}-error`} className="mt-1.5 text-xs text-red-300">
          {error}
        </p>
      )}
    </div>
  )
}

function SelectArrow() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 12 12"
      className="pointer-events-none absolute top-1/2 right-3.5 size-2.5 -translate-y-1/2 text-gold"
    >
      <path d="M2 4l4 4 4-4" fill="none" stroke="currentColor" strokeWidth="1.5" />
    </svg>
  )
}

function Disclaimer() {
  return (
    <div
      role="note"
      className="border border-gold/30 bg-gold/[0.06] p-5 text-sm leading-relaxed text-ivory-muted"
    >
      <p className="font-semibold text-gold-light">Please note</p>
      <p className="mt-2">
        Submitting your vehicle details does <strong className="text-ivory">not</strong> guarantee
        that {site.name} will accept, buy or agree to sell your vehicle on consignment. Any purchase
        or consignment is subject to inspection, verification of ownership and documents, and a
        separate written agreement.
      </p>
    </div>
  )
}

export function SellYourCarPage() {
  const [values, setValues] = useState<SellFormValues>(emptySellForm)
  const [photos, setPhotos] = useState<File[]>([])
  const [errors, setErrors] = useState<SellFormErrors>({})
  const [result, setResult] = useState<{ url: string; photoCount: number } | null>(null)
  const formRef = useRef<HTMLFormElement>(null)
  const resultRef = useRef<HTMLDivElement>(null)

  // Photo previews (object URLs are released when no longer needed).
  const previews = useMemo(() => photos.map((file) => URL.createObjectURL(file)), [photos])
  useEffect(() => () => previews.forEach((url) => URL.revokeObjectURL(url)), [previews])

  useEffect(() => {
    if (result) resultRef.current?.focus()
  }, [result])

  function set<K extends keyof SellFormValues>(key: K, value: SellFormValues[K]) {
    setValues((v) => ({ ...v, [key]: value }))
    if (errors[key]) setErrors((e) => ({ ...e, [key]: undefined }))
  }

  const bind = (key: Exclude<keyof SellFormValues, 'acceptedTerms' | 'saleOption'>) => ({
    value: values[key],
    onChange: (e: ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
      set(key, e.target.value as never),
  })

  function addPhotos(event: ChangeEvent<HTMLInputElement>) {
    const chosen = Array.from(event.target.files ?? [])
    event.target.value = '' // allow choosing the same file again
    setPhotos((current) => [...current, ...chosen].slice(0, photoRules.maxCount))
    setErrors((e) => ({ ...e, photos: undefined }))
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const validation = validateSellForm(values, photos)
    setErrors(validation.errors)
    if (!validation.request) {
      // Move focus to the first field with a problem.
      requestAnimationFrame(() =>
        formRef.current
          ?.querySelector<HTMLElement>('[aria-invalid="true"], [data-invalid="true"]')
          ?.focus(),
      )
      return
    }
    const submitted = await submitSellRequest(validation.request, photos)
    setResult({ url: submitted.url, photoCount: photos.length })
  }

  const errorCount = Object.values(errors).filter(Boolean).length

  return (
    <>
      <Seo
        title="Sell Your Car"
        description={`Sell your vehicle to ${site.name} in ${site.location.city}, or offer it on consignment.`}
      />
      <PageHeader
        eyebrow="Sell your car"
        title="Sell or consign your vehicle with us."
        intro="Tell us about your vehicle and choose whether you would like to sell it directly to us or offer it on consignment. We will review the details and get back to you."
      />

      <Container className="grid gap-12 py-12 sm:py-16 lg:grid-cols-12 lg:gap-14">
        <aside className="lg:order-2 lg:col-span-4">
          <div className="lg:sticky lg:top-28">
            <p className="eyebrow">How it works</p>
            <ol className="mt-6 space-y-5">
              {steps.map((step, i) => (
                <li key={step} className="flex gap-4 text-sm leading-relaxed text-ivory-muted">
                  <span className="font-display text-2xl leading-none text-gold">{i + 1}</span>
                  {step}
                </li>
              ))}
            </ol>
            {/* On phones the same note is shown next to the Continue button instead. */}
            <div className="mt-8 hidden lg:block">
              <Disclaimer />
            </div>
          </div>
        </aside>

        <div className="lg:order-1 lg:col-span-8">
          {result ? (
            <div
              ref={resultRef}
              tabIndex={-1}
              className="border border-gold/40 bg-charcoal p-6 focus:outline-none sm:p-10"
            >
              <p className="eyebrow">Almost done</p>
              <h2 className="mt-4 font-display text-3xl text-ivory sm:text-4xl">
                Send your details on WhatsApp
              </h2>
              <ol className="mt-6 list-decimal space-y-2 pl-5 text-sm leading-relaxed text-ivory-muted">
                <li>Tap the button below. WhatsApp opens with your details already written.</li>
                <li>Send the message to {site.name}.</li>
                <li>
                  {result.photoCount > 0
                    ? `Attach your ${result.photoCount} photo${result.photoCount === 1 ? '' : 's'} in the same chat.`
                    : 'Attach photos of your vehicle in the same chat.'}{' '}
                  The website does not upload them for you.
                </li>
              </ol>
              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <ButtonAnchor href={result.url} external>
                  <WhatsAppIcon />
                  Send on WhatsApp
                </ButtonAnchor>
                <button
                  type="button"
                  onClick={() => setResult(null)}
                  className="inline-flex items-center justify-center px-6 py-3.5 text-xs font-semibold tracking-label text-ivory-muted uppercase transition-colors hover:text-ivory"
                >
                  Edit details
                </button>
              </div>
              <p className="mt-6 text-xs text-ivory-faint">
                Your details are only sent when you press send in WhatsApp. Reaching us on{' '}
                {site.contact.phoneDisplay} by phone works too.
              </p>
            </div>
          ) : (
            <form ref={formRef} onSubmit={handleSubmit} noValidate className="space-y-10">
              {errorCount > 0 && (
                <p
                  role="alert"
                  className="border border-red-400/40 bg-red-400/5 p-4 text-sm text-red-200"
                >
                  Please check the {errorCount} highlighted {errorCount === 1 ? 'field' : 'fields'}.
                </p>
              )}

              <fieldset>
                <legend className="font-display text-2xl text-ivory">
                  How would you like to sell?
                </legend>
                <div className="mt-5 grid gap-3 sm:grid-cols-2">
                  {saleOptions.map((option, i) => (
                    <div
                      key={option.value}
                      className={`relative flex gap-4 border p-5 transition-colors focus-within:border-gold ${
                        values.saleOption === option.value
                          ? 'border-gold bg-gold/[0.06]'
                          : 'border-line hover:border-ivory-faint'
                      }`}
                    >
                      <input
                        type="radio"
                        id={`sale-option-${option.value}`}
                        name="saleOption"
                        value={option.value}
                        checked={values.saleOption === option.value}
                        onChange={() => set('saleOption', option.value)}
                        aria-describedby={`sale-option-${option.value}-description`}
                        data-invalid={errors.saleOption && i === 0 ? true : undefined}
                        className="mt-1 size-4 shrink-0 accent-gold"
                      />
                      <div>
                        {/* The label's ::after covers the whole card, so any tap selects it. */}
                        <label
                          htmlFor={`sale-option-${option.value}`}
                          className="block cursor-pointer font-semibold text-ivory after:absolute after:inset-0"
                        >
                          {option.label}
                        </label>
                        <p
                          id={`sale-option-${option.value}-description`}
                          className="mt-1 text-sm text-ivory-muted"
                        >
                          {option.description}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
                {errors.saleOption && (
                  <p className="mt-2 text-xs text-red-300">{errors.saleOption}</p>
                )}
              </fieldset>

              <fieldset className="grid gap-5 sm:grid-cols-2">
                <legend className="mb-5 font-display text-2xl text-ivory">Your details</legend>
                <Field label="Full name" name="name" error={errors.name} className="sm:col-span-2">
                  {(p) => (
                    <input {...p} {...bind('name')} autoComplete="name" className={inputClass} />
                  )}
                </Field>
                <Field
                  label="Phone number"
                  name="phone"
                  error={errors.phone}
                  hint="We will reply on this number."
                >
                  {(p) => (
                    <input
                      {...p}
                      {...bind('phone')}
                      type="tel"
                      inputMode="tel"
                      autoComplete="tel"
                      placeholder="0712 345 678"
                      className={inputClass}
                    />
                  )}
                </Field>
                <Field label="Email" name="email" error={errors.email} optional>
                  {(p) => (
                    <input
                      {...p}
                      {...bind('email')}
                      type="email"
                      autoComplete="email"
                      className={inputClass}
                    />
                  )}
                </Field>
              </fieldset>

              <fieldset className="grid gap-5 sm:grid-cols-2">
                <legend className="mb-5 font-display text-2xl text-ivory">Your vehicle</legend>
                <Field label="Make" name="make" error={errors.make}>
                  {(p) => (
                    <input
                      {...p}
                      {...bind('make')}
                      placeholder="e.g. Toyota"
                      className={inputClass}
                    />
                  )}
                </Field>
                <Field label="Model" name="model" error={errors.model}>
                  {(p) => (
                    <input
                      {...p}
                      {...bind('model')}
                      placeholder="e.g. Land Cruiser Prado"
                      className={inputClass}
                    />
                  )}
                </Field>
                <Field label="Year" name="year" error={errors.year}>
                  {(p) => (
                    <input
                      {...p}
                      {...bind('year')}
                      inputMode="numeric"
                      placeholder="e.g. 2019"
                      className={inputClass}
                    />
                  )}
                </Field>
                <Field label="Mileage (km)" name="mileageKm" error={errors.mileageKm}>
                  {(p) => (
                    <input
                      {...p}
                      {...bind('mileageKm')}
                      inputMode="numeric"
                      placeholder="e.g. 68,000"
                      className={inputClass}
                    />
                  )}
                </Field>
                <Field label="Transmission" name="transmission" error={errors.transmission}>
                  {(p) => (
                    <div className="relative">
                      <select
                        {...p}
                        {...bind('transmission')}
                        className={`${inputClass} appearance-none pr-9`}
                      >
                        <option value="">Choose…</option>
                        {transmissions.map((t) => (
                          <option key={t}>{t}</option>
                        ))}
                      </select>
                      <SelectArrow />
                    </div>
                  )}
                </Field>
                <Field label="Fuel type" name="fuelType" error={errors.fuelType}>
                  {(p) => (
                    <div className="relative">
                      <select
                        {...p}
                        {...bind('fuelType')}
                        className={`${inputClass} appearance-none pr-9`}
                      >
                        <option value="">Choose…</option>
                        {fuelTypes.map((f) => (
                          <option key={f}>{f}</option>
                        ))}
                      </select>
                      <SelectArrow />
                    </div>
                  )}
                </Field>
                <Field
                  label="Asking price (KSh)"
                  name="askingPriceKsh"
                  error={errors.askingPriceKsh}
                  className="sm:col-span-2"
                >
                  {(p) => (
                    <input
                      {...p}
                      {...bind('askingPriceKsh')}
                      inputMode="numeric"
                      placeholder="e.g. 4,500,000"
                      className={inputClass}
                    />
                  )}
                </Field>
                <Field
                  label="Description"
                  name="description"
                  error={errors.description}
                  optional
                  hint="Condition, service history, accidents, modifications, number of owners."
                  className="sm:col-span-2"
                >
                  {(p) => (
                    <textarea
                      {...p}
                      {...bind('description')}
                      rows={5}
                      maxLength={1500}
                      className={inputClass}
                    />
                  )}
                </Field>
              </fieldset>

              <fieldset>
                <legend className="font-display text-2xl text-ivory">Photographs</legend>
                <div className="mt-3 space-y-2 text-sm leading-relaxed text-ivory-muted">
                  <p className="font-semibold text-ivory">Photo guidance</p>
                  <p>
                    Add clear photos of the outside, the interior and the dashboard (showing the
                    mileage).
                  </p>
                  <p>
                    <strong className="text-gold-light">Important:</strong> Photos are not uploaded
                    by this website. After you continue, WhatsApp opens and you attach them yourself
                    in the chat. Up to {photoRules.maxCount} photos, 10 MB each.
                  </p>
                </div>
                <label className="mt-5 flex cursor-pointer flex-col items-center justify-center gap-2 border border-dashed border-line px-6 py-8 text-center transition-colors focus-within:border-gold hover:border-gold/60">
                  <span className="text-sm font-semibold text-gold">Choose photos</span>
                  <span className="text-xs text-ivory-faint">JPEG, PNG, WebP or HEIC</span>
                  <input
                    type="file"
                    accept={photoRules.accept.join(',')}
                    multiple
                    onChange={addPhotos}
                    className="sr-only"
                    aria-invalid={errors.photos ? true : undefined}
                  />
                </label>
                {errors.photos && <p className="mt-2 text-xs text-red-300">{errors.photos}</p>}
                {photos.length > 0 && (
                  <ul
                    className="mt-4 grid grid-cols-3 gap-2 sm:grid-cols-4"
                    aria-label="Selected photos"
                  >
                    {photos.map((file, i) => (
                      <li key={`${file.name}-${i}`} className="relative">
                        <img
                          src={previews[i]}
                          alt={`Selected ${i + 1}: ${file.name}`}
                          className="aspect-[4/3] w-full border border-line object-cover"
                        />
                        <button
                          type="button"
                          onClick={() => setPhotos((list) => list.filter((_, j) => j !== i))}
                          aria-label={`Remove photo ${i + 1}`}
                          className="absolute top-1 right-1 grid size-8 place-items-center bg-ink/85 text-ivory hover:bg-gold hover:text-ink"
                        >
                          <CloseIcon className="size-4" />
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </fieldset>

              <div className="space-y-5">
                <div className="lg:hidden">
                  <Disclaimer />
                </div>
                <label className="flex cursor-pointer gap-3 text-sm leading-relaxed text-ivory-muted">
                  <input
                    type="checkbox"
                    checked={values.acceptedTerms}
                    onChange={(e) => set('acceptedTerms', e.target.checked)}
                    aria-invalid={errors.acceptedTerms ? true : undefined}
                    className="mt-1 size-4 shrink-0 accent-gold"
                  />
                  <span>
                    I understand that submitting does not guarantee acceptance, purchase or a
                    consignment agreement, and I have read the{' '}
                    <Link
                      to={routes.privacy}
                      className="text-gold underline decoration-gold/50 underline-offset-4 hover:decoration-gold"
                    >
                      Privacy Policy
                    </Link>{' '}
                    and{' '}
                    <Link
                      to={routes.terms}
                      className="text-gold underline decoration-gold/50 underline-offset-4 hover:decoration-gold"
                    >
                      Terms of Use
                    </Link>
                    .
                  </span>
                </label>
                {errors.acceptedTerms && (
                  <p className="text-xs text-red-300">{errors.acceptedTerms}</p>
                )}
                <button
                  type="submit"
                  className="inline-flex w-full items-center justify-center gap-2.5 bg-gold px-8 py-4 text-xs font-semibold tracking-label text-ink uppercase transition-colors hover:bg-gold-light sm:w-auto"
                >
                  Continue
                </button>
              </div>
            </form>
          )}
        </div>
      </Container>
    </>
  )
}
