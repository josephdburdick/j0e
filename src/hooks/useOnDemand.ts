import { type ComponentType, useCallback, useState } from "react"

/**
 * Loads a component the first time `request` is called, instead of with the
 * page. `request` resolves to false when the chunk fails to load (offline, or
 * a deploy replaced it), so the caller can fall back to a page load. React.lazy
 * would hand the rejection to the global error page. Turbopack caches a failed
 * chunk for the life of the page, so later calls stay false until a reload.
 */
export default function useOnDemand<P extends object>(
  load: () => Promise<ComponentType<P>>,
) {
  const [Component, setComponent] = useState<ComponentType<P> | null>(null)
  const request = useCallback(
    () =>
      load().then(
        (loaded) => {
          setComponent(() => loaded)
          return true
        },
        () => false,
      ),
    [load],
  )
  return [Component, request] as const
}
