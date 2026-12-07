import { EnquiryButtons } from '@/components/contact/EnquiryButtons'
import { reviews, type Review } from '@/config/reviews'
import { whatsappMessages } from '@/config/whatsappMessages'

const dateFormat = new Intl.DateTimeFormat('en-KE', { month: 'long', year: 'numeric' })

function Stars({ rating }: { rating: NonNullable<Review['rating']> }) {
  return (
    <p className="flex gap-1 text-gold" aria-label={`Rated ${rating} out of 5`}>
      {Array.from({ length: 5 }, (_, i) => (
        <span key={i} aria-hidden="true" className={i < rating ? '' : 'opacity-25'}>
          ★
        </span>
      ))}
    </p>
  )
}

type ReviewListProps = { limit?: number; className?: string }

/**
 * Genuine customer reviews from src/config/reviews.ts. The list is empty
 * until real reviews are supplied, so an honest empty state is shown.
 */
export function ReviewList({ limit, className = '' }: ReviewListProps) {
  const shown = limit ? reviews.slice(0, limit) : reviews

  if (shown.length === 0) {
    return (
      <div
        className={`border border-dashed border-line px-6 py-12 text-center sm:px-12 ${className}`}
      >
        <p className="font-display text-2xl text-ivory sm:text-3xl">
          Customer reviews will appear here.
        </p>
        <p className="mx-auto mt-4 max-w-md text-sm leading-relaxed text-ivory-muted">
          We only publish genuine reviews, shared with the customer’s permission. Bought a vehicle
          from us? We would be glad to hear about your experience.
        </p>
        <EnquiryButtons
          className="mt-8 justify-center"
          message={whatsappMessages.shareReview}
          whatsappLabel="Share your review"
        />
      </div>
    )
  }

  return (
    <ul className={`grid gap-5 md:grid-cols-2 lg:grid-cols-3 ${className}`}>
      {shown.map((review) => (
        <li
          key={`${review.name}-${review.date}`}
          className="flex flex-col border border-line bg-charcoal p-6 sm:p-8"
        >
          {review.rating && <Stars rating={review.rating} />}
          <blockquote className="mt-4 flex-1 font-display text-xl leading-snug text-ivory">
            “{review.quote}”
          </blockquote>
          <footer className="mt-6 border-t border-line pt-4 text-sm">
            <p className="font-semibold text-ivory">
              {review.name}
              {review.location && (
                <span className="font-normal text-ivory-muted">, {review.location}</span>
              )}
            </p>
            <p className="mt-1 text-xs text-ivory-faint">
              {[review.vehicle, review.source, dateFormat.format(new Date(review.date))]
                .filter(Boolean)
                .join(' · ')}
            </p>
          </footer>
        </li>
      ))}
    </ul>
  )
}
