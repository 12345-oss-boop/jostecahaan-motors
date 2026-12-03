import { useEffect, useRef, useState } from 'react'
import { Link, useLocation } from 'react-router'
import { Container } from '@/components/ui/Container'
import { HeaderLogo } from '@/components/ui/Logo'
import { WhatsAppIcon } from '@/components/ui/Icons'
import { isNavItemActive, mobileNav, primaryNav } from '@/config/routes'
import { whatsappLink } from '@/lib/contact'

export function SiteHeader() {
  const { pathname, search } = useLocation()
  const here = pathname + search
  // Remember which page the menu was opened on; navigating elsewhere closes it automatically.
  const [menuOpenedAt, setMenuOpenedAt] = useState<string | null>(null)
  const menuOpen = menuOpenedAt === here
  const active = (to: string) => isNavItemActive(to, pathname, search)
  const toggleRef = useRef<HTMLButtonElement>(null)

  // While the menu is open, Escape closes it and returns focus to the menu button.
  useEffect(() => {
    if (!menuOpen) return
    function handleKeyDown(event: globalThis.KeyboardEvent) {
      if (event.key !== 'Escape') return
      setMenuOpenedAt(null)
      toggleRef.current?.focus()
    }
    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [menuOpen])

  return (
    <header className="sticky top-0 z-40 border-b border-line/70 bg-ink/90 backdrop-blur-md">
      <Container className="flex h-16 items-center justify-between sm:h-20">
        <HeaderLogo />

        <nav aria-label="Main" className="hidden items-center gap-7 lg:flex xl:gap-9">
          {primaryNav.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              aria-current={active(item.to) ? 'page' : undefined}
              className={`text-xs font-semibold tracking-label whitespace-nowrap uppercase transition-colors duration-300 ${
                active(item.to) ? 'text-gold' : 'text-ivory-muted hover:text-ivory'
              }`}
            >
              {item.label}
            </Link>
          ))}
          {/* The floating WhatsApp button is always available; this one is added where space allows. */}
          <a
            href={whatsappLink()}
            target="_blank"
            rel="noopener noreferrer"
            className="hidden items-center gap-2 border border-gold/50 px-4 py-2.5 text-xs font-semibold tracking-label text-gold uppercase transition-colors duration-300 hover:bg-gold hover:text-ink xl:inline-flex"
          >
            <WhatsAppIcon />
            WhatsApp
          </a>
        </nav>

        <button
          ref={toggleRef}
          type="button"
          className="-mr-2 p-2 text-ivory lg:hidden"
          aria-expanded={menuOpen}
          aria-controls="mobile-menu"
          aria-label={menuOpen ? 'Close menu' : 'Open menu'}
          onClick={() => setMenuOpenedAt(menuOpen ? null : here)}
        >
          <span aria-hidden="true" className="relative block h-3 w-6">
            <span
              className={`absolute left-0 h-px w-6 bg-current transition-all duration-300 ${menuOpen ? 'top-1.5 rotate-45' : 'top-0'}`}
            />
            <span
              className={`absolute left-0 h-px bg-current transition-all duration-300 ${menuOpen ? 'top-1.5 w-6 -rotate-45' : 'top-3 w-4'}`}
            />
          </span>
        </button>
      </Container>

      {menuOpen && (
        <nav
          id="mobile-menu"
          aria-label="Main"
          className="max-h-[calc(100dvh-4rem)] overflow-y-auto border-t border-line/70 lg:hidden"
        >
          <Container className="flex flex-col py-5">
            {mobileNav.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                aria-current={active(item.to) ? 'page' : undefined}
                className={`border-b border-line/50 py-3 font-display text-2xl last:border-b-0 ${
                  active(item.to) ? 'text-gold' : 'text-ivory'
                }`}
              >
                {item.label}
              </Link>
            ))}
            <a
              href={whatsappLink()}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-5 inline-flex items-center justify-center gap-2 bg-gold px-6 py-3.5 text-xs font-semibold tracking-label text-ink uppercase"
            >
              <WhatsAppIcon />
              Chat on WhatsApp
            </a>
          </Container>
        </nav>
      )}
    </header>
  )
}
