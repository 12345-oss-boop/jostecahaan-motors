import { fileURLToPath, URL } from 'node:url'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv, type Plugin } from 'vite'

/*
 * The fonts needed for the first screen of every page. Preloading them lets
 * the browser fetch them alongside the page instead of discovering them late
 * inside the stylesheet, which reduces the visible "jump" when they arrive.
 * Vite renames font files on each build, so they are matched by name here.
 */
const criticalFonts = [
  /^assets\/manrope-latin-wght-normal-[\w-]+\.woff2$/,
  /^assets\/cormorant-garamond-latin-500-normal-[\w-]+\.woff2$/,
  /^assets\/cormorant-garamond-latin-600-normal-[\w-]+\.woff2$/,
]

function preloadCriticalFonts(): Plugin {
  return {
    name: 'preload-critical-fonts',
    apply: 'build',
    transformIndexHtml: {
      order: 'post',
      handler(_html, ctx) {
        const files = Object.keys(ctx.bundle ?? {})
        return criticalFonts.flatMap((pattern) => {
          const file = files.find((name) => pattern.test(name))
          if (!file) {
            console.warn(`[preload-critical-fonts] No font file matches ${pattern}`)
            return []
          }
          return [
            {
              tag: 'link',
              attrs: {
                rel: 'preload',
                href: `/${file}`,
                as: 'font',
                type: 'font/woff2',
                crossorigin: '',
              },
              injectTo: 'head' as const,
            },
          ]
        })
      },
    },
  }
}

/*
 * The website's public address, e.g. SITE_URL=https://www.example.co.ke
 * (set it in the hosting provider's build settings, or in .env.production).
 *
 * When SITE_URL is set:
 * - the og:image tag in index.html becomes a full web address, which link
 *   previews need;
 * - the address is passed to the app as import.meta.env.SITE_URL, so each
 *   page can add its own og:url and canonical link (Seo.tsx).
 * index.html itself gets no og:url or canonical link: the same file is served
 * for every page, so any address written into it would be wrong for all but
 * one page. While SITE_URL is unset (the domain is not decided yet) the image
 * keeps its relative address and no page address is ever guessed.
 */
function siteUrl(): Plugin {
  let origin: string | null = null
  return {
    name: 'site-url',
    config(_config, { mode }) {
      const value = loadEnv(mode, process.cwd(), 'SITE_').SITE_URL?.trim()
      if (value) {
        const url = new URL(value)
        if (url.protocol !== 'https:' && url.protocol !== 'http:') {
          throw new Error(`SITE_URL must start with https:// (got "${value}")`)
        }
        origin = url.origin
      }
      // Available in the app as import.meta.env.SITE_URL ('' while unset).
      return { define: { 'import.meta.env.SITE_URL': JSON.stringify(origin ?? '') } }
    },
    transformIndexHtml(html) {
      if (!origin) return html
      return html.replace(
        /(<meta property="og:image" content=")(\/[^"]*)"/,
        (_match, start: string, path: string) => `${start}${origin}${path}"`,
      )
    },
  }
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss(), preloadCriticalFonts(), siteUrl()],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
})
