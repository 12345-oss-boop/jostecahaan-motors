import { fileURLToPath, URL } from 'node:url'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig, type Plugin } from 'vite'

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

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss(), preloadCriticalFonts()],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
})
