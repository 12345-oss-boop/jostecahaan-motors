/**
 * Shown on a first visit to /admin while its code downloads (React Router's
 * `HydrateFallback`). Kept tiny and outside the lazy admin bundle.
 */
export function AdminRouteLoading() {
  return (
    <div className="grid min-h-dvh place-items-center bg-ink" aria-busy="true">
      <div className="flex flex-col items-center gap-5">
        <img
          src="/brand/monogram-on-dark.webp"
          width={200}
          height={132}
          alt=""
          className="h-12 w-auto animate-pulse"
        />
        <output className="text-xs font-semibold tracking-label text-ivory-muted uppercase">
          Loading admin…
        </output>
      </div>
    </div>
  )
}
