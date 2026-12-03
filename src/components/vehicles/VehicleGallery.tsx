import { useCallback, useEffect, useRef, useState, type KeyboardEvent } from 'react'
import { ChevronLeftIcon, ChevronRightIcon, ExpandIcon } from '@/components/ui/Icons'
import { VehicleLightbox } from '@/components/vehicles/VehicleLightbox'
import { VehicleMedia } from '@/components/vehicles/VehicleMedia'
import { imageLabel, responsiveImageProps, thumbnailSrc } from '@/features/vehicles/images'
import { vehicleTitle, type Vehicle, type VehicleImage } from '@/features/vehicles/types'

const controlClass =
  'grid size-11 place-items-center bg-ink/75 text-ivory ring-1 ring-line/80 backdrop-blur-sm transition-colors hover:bg-gold hover:text-ink focus-visible:bg-gold focus-visible:text-ink'

/**
 * Width of the main photo on the vehicle page: 7 of 12 columns from 1024 px
 * (fixed once the 1280 px container is full), otherwise the full width minus
 * the page margins.
 */
const galleryImageSizes =
  '(min-width: 1280px) 671px, (min-width: 1024px) calc(58.33vw - 76px), (min-width: 640px) calc(100vw - 64px), calc(100vw - 40px)'

function scrollBehavior(): ScrollBehavior {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'
}

/**
 * Vehicle photo gallery: swipeable main photo, thumbnails, and a full-screen
 * viewer. Falls back to the labelled illustration when there are no photos.
 *
 * Keyed by vehicle so the selected photo resets when moving between vehicles
 * (the page component is reused by the router, so state would otherwise carry over).
 */
export function VehicleGallery({ vehicle }: { vehicle: Vehicle }) {
  return <Gallery key={vehicle.id} vehicle={vehicle} />
}

function Gallery({ vehicle }: { vehicle: Vehicle }) {
  const images = vehicle.images
  const count = images.length
  const title = vehicleTitle(vehicle)

  const [active, setActive] = useState(0)
  const [lightboxOpen, setLightboxOpen] = useState(false)
  const trackRef = useRef<HTMLDivElement>(null)
  const stripRef = useRef<HTMLUListElement>(null)
  const thumbRefs = useRef<(HTMLLIElement | null)[]>([])

  /** Show photo `index` (wraps around) by scrolling the swipe track to it. */
  const goTo = useCallback(
    (index: number, behavior: ScrollBehavior = scrollBehavior()) => {
      if (count === 0) return
      const next = (index + count) % count
      setActive(next)
      const track = trackRef.current
      track?.scrollTo({ left: next * track.clientWidth, behavior })
    },
    [count],
  )

  // Keep the active photo in sync when the user swipes the track directly.
  function handleScroll() {
    const track = trackRef.current
    if (!track || track.clientWidth === 0) return
    const index = Math.round(track.scrollLeft / track.clientWidth)
    if (index !== active && index >= 0 && index < count) setActive(index)
  }

  // On phones the thumbnail row scrolls sideways: keep the active one in view
  // (scrolls only the row, never the page).
  useEffect(() => {
    const strip = stripRef.current
    const thumb = thumbRefs.current[active]
    if (!strip || !thumb || strip.scrollWidth <= strip.clientWidth) return
    strip.scrollTo({
      left: thumb.offsetLeft - (strip.clientWidth - thumb.clientWidth) / 2,
      behavior: scrollBehavior(),
    })
  }, [active])

  /** Left/right arrow keys move between photos while any gallery button has focus. */
  function handleKeyDown(event: KeyboardEvent<HTMLButtonElement>) {
    if (count < 2) return
    if (event.key === 'ArrowRight') {
      event.preventDefault()
      goTo(active + 1)
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault()
      goTo(active - 1)
    }
  }

  if (count === 0) {
    return <VehicleMedia vehicle={vehicle} priority className="border border-line" />
  }

  const activeImage = images[active]

  return (
    <section aria-roledescription="carousel" aria-label={`Photos of ${title}`}>
      <div className="relative border border-line bg-graphite">
        {/* Swipe track: native horizontal scrolling with snap points. */}
        <div
          ref={trackRef}
          onScroll={handleScroll}
          className="flex aspect-[16/10] snap-x snap-mandatory [scrollbar-width:none] overflow-x-auto overscroll-x-contain [&::-webkit-scrollbar]:hidden"
        >
          {images.map((image, i) => (
            <div key={image.src} className="h-full w-full shrink-0 snap-center">
              <button
                type="button"
                onKeyDown={handleKeyDown}
                onClick={() => {
                  setActive(i)
                  setLightboxOpen(true)
                }}
                aria-label={`Open full-screen view: ${imageLabel(image, i)} (photo ${i + 1} of ${count})`}
                className="block h-full w-full cursor-zoom-in"
                tabIndex={i === active ? 0 : -1}
              >
                <img
                  {...responsiveImageProps(image)}
                  sizes={galleryImageSizes}
                  alt={image.alt}
                  loading={i === 0 ? 'eager' : 'lazy'}
                  fetchPriority={i === 0 ? 'high' : undefined}
                  decoding="async"
                  draggable={false}
                  className="h-full w-full object-cover"
                />
              </button>
            </div>
          ))}
        </div>

        {/* Overlays */}
        <button
          type="button"
          onKeyDown={handleKeyDown}
          onClick={() => setLightboxOpen(true)}
          aria-label="View photos full screen"
          className={`${controlClass} absolute top-3 right-3`}
        >
          <ExpandIcon className="size-5" />
        </button>

        {count > 1 && (
          <>
            <button
              type="button"
              onKeyDown={handleKeyDown}
              onClick={() => goTo(active - 1)}
              aria-label="Previous photo"
              className={`${controlClass} absolute top-1/2 left-3 -translate-y-1/2`}
            >
              <ChevronLeftIcon className="size-6" />
            </button>
            <button
              type="button"
              onKeyDown={handleKeyDown}
              onClick={() => goTo(active + 1)}
              aria-label="Next photo"
              className={`${controlClass} absolute top-1/2 right-3 -translate-y-1/2`}
            >
              <ChevronRightIcon className="size-6" />
            </button>
          </>
        )}

        <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 bg-gradient-to-t from-ink/80 to-transparent px-3 pt-10 pb-3">
          <p className="text-[0.65rem] font-semibold tracking-label text-ivory uppercase">
            {activeImage ? imageLabel(activeImage, active) : ''}
          </p>
          {count > 1 && (
            <p className="text-xs text-ivory-muted" aria-live="polite">
              {active + 1} / {count}
            </p>
          )}
        </div>
      </div>

      {count > 1 && (
        <ul
          ref={stripRef}
          aria-label="Choose a photo"
          className="relative mt-3 flex snap-x [scrollbar-width:none] gap-2 overflow-x-auto sm:grid sm:grid-cols-6 sm:overflow-visible [&::-webkit-scrollbar]:hidden"
        >
          {images.map((image, i) => (
            <li
              key={image.src}
              ref={(el) => {
                thumbRefs.current[i] = el
              }}
              className="w-[30%] shrink-0 snap-start sm:w-auto"
            >
              <button
                type="button"
                onKeyDown={handleKeyDown}
                onClick={() => goTo(i)}
                aria-label={`Show ${imageLabel(image, i).toLowerCase()} (photo ${i + 1} of ${count})`}
                aria-current={i === active || undefined}
                className={`block w-full border transition-opacity duration-300 ${
                  i === active
                    ? 'border-gold opacity-100'
                    : 'border-line opacity-60 hover:opacity-100'
                }`}
              >
                <Thumbnail image={image} />
              </button>
            </li>
          ))}
        </ul>
      )}

      <VehicleLightbox
        images={images}
        index={active}
        open={lightboxOpen}
        title={title}
        onIndexChange={(i) => goTo(i, 'auto')}
        onClose={() => setLightboxOpen(false)}
      />
    </section>
  )
}

/** Small thumbnail image; falls back to the full photo if no thumbnail exists. */
function Thumbnail({ image }: { image: VehicleImage }) {
  const [src, setSrc] = useState(() => thumbnailSrc(image))
  return (
    <img
      src={src}
      alt=""
      loading="lazy"
      decoding="async"
      draggable={false}
      onError={() => {
        if (src !== image.src) setSrc(image.src)
      }}
      className="aspect-[16/10] w-full object-cover"
    />
  )
}
