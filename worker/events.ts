import { toEvent } from "../src/lib/events.ts"
import { type Env, originAllowed, record } from "./start.ts"

const MAX_BYTES = 1024

/**
 * Counts a page view sent by the page's beacon. No cookies and no
 * identifiers: an event is its type, a site path and a source tag. It
 * always answers 204 so a bad beacon tells a caller nothing.
 */
export async function handleEvent(request: Request, env: Env) {
  if (request.method !== "POST") return new Response(null, { status: 405 })
  if (!originAllowed(request)) return new Response(null, { status: 204 })
  const raw = await request.text()
  if (raw.length > MAX_BYTES) return new Response(null, { status: 204 })
  let body: unknown
  try {
    body = JSON.parse(raw)
  } catch {
    return new Response(null, { status: 204 })
  }
  const event = toEvent(body)
  // Submissions are counted by /api/start once the email is sent, not by
  // the page, so a beacon can't inflate them.
  if (event?.type === "view") record(env, event)
  return new Response(null, { status: 204 })
}
