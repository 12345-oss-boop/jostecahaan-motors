import { Link } from 'react-router'
import { Container } from '@/components/ui/Container'
import { OpeningHours } from '@/components/contact/OpeningHours'
import { Logo } from '@/components/ui/Logo'
import { primaryNav } from '@/config/routes'
import { site } from '@/config/site'
import { usingDemoInventory } from '@/features/vehicles/vehicleService'
import { phoneLink, whatsappLink } from '@/lib/contact'

const currentYear = new Date().getFullYear()

export function SiteFooter() {
  return (
    <footer className="border-t border-line bg-charcoal">
      <Container className="grid gap-12 py-16 md:grid-cols-12">
        <div className="md:col-span-5">
          <Logo className="h-28 w-auto sm:h-32" />
          <p className="mt-6 flex items-center gap-3 font-display text-lg text-ivory italic sm:text-xl">
            <span aria-hidden="true" className="h-px w-8 shrink-0 bg-gold" />
            {site.slogan}
          </p>
          <p className="mt-6 max-w-sm text-sm leading-relaxed text-ivory-muted">
            Carefully selected vehicles, honest pricing in Kenyan Shillings, and a personal buying
            experience in {site.location.city}.
          </p>
        </div>

        <div className="md:col-span-3">
          <p className="eyebrow">Explore</p>
          <ul className="mt-5 space-y-3 text-sm">
            {primaryNav.map((item) => (
              <li key={item.to}>
                <Link to={item.to} className="text-ivory-muted transition-colors hover:text-ivory">
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div className="md:col-span-4">
          <p className="eyebrow">Visit &amp; contact</p>
          <ul className="mt-5 space-y-3 text-sm text-ivory-muted">
            <li>
              {site.location.streetAddress ?? `${site.location.city}, ${site.location.country}`}
            </li>
            <li>
              <a href={phoneLink()} className="transition-colors hover:text-ivory">
                {site.contact.phoneDisplay}
              </a>
            </li>
            <li>
              <a
                href={whatsappLink()}
                target="_blank"
                rel="noopener noreferrer"
                className="transition-colors hover:text-ivory"
              >
                WhatsApp enquiries
              </a>
            </li>
          </ul>
          <p className="eyebrow mt-10">Opening hours</p>
          <OpeningHours size="compact" className="mt-5 max-w-xs" />
        </div>
      </Container>

      <div className="border-t border-line">
        {/* Extra bottom space keeps the last lines clear of the floating WhatsApp button. */}
        <Container className="flex flex-col gap-2 pt-6 pb-28 text-xs text-ivory-faint sm:flex-row sm:justify-between 2xl:pb-6">
          <p>
            © {currentYear} {site.name}. All rights reserved.
          </p>
          {usingDemoInventory && <p>Vehicle listings currently shown are demonstration content.</p>}
          <p>Website by {site.builtBy.name}</p>
        </Container>
      </div>
    </footer>
  )
}
