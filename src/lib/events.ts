import { VIA_TAGS, type Via } from "./startForm.ts"

/** `failed` is only ever written by /api/start, never accepted from a beacon. */
export type EventType = "view" | "submit" | "failed"

export type SiteEvent = { type: EventType; path: string; from: Via | null }

// Site paths only: lowercase segments, no query, nothing that could carry
// a visitor's own text into the dataset.
const PATH = /^\/(?:[a-z0-9-]+(?:\/[a-z0-9-]+)*)?$/

/** Validates an untrusted event body; anything unexpected is dropped. */
export function toEvent(input: unknown): SiteEvent | null {
  const body = input as Partial<Record<keyof SiteEvent, unknown>> | null
  if (!body || typeof body !== "object") return null
  if (body.type !== "view" && body.type !== "submit") return null
  if (typeof body.path !== "string" || body.path.length > 80) return null
  if (!PATH.test(body.path)) return null
  const from = VIA_TAGS.find((via) => via === body.from) ?? null
  return { type: body.type, path: body.path, from }
}
