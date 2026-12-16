"use client"

import { ScreenshotLightbox } from "@/components/global/ScreenshotLightbox"
import { triggerHaptic } from "@/lib/haptics"
import type { Screenshot } from "@/lib/screenshots"
import Image from "next/image"
import { useState } from "react"

export function MockupStrip({
  title,
  screenshots,
}: {
  title: string
  screenshots: Screenshot[]
}) {
  const [open, setOpen] = useState<number | null>(null)
  const [opener, setOpener] = useState<HTMLButtonElement | null>(null)

  return (
    <div className="cut min-w-0 bg-sunk">
      <ul
        aria-label={`${title} screens`}
        className="flex snap-x scroll-px-6 gap-8 overflow-x-auto overscroll-x-contain px-6 py-9 [scrollbar-color:var(--line)_transparent] [scrollbar-width:thin]"
      >
        {screenshots.map((shot, index) => (
          <li key={shot.src} className="shrink-0 snap-start">
            <button
              type="button"
              aria-haspopup="dialog"
              aria-label={`Enlarge: ${shot.alt}`}
              onClick={(event) => {
                triggerHaptic("selection")
                setOpener(event.currentTarget)
                setOpen(index)
              }}
              className="block cursor-zoom-in transition-transform hover:-translate-y-0.5 motion-reduce:transition-none"
            >
              <Image
                src={shot.src}
                alt=""
                width={shot.width}
                height={shot.height}
                loading="lazy"
                draggable={false}
                className="h-[clamp(200px,24vw,300px)] w-auto max-w-none"
              />
            </button>
          </li>
        ))}
      </ul>
      <ScreenshotLightbox
        title={title}
        screenshots={screenshots}
        index={open}
        onClose={() => setOpen(null)}
        returnFocusTo={opener}
      />
    </div>
  )
}
