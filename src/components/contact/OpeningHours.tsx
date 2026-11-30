import { site } from '@/config/site'

type OpeningHoursProps = {
  /** "compact" for the footer, "full" for the contact page. */
  size?: 'compact' | 'full'
  className?: string
}

/** Approved business hours, from the site configuration. */
export function OpeningHours({ size = 'full', className = '' }: OpeningHoursProps) {
  const compact = size === 'compact'
  return (
    <dl className={`${compact ? 'space-y-2 text-sm' : 'space-y-3'} ${className}`}>
      {site.openingHours.map((entry) => (
        <div key={entry.days} className="flex justify-between gap-6">
          <dt className={compact ? 'text-ivory-muted' : 'text-ivory'}>{entry.days}</dt>
          <dd
            className={`text-right tabular-nums ${
              entry.hours === 'Closed' ? 'text-ivory-faint' : compact ? 'text-ivory' : 'text-gold'
            }`}
          >
            {entry.hours}
          </dd>
        </div>
      ))}
    </dl>
  )
}
