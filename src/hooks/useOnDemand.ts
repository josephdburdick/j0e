import {
  type ComponentType,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react"

/**
 * Loads a component the first time `request` is called, instead of with the
 * page. `request` resolves to false when the chunk fails to load (offline, or
 * a deploy replaced it) while the caller is still mounted, so the caller can
 * fall back to a page load. React.lazy would hand the rejection to the global
 * error page. Turbopack caches a failed chunk for the life of the page, so
 * later calls stay false until a reload.
 */
export default function useOnDemand<P extends object>(
  load: () => Promise<ComponentType<P>>,
) {
  const [Component, setComponent] = useState<ComponentType<P> | null>(null)
  const mounted = useRef(true)
  useEffect(() => {
    mounted.current = true
    return () => {
      mounted.current = false
    }
  }, [])
  const request = useCallback(
    () =>
      load().then(
        (loaded) => {
          if (mounted.current) setComponent(() => loaded)
          return true
        },
        () => !mounted.current,
      ),
    [load],
  )
  return [Component, request] as const
}
