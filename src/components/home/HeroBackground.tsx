import { useSyncExternalStore } from 'react'

const VIDEO_SRC = '/videos/jostecahaan-hero.mp4'

/** Still images. Every version is taken from the video's first frame (plates blurred). */
const POSTER = {
  /** 1920×1080, for tablets and desktops (and the video's own poster). */
  wide: '/images/jostecahaan-hero-poster.webp',
  /** 730×1080 portrait crop of the same frame, for phones. */
  phone: '/images/jostecahaan-hero-poster-mobile.webp',
  /** Original JPEG, kept as a fallback for browsers without WebP support. */
  fallback: '/images/jostecahaan-hero-poster.jpg',
} as const

/**
 * Below the site's `sm` breakpoint (40rem), the phone crop is used. This is the
 * exact media query Tailwind generates for `max-sm:`, so the poster choice and
 * its `max-sm:object-center` positioning always switch together.
 */
const phoneQuery = 'not all and (width >= 40rem)'

/**
 * Plays the video only on large screens with a mouse or trackpad (desktops and
 * laptops, 1024px and wider). Phones and tablets, including iPads in
 * landscape, get the still poster, so they never download the video.
 */
const videoCapableQuery = '(min-width: 1024px) and (hover: hover) and (pointer: fine)'
const reducedMotionQuery = '(prefers-reduced-motion: reduce)'
/** Experimental data-saver media query; browsers that do not know it simply never match. */
const reducedDataQuery = '(prefers-reduced-data: reduce)'

type NetworkInformationLike = EventTarget & { saveData?: boolean }

function connection(): NetworkInformationLike | undefined {
  return (navigator as Navigator & { connection?: NetworkInformationLike }).connection
}

function subscribe(onChange: () => void) {
  const queries = [videoCapableQuery, reducedMotionQuery, reducedDataQuery].map((q) =>
    window.matchMedia(q),
  )
  queries.forEach((q) => q.addEventListener('change', onChange))
  connection()?.addEventListener('change', onChange)
  return () => {
    queries.forEach((q) => q.removeEventListener('change', onChange))
    connection()?.removeEventListener('change', onChange)
  }
}

/**
 * True when the background video should play: a large screen with a fine
 * pointer, and the visitor has not asked to reduce motion or save data (in
 * browsers that report a Save-Data preference). Updates live.
 */
function shouldPlayVideo(): boolean {
  return (
    window.matchMedia(videoCapableQuery).matches &&
    !window.matchMedia(reducedMotionQuery).matches &&
    !window.matchMedia(reducedDataQuery).matches &&
    connection()?.saveData !== true
  )
}

function useShouldPlayVideo() {
  return useSyncExternalStore(subscribe, shouldPlayVideo, () => false)
}

/**
 * Sets `muted` as a DOM property before playing. React does not reliably
 * render the `muted` attribute, and browsers only autoplay muted video.
 * If the browser still blocks playback, the poster simply stays visible.
 */
function startMutedPlayback(video: HTMLVideoElement | null) {
  if (!video) return
  video.defaultMuted = true
  video.muted = true
  video.play().catch(() => {})
}

/**
 * Decorative full-bleed hero background: a muted, looping video over a still
 * poster, with a dark gradient for text readability. Hidden from assistive
 * technology and never focusable. Phones, tablets and visitors who prefer
 * reduced motion or reduced data see only the still poster.
 */
export function HeroBackground() {
  const playVideo = useShouldPlayVideo()

  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 select-none">
      {/* Poster: shown on phones and tablets, while the video loads, and if it cannot play. */}
      <picture>
        <source media={phoneQuery} srcSet={POSTER.phone} type="image/webp" />
        <source srcSet={POSTER.wide} type="image/webp" />
        <img
          src={POSTER.fallback}
          alt=""
          width={1920}
          height={1080}
          fetchPriority="high"
          decoding="async"
          className="absolute inset-0 size-full object-cover object-[70%_center] max-sm:object-center"
        />
      </picture>

      {playVideo && (
        <video
          ref={startMutedPlayback}
          className="absolute inset-0 size-full object-cover object-[70%_center]"
          src={VIDEO_SRC}
          poster={POSTER.wide}
          autoPlay
          muted
          loop
          playsInline
          preload="metadata"
          disablePictureInPicture
          disableRemotePlayback
          tabIndex={-1}
        />
      )}

      {/* Readability: darker behind the text (left on desktop, everywhere on mobile). */}
      <div className="absolute inset-0 bg-ink/65 lg:bg-transparent lg:bg-linear-to-r lg:from-ink/90 lg:via-ink/60 lg:to-ink/15" />
      <div className="absolute inset-x-0 bottom-0 h-1/3 bg-linear-to-t from-ink/80 to-transparent" />
    </div>
  )
}
