"use client"

import { SCROLL_STEP, nextMenuHidden } from "@/lib/bottomMenu"
import { useEffect, useState } from "react"

/** Hides on scroll down and shows on scroll up; never hides for reduced motion. */
export default function useMenuHidden(): boolean {
  const [hidden, setHidden] = useState(false)

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)")
    let anchorY = window.scrollY
    let current = false
    let frame = 0

    const update = () => {
      frame = 0
      const y = window.scrollY
      const maxY = document.documentElement.scrollHeight - window.innerHeight
      const next = reduce.matches
        ? false
        : nextMenuHidden(current, anchorY, y, maxY)
      if (Math.abs(y - anchorY) >= SCROLL_STEP || next !== current) anchorY = y
      if (next !== current) {
        current = next
        setHidden(next)
      }
    }
    const onScroll = () => {
      frame ||= requestAnimationFrame(update)
    }

    window.addEventListener("scroll", onScroll, { passive: true })
    reduce.addEventListener("change", update)
    return () => {
      window.removeEventListener("scroll", onScroll)
      reduce.removeEventListener("change", update)
      cancelAnimationFrame(frame)
    }
  }, [])

  return hidden
}
