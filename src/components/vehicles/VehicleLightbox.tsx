import { useEffect, useRef, type KeyboardEvent, type PointerEvent } from 'react'
import { ChevronLeftIcon, ChevronRightIcon, CloseIcon } from '@/components/ui/Icons'
import { imageLabel } from '@/features/vehicles/images'
import type { VehicleImage } from '@/features/vehicles/types'

type VehicleLightboxProps = {
  images: VehicleImage[]
  /** Currently shown photo. Controlled by the gallery so both stay in sync. */
  index: number
  open: boolean
  /** Vehicle name, shown in the header and used as the dialog's label. */
  title: string
  onIndexChange: (index: number) => void
  onClose: () => void
}

/** Minimum horizontal finger movement (px) that counts as a swipe. */
const SWIPE_THRESHOLD = 50

const controlClass =
  'grid size-12 place-items-center bg-charcoal/80 text-ivory ring-1 ring-line backdrop-blur-sm transition-colors hover:bg-gold hover:text-ink focus-visible:bg-gold focus-visible:text-ink'

/**
 * Full-screen photo viewer built on the native <dialog> element, which gives
 * focus trapping, Escape-to-close and focus restoration for free.
 */
export function VehicleLightbox({
  images,
  index,
  open,
  title,
  onIndexChange,
  onClose,
}: VehicleLightboxProps) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const pointerStart = useRef<{ x: number; y: number } | null>(null)
  const swiped = useRef(false)
  const count = images.length
  const image = images[index]

  // Open and close the native dialog to match the `open` prop.
  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    if (open && !dialog.open) dialog.showModal()
    if (!open && dialog.open) dialog.close()
  }, [open])

  // Stop the page behind from scrolling while the viewer is open.
  useEffect(() => {
    if (!open) return
    const root = document.documentElement
    const previous = root.style.overflow
    root.style.overflow = 'hidden'
    return () => {
      root.style.overflow = previous
    }
  }, [open])

  // Preload the neighbouring photos so next/previous feels instant.
  useEffect(() => {
    if (!open || count < 2) return
    for (const offset of [-1, 1]) {
      const neighbour = images[(index + offset + count) % count]
      if (neighbour) new Image().src = neighbour.src
    }
  }, [open, index, count, images])

  function go(offset: number) {
    if (count > 1) onIndexChange((index + offset + count) % count)
  }

  function handleKeyDown(event: KeyboardEvent<HTMLDialogElement>) {
    // The dialog sits inside the gallery; keep its keys from also moving the gallery.
    event.stopPropagation()
    if (event.key === 'ArrowRight') {
      event.preventDefault()
      go(1)
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault()
      go(-1)
    }
  }

  function handlePointerDown(event: PointerEvent<HTMLDivElement>) {
    pointerStart.current = { x: event.clientX, y: event.clientY }
    swiped.current = false
  }

  function handlePointerUp(event: PointerEvent<HTMLDivElement>) {
    const start = pointerStart.current
    pointerStart.current = null
    if (!start) return
    const dx = event.clientX - start.x
    const dy = event.clientY - start.y
    if (Math.abs(dx) > SWIPE_THRESHOLD && Math.abs(dx) > Math.abs(dy)) {
      swiped.current = true
      go(dx < 0 ? 1 : -1)
    }
  }

  return (
    <dialog
      ref={dialogRef}
      aria-label={`${title}: photo viewer`}
      onClose={onClose}
      onKeyDown={handleKeyDown}
      className="fixed inset-0 m-0 h-dvh max-h-none w-full max-w-none overflow-hidden bg-transparent p-0 text-ivory backdrop:bg-ink/95 backdrop:backdrop-blur-sm"
    >
      {open && image && (
        <div className="flex h-full flex-col">
          <header className="flex items-center justify-between gap-4 border-b border-line/60 px-4 py-2 sm:px-6">
            <p className="min-w-0 truncate font-display text-lg text-ivory sm:text-xl">{title}</p>
            <div className="flex shrink-0 items-center gap-3 sm:gap-5">
              {count > 1 && (
                <p
                  className="text-xs font-semibold tracking-label text-ivory-muted"
                  aria-live="polite"
                >
                  {index + 1} / {count}
                </p>
              )}
              <button
                type="button"
                onClick={onClose}
                aria-label="Close photo viewer"
                className={controlClass}
              >
                <CloseIcon className="size-5" />
              </button>
            </div>
          </header>

          {/*
            Stage: swipe left/right; tap the empty area around the photo to close.
            Presentation only: keyboard users have Escape, the close button and arrow keys.
          */}
          <div
            role="presentation"
            className="relative flex min-h-0 flex-1 touch-pan-y items-center justify-center px-2 py-4 select-none sm:px-20"
            onPointerDown={handlePointerDown}
            onPointerUp={handlePointerUp}
            onPointerCancel={() => (pointerStart.current = null)}
            onClick={(event) => {
              if (event.target === event.currentTarget && !swiped.current) onClose()
            }}
          >
            <img
              key={image.src}
              src={image.src}
              alt={image.alt}
              draggable={false}
              className="max-h-full max-w-full object-contain"
            />
            {count > 1 && (
              <>
                <button
                  type="button"
                  onClick={() => go(-1)}
                  aria-label="Previous photo"
                  className={`${controlClass} absolute top-1/2 left-2 -translate-y-1/2 sm:left-5`}
                >
                  <ChevronLeftIcon className="size-6" />
                </button>
                <button
                  type="button"
                  onClick={() => go(1)}
                  aria-label="Next photo"
                  className={`${controlClass} absolute top-1/2 right-2 -translate-y-1/2 sm:right-5`}
                >
                  <ChevronRightIcon className="size-6" />
                </button>
              </>
            )}
          </div>

          <footer className="border-t border-line/60 px-4 py-4 text-center sm:px-6">
            <p className="eyebrow">{imageLabel(image, index)}</p>
            <p className="mx-auto mt-1.5 max-w-2xl text-sm text-ivory-muted">{image.alt}</p>
          </footer>
        </div>
      )}
    </dialog>
  )
}
