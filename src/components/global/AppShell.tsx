"use client"

import useUnreadPosts from "@/hooks/useUnreadPosts"
import { useEffect } from "react"

type PeriodicSync = {
  register: (tag: string, options: { minInterval: number }) => Promise<void>
}

async function register() {
  const registration = await navigator.serviceWorker.register("/sw.js")
  await navigator.serviceWorker.ready
  registration.active?.postMessage({ type: "refresh" })

  const periodicSync = (
    registration as ServiceWorkerRegistration & { periodicSync?: PeriodicSync }
  ).periodicSync
  if (!periodicSync) return
  const { state } = await navigator.permissions.query({
    name: "periodic-background-sync" as PermissionName,
  })
  if (state === "granted") {
    await periodicSync.register("posts", { minInterval: 12 * 60 * 60 * 1000 })
  }
}

/**
 * Registers the service worker (production only: in dev it would cache
 * pages under hot reload) and keeps the home-screen icon's badge in step
 * with unread posts while the app is open. Between visits, public/sw.js
 * updates the badge where the browser allows periodic background sync.
 */
export function AppShell() {
  const unread = useUnreadPosts()

  useEffect(() => {
    if (process.env.NODE_ENV !== "production") return
    if (!("serviceWorker" in navigator)) return
    register().catch(() => {})
  }, [])

  useEffect(() => {
    if (!("setAppBadge" in navigator)) return
    const update = unread ? navigator.setAppBadge() : navigator.clearAppBadge()
    update.catch(() => {})
  }, [unread])

  return null
}
