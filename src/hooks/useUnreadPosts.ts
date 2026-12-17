"use client"

import useBlueskyPosts from "@/hooks/useBlueskyPosts"
import { hasUnread } from "@/lib/bottomMenu"
import { usePathname } from "next/navigation"
import { useEffect, useSyncExternalStore } from "react"

const KEY = "posts-last-seen"

/** Where public/sw.js reads the last-seen time for the background badge. */
const SW_CACHE = "meta-v1"
const SW_KEY = "/__posts-last-seen"
const listeners = new Set<() => void>()

function read(): string | null {
  try {
    return window.localStorage.getItem(KEY)
  } catch {
    return null
  }
}

function mirror(value: string) {
  window.caches
    ?.open(SW_CACHE)
    .then((cache) => cache.put(SW_KEY, new Response(value)))
    .catch(() => {})
}

function write(value: string) {
  try {
    window.localStorage.setItem(KEY, value)
  } catch {
    // Private mode or blocked storage: the dot just never shows.
  }
  mirror(value)
  listeners.forEach((listener) => listener())
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  window.addEventListener("storage", listener)
  return () => {
    listeners.delete(listener)
    window.removeEventListener("storage", listener)
  }
}

/**
 * Whether a post newer than the reader's last visit to /posts exists.
 * A first visit records the visit time rather than the newest post: the
 * static snapshot can be older than the live feed, and a new reader
 * shouldn't be greeted with a dot for a post from before they arrived.
 */
export default function useUnreadPosts(): boolean {
  const { posts } = useBlueskyPosts()
  const latest = posts[0]?.createdAt
  const onPosts = usePathname().startsWith("/posts")
  const lastSeen = useSyncExternalStore(subscribe, read, () => null)

  useEffect(() => {
    const seen = read()
    if (!seen) write(new Date().toISOString())
    else if (onPosts) write(new Date().toISOString())
    else mirror(seen)
  }, [latest, onPosts])

  return !onPosts && hasUnread(latest, lastSeen)
}
