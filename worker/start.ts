import type { SiteEvent } from "../src/lib/events.ts"
import {
  type Answers,
  type Errors,
  LIMITS,
  SENDER,
  buildEmail,
  toAnswers,
  validateAll,
} from "../src/lib/startForm.ts"
import { type InquiryDb, markInquiry, saveInquiry } from "./inquiries.ts"

type EmailAddress = { email: string; name: string }

export interface Env {
  ASSETS: { fetch(request: Request): Promise<Response> }
  EMAIL: {
    send(message: {
      from: EmailAddress
      to: string
      replyTo: EmailAddress
      subject: string
      text: string
      html: string
    }): Promise<{ messageId: string }>
  }
  CONTACT_TO: string
  TURNSTILE_SECRET: string
  /** D1 database `j0e`: a copy of every inquiry that passes Turnstile. */
  DB?: InquiryDb
  /** Workers Analytics Engine; absent in tests and local dev without it. */
  EVENTS?: {
    writeDataPoint(point: { blobs: string[]; indexes: string[] }): void
  }
}

/** Counts an event: blobs are type, path and source, in that order. */
export function record(env: Env, event: SiteEvent) {
  env.EVENTS?.writeDataPoint({
    blobs: [event.type, event.path, event.from ?? ""],
    indexes: [event.type],
  })
}

/** `website` is a honeypot: people never see it, so any value means a bot. */
export type StartRequest = { answers: Answers; token: string; website?: string }

export type StartResponse =
  | { ok: true }
  | {
      ok: false
      error: "invalid" | "origin" | "turnstile" | "send"
      fields?: Errors
    }

const ORIGINS = ["https://j0e.me", "https://www.j0e.me"]
const SITEVERIFY = "https://challenges.cloudflare.com/turnstile/v0/siteverify"

const reply = (status: number, body: StartResponse) =>
  Response.json(body, { status })

// Same-origin also covers `wrangler dev`, which rewrites both the URL and Origin.
export function originAllowed(request: Request) {
  const origin = request.headers.get("Origin") ?? ""
  return ORIGINS.includes(origin) || origin === new URL(request.url).origin
}

async function verifyTurnstile(
  token: string,
  request: Request,
  env: Env,
  fetchImpl: typeof fetch,
) {
  const form = new FormData()
  form.append("secret", env.TURNSTILE_SECRET)
  form.append("response", token)
  const ip = request.headers.get("CF-Connecting-IP")
  if (ip) form.append("remoteip", ip)
  try {
    const response = await fetchImpl(SITEVERIFY, { method: "POST", body: form })
    const result = (await response.json()) as { success?: boolean }
    return result.success === true
  } catch {
    return false
  }
}

export async function handleStart(
  request: Request,
  env: Env,
  fetchImpl: typeof fetch = fetch,
): Promise<Response> {
  if (request.method !== "POST") {
    return new Response(null, { status: 405, headers: { Allow: "POST" } })
  }
  if (!originAllowed(request)) {
    return reply(403, { ok: false, error: "origin" })
  }

  const declared = Number(request.headers.get("content-length") ?? 0)
  if (declared > LIMITS.body) return reply(400, { ok: false, error: "invalid" })
  const raw = await request.text()
  if (new TextEncoder().encode(raw).length > LIMITS.body) {
    return reply(400, { ok: false, error: "invalid" })
  }

  let body: Partial<Record<keyof StartRequest, unknown>>
  try {
    const parsed: unknown = JSON.parse(raw)
    if (!parsed || typeof parsed !== "object") throw new Error("not an object")
    body = parsed as typeof body
  } catch {
    return reply(400, { ok: false, error: "invalid" })
  }

  // Bots that fill the honeypot get the same answer as people, so they don't retry.
  if (typeof body.website === "string" && body.website.trim()) {
    return reply(200, { ok: true })
  }

  const token = typeof body.token === "string" ? body.token : ""
  if (!token || !(await verifyTurnstile(token, request, env, fetchImpl))) {
    return reply(403, { ok: false, error: "turnstile" })
  }

  const answers = toAnswers(body.answers)
  const fields = validateAll(answers)
  if (Object.keys(fields).length > 0) {
    return reply(400, { ok: false, error: "invalid", fields })
  }

  const id = await saveInquiry(env.DB, answers)
  const email = buildEmail(answers)
  try {
    await env.EMAIL.send({
      from: SENDER,
      to: env.CONTACT_TO,
      replyTo: email.replyTo,
      subject: email.subject,
      text: email.text,
      html: email.html,
    })
  } catch (error) {
    const code = (error as { code?: string })?.code ?? "unknown"
    console.error("start: send failed", code)
    await markInquiry(env.DB, id, `send: ${code}`)
    record(env, { type: "failed", path: "/start", from: answers.via })
    return reply(502, { ok: false, error: "send" })
  }

  await markInquiry(env.DB, id, null)
  record(env, { type: "submit", path: "/start", from: answers.via })
  return reply(200, { ok: true })
}
