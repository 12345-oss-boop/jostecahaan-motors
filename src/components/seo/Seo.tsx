import { useEffect } from 'react'
import { useLocation } from 'react-router'
import { site } from '@/config/site'

type SeoProps = {
  title?: string
  description?: string
  /** Set on admin pages so search engines do not index them. */
  noIndex?: boolean
  /**
   * The address search engines and link previews should treat as this page
   * (canonical link and og:url). Defaults to the current path with any
   * "?..." removed, so tracking codes (?utm_source, ?fbclid) and filters never
   * create separate addresses. Pass it only to keep a meaningful parameter,
   * e.g. "/vehicles?condition=used".
   */
  canonicalPath?: string
}

const defaultTitle = `${site.shortName} | ${site.tagline}`

/** Sets the content of a <meta> tag that index.html already contains. */
function setMeta(selector: string, content: string) {
  document.head.querySelector<HTMLMetaElement>(selector)?.setAttribute('content', content)
}

function applyTitleAndDescription(title: string, description: string) {
  document.title = title
  setMeta('meta[name="description"]', description)
  setMeta('meta[property="og:title"]', title)
  setMeta('meta[property="og:description"]', description)
}

/**
 * The website's address, set at build time (SITE_URL, see vite.config.ts).
 * Null until the production domain is decided: no page address is guessed.
 */
const siteOrigin = import.meta.env.SITE_URL || null

/** Makes sure exactly one tag matches `selector`, with these attributes. */
function upsert(selector: string, tag: 'meta' | 'link', attrs: Record<string, string>) {
  const [first, ...extra] = document.head.querySelectorAll(selector)
  extra.forEach((el) => el.remove())
  const el = first ?? document.head.appendChild(document.createElement(tag))
  for (const [name, value] of Object.entries(attrs)) el.setAttribute(name, value)
}

function removeAll(selector: string) {
  document.head.querySelectorAll(selector).forEach((el) => el.remove())
}

/**
 * The page's address tags, all derived from one value:
 * - og:url: always this page's canonical address (only when SITE_URL is set);
 * - canonical link: the same address, on pages search engines may index;
 * - robots "noindex": on pages they must not index, which never get a
 *   canonical link (the two would contradict each other).
 * index.html has none of these, because it is shared by every page.
 */
function applyPageAddress(path: string, noIndex: boolean) {
  if (noIndex)
    upsert('meta[name="robots"]', 'meta', { name: 'robots', content: 'noindex, nofollow' })
  else removeAll('meta[name="robots"]')

  if (!siteOrigin) return
  const url = new URL(path, siteOrigin).href
  upsert('meta[property="og:url"]', 'meta', { property: 'og:url', content: url })
  if (noIndex) removeAll('link[rel="canonical"]')
  else upsert('link[rel="canonical"]', 'link', { rel: 'canonical', href: url })
}

/**
 * Used when a page closes. The browser is already at the next address, which
 * may still be loading (e.g. a vehicle page before its details arrive), so
 * og:url follows it, and nothing claims to be canonical or noindex until that
 * page says which it is.
 */
function clearPageAddress() {
  removeAll('meta[name="robots"]')
  removeAll('link[rel="canonical"]')
  if (siteOrigin) {
    upsert('meta[property="og:url"]', 'meta', {
      property: 'og:url',
      content: new URL(window.location.pathname, siteOrigin).href,
    })
  }
}

/**
 * Per-page title and meta tags. index.html holds one title, description,
 * og:title and og:description with the site-wide defaults (what link
 * previews see); this component updates those same tags while the page is
 * open and restores the defaults when it closes, so a page never has two.
 * It also adds the page's own og:url, canonical link or noindex tag.
 */
export function Seo({
  title,
  description = site.description,
  noIndex = false,
  canonicalPath,
}: SeoProps) {
  const fullTitle = title ? `${title} | ${site.shortName}` : defaultTitle
  const { pathname } = useLocation()
  const pagePath = canonicalPath ?? pathname

  useEffect(() => {
    applyTitleAndDescription(fullTitle, description)
    return () => applyTitleAndDescription(defaultTitle, site.description)
  }, [fullTitle, description])

  useEffect(() => {
    applyPageAddress(pagePath, noIndex)
    return clearPageAddress
  }, [pagePath, noIndex])

  return null
}
