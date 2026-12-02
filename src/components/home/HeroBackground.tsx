import { useSyncExternalStore } from 'react'

const VIDEO_SRC = '/videos/jostecahaan-hero.mp4'
const POSTER_SRC = '/images/jostecahaan-hero-poster.jpg'

const reducedMotionQuery = '(prefers-reduced-motion: reduce)'

function subscribeToMotionPreference(onChange: () => void) {
  const query = window.matchMedia(reducedMotionQuery)
  query.addEventListener('change', onChange)
  return () => query.removeEventListener('change', onChange)
}

/** True when the visitor has asked their device to reduce motion. Updates live. */
function usePrefersReducedMotion() {
  return useSyncExternalStore(
    subscribeToMotionPreference,
    () => window.matchMedia(reducedMotionQuery).matches,
    () => true,
  )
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
 * technology and never focusable. Visitors who prefer reduced motion see only
 * the still poster.
 */
export function HeroBackground() {
  const reduceMotion = usePrefersReducedMotion()

  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 select-none">
      {/* Poster: shown while the video loads, if it cannot play, and for reduced motion. */}
      <img
        src={POSTER_SRC}
        alt=""
        width={1920}
        height={1080}
        fetchPriority="high"
        decoding="async"
        className="absolute inset-0 size-full object-cover object-[70%_center]"
      />

      {!reduceMotion && (
        <video
          ref={startMutedPlayback}
          className="absolute inset-0 size-full object-cover object-[70%_center]"
          src={VIDEO_SRC}
          poster={POSTER_SRC}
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
