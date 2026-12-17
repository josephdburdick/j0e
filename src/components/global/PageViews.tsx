"use client"

import { viaFrom } from "@/lib/startForm"
import { usePathname } from "next/navigation"
import { useEffect } from "react"

function optedOut() {
  const nav = navigator as Navigator & { globalPrivacyControl?: boolean }
  return nav.doNotTrack === "1" || nav.globalPrivacyControl === true
}

/**
 * Sends one beacon per page view to /api/event: the path and, on /start,
 * the CTA it came from. No cookies, storage or identifiers, and nothing
 * when the browser asks not to be tracked. Production only.
 */
export function PageViews() {
  const pathname = usePathname()

  useEffect(() => {
    if (process.env.NODE_ENV !== "production" || optedOut()) return
    const path = pathname.length > 1 ? pathname.replace(/\/$/, "") : pathname
    const body = JSON.stringify({
      type: "view",
      path,
      from: viaFrom(window.location.search),
    })
    navigator.sendBeacon?.("/api/event", body)
  }, [pathname])

  return null
}
