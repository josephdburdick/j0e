"use client"

import useBlueskyPosts from "@/hooks/useBlueskyPosts"
import { hasUnread } from "@/lib/bottomMenu"
import { usePathname } from "next/navigation"
import { useEffect, useSyncExternalStore } from "react"

const KEY = "posts-last-seen"
const listeners = new Set<() => void>()

function read(): string | null {
  try {
    return window.localStorage.getItem(KEY)
  } catch {
    return null
  }
}

function write(value: string) {
  try {
    window.localStorage.setItem(KEY, value)
  } catch {
    // Private mode or blocked storage: the dot just never shows.
  }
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
    else if (onPosts && hasUnread(latest, seen)) write(latest!)
  }, [latest, onPosts])

  return !onPosts && hasUnread(latest, lastSeen)
}
