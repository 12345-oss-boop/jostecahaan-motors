/// <reference types="vite/client" />

interface ImportMetaEnv {
  /**
   * The website's public address, e.g. "https://www.example.co.ke", or '' while
   * the domain is not decided. Set by the site-url plugin in vite.config.ts.
   */
  readonly SITE_URL: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
