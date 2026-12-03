import { Link } from 'react-router'
import { routes } from '@/config/routes'
import { site } from '@/config/site'

/*
 * Approved JOSTECAHAAN MOTORS logo (JM monogram + wordmark), from the client
 * brand package. Files live in /public/brand:
 *   logo-<tone>.webp          monogram + wordmark (compact, for headers)
 *   logo-slogan-<tone>.webp   monogram + wordmark + slogan (footer, larger spaces)
 * "on-dark" = ivory lettering for dark backgrounds (the whole site today);
 * "on-light" = charcoal lettering for ivory/white backgrounds.
 */

type LogoProps = {
  variant?: 'compact' | 'slogan'
  tone?: 'on-dark' | 'on-light'
  /** Size the logo by height, e.g. "h-14 w-auto". */
  className?: string
  /** Wrap the logo in a link to the home page (default true). */
  linked?: boolean
}

const files = {
  compact: { name: 'logo', width: 340, height: 192 },
  slogan: { name: 'logo-slogan', width: 594, height: 420 },
} as const

export function Logo({
  variant = 'compact',
  tone = 'on-dark',
  className = 'h-14 w-auto',
  linked = true,
}: LogoProps) {
  const file = files[variant]
  const label = variant === 'slogan' ? `${site.name}: ${site.slogan}` : site.name

  const image = (
    <img
      src={`/brand/${file.name}-${tone}.webp`}
      width={file.width}
      height={file.height}
      alt={linked ? '' : label}
      decoding="async"
      draggable={false}
      className={`block ${className}`}
    />
  )

  if (!linked) return image
  return (
    <Link
      to={routes.home}
      aria-label={`${label} (home)`}
      className="inline-block shrink-0 transition-opacity duration-300 hover:opacity-85"
    >
      {image}
    </Link>
  )
}

/**
 * Compact header lockup: the approved JM monogram icon
 * (/brand/monogram-on-dark.webp) beside "JOSTECAHAAN MOTORS" set in the
 * site's own typography, so both words stay readable at small sizes.
 */
export function HeaderLogo() {
  return (
    <Link
      to={routes.home}
      aria-label={`${site.name} (home)`}
      className="group inline-flex shrink-0 items-center gap-2.5 transition-opacity duration-300 hover:opacity-85 lg:gap-3"
    >
      <img
        src="/brand/monogram-on-dark.webp"
        width={200}
        height={132}
        alt=""
        decoding="async"
        draggable={false}
        className="block h-9 w-auto lg:h-11"
      />
      <span aria-hidden="true" className="inline-flex flex-col">
        <span className="font-display text-[1.05rem] leading-none font-semibold tracking-[0.12em] text-ivory lg:text-xl">
          JOSTECAHAAN
        </span>
        {/* The space makes the visible text read "JOSTECAHAAN MOTORS", matching the
            link's name for voice control. It takes no room in the column layout. */}{' '}
        <span className="mt-1.5 flex items-center gap-2">
          <span className="h-px flex-1 bg-gold/70" />
          <span className="text-[0.625rem] leading-none font-semibold tracking-wordmark text-gold lg:text-[0.6875rem]">
            MOTORS
          </span>
          <span className="h-px flex-1 bg-gold/70" />
        </span>
      </span>
    </Link>
  )
}
