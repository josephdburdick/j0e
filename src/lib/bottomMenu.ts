/** Scroll distance in px that counts as a direction change. */
export const SCROLL_STEP = 8

/** Within this many px of the top, the menu always shows. */
export const TOP_ZONE = 64

/**
 * Whether the bottom menu should be hidden after the page scrolls from
 * `anchorY` to `y`. Scrolling down hides it, scrolling up shows it, and it
 * always shows near the top and at the very bottom of the page, where the
 * footer would otherwise end under nothing. Moves smaller than SCROLL_STEP
 * keep the current state so a resting finger doesn't flicker it.
 */
export function nextMenuHidden(
  hidden: boolean,
  anchorY: number,
  y: number,
  maxY: number,
): boolean {
  if (y <= TOP_ZONE || y >= maxY - 2) return false
  if (Math.abs(y - anchorY) < SCROLL_STEP) return hidden
  return y > anchorY
}

/** True when the newest post is newer than the last one the reader saw. */
export function hasUnread(
  latest: string | undefined,
  lastSeen: string | null,
): boolean {
  if (!latest || !lastSeen) return false
  return Date.parse(latest) > Date.parse(lastSeen)
}
