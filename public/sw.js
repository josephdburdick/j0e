// Pages: network first, so a deploy is never hidden behind a cached page;
// the cache only answers when the network can't. Hashed build assets: cache
// first, since their URLs change when their content does. Everything else
// same-origin: served from cache and refreshed behind the scenes.

const PAGES = "pages-v1"
const ASSETS = "assets-v1"
const META = "meta-v1"
const OFFLINE_PAGES = ["/", "/posts", "/resume", "/links"]
const MAX_ASSETS = 300
const LAST_SEEN = "/__posts-last-seen"
const FEED =
  "https://public.api.bsky.app/xrpc/app.bsky.feed.getAuthorFeed?actor=j0e.me&filter=posts_no_replies&limit=10"

let lastRefresh = 0

self.addEventListener("install", (event) => {
  event.waitUntil(cachePages().finally(() => self.skipWaiting()))
})

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      const keep = new Set([PAGES, ASSETS, META])
      for (const key of await caches.keys()) {
        if (!keep.has(key)) await caches.delete(key)
      }
      await self.clients.claim()
    })(),
  )
})

self.addEventListener("message", (event) => {
  if (event.data?.type !== "refresh") return
  if (Date.now() - lastRefresh < 60 * 60 * 1000) return
  lastRefresh = Date.now()
  event.waitUntil(cachePages())
})

self.addEventListener("periodicsync", (event) => {
  if (event.tag === "posts") event.waitUntil(updateBadge())
})

self.addEventListener("fetch", (event) => {
  const { request } = event
  if (request.method !== "GET") return
  const url = new URL(request.url)
  if (url.origin !== self.location.origin) return
  if (url.pathname.startsWith("/api/")) return

  if (request.mode === "navigate") {
    event.respondWith(page(request, url))
  } else if (url.searchParams.has("_rsc") || request.headers.has("RSC")) {
    event.respondWith(networkFirst(request, PAGES))
  } else if (url.pathname.startsWith("/_next/static/")) {
    event.respondWith(cacheFirst(request))
  } else {
    event.respondWith(staleWhileRevalidate(request, event))
  }
})

function pageKey(pathname) {
  return pathname.length > 1 ? pathname.replace(/\/$/, "") : pathname
}

// A redirected response can't answer a navigation, so store a plain copy.
async function plain(response) {
  if (!response.redirected) return response
  return new Response(await response.blob(), {
    status: response.status,
    statusText: response.statusText,
    headers: response.headers,
  })
}

async function cachePages() {
  const pages = await caches.open(PAGES)
  const assets = await caches.open(ASSETS)
  await Promise.all(
    OFFLINE_PAGES.map(async (path) => {
      try {
        const response = await fetch(path, { cache: "no-cache" })
        if (!response.ok) return
        const html = await response.clone().text()
        await pages.put(path, await plain(response))
        const urls = new Set(html.match(/\/_next\/static\/[^"'\s)\\]+/g) ?? [])
        await Promise.all(
          [...urls].map(async (asset) => {
            if (await assets.match(asset)) return
            const res = await fetch(asset)
            if (res.ok) await assets.put(asset, res)
          }),
        )
      } catch {
        // Offline during install or refresh: keep what is cached.
      }
    }),
  )
  await trim(assets)
}

async function page(request, url) {
  const cache = await caches.open(PAGES)
  const key = pageKey(url.pathname)
  try {
    const response = await fetch(request)
    if (response.ok) cache.put(key, await plain(response.clone()))
    return response
  } catch {
    return (
      (await cache.match(key)) ?? (await cache.match("/")) ?? Response.error()
    )
  }
}

async function networkFirst(request, name) {
  const cache = await caches.open(name)
  try {
    const response = await fetch(request)
    if (response.ok) cache.put(request, response.clone())
    return response
  } catch {
    return (await cache.match(request)) ?? Response.error()
  }
}

async function cacheFirst(request) {
  const cache = await caches.open(ASSETS)
  const cached = await cache.match(request)
  if (cached) return cached
  const response = await fetch(request)
  if (response.ok) {
    await cache.put(request, response.clone())
    trim(cache)
  }
  return response
}

async function staleWhileRevalidate(request, event) {
  const cache = await caches.open(ASSETS)
  const cached = await cache.match(request)
  const fresh = fetch(request)
    .then((response) => {
      if (response.ok) cache.put(request, response.clone())
      return response
    })
    .catch(() => cached ?? Response.error())
  if (cached) {
    event.waitUntil(fresh)
    return cached
  }
  return fresh
}

// Keys come back in insertion order, so the oldest go first.
async function trim(cache) {
  const keys = await cache.keys()
  for (const key of keys.slice(0, Math.max(0, keys.length - MAX_ASSETS))) {
    await cache.delete(key)
  }
}

async function updateBadge() {
  if (!self.navigator.setAppBadge) return
  const seen = await (await caches.open(META)).match(LAST_SEEN)
  if (!seen) return
  const lastSeen = Date.parse(await seen.text())
  const response = await fetch(FEED)
  if (!response.ok) return
  const { feed = [] } = await response.json()
  const newer = feed.filter((item) => {
    if (item.reason || item.post?.record?.reply) return false
    const created = item.post?.record?.createdAt ?? item.post?.indexedAt
    return Date.parse(created) > lastSeen
  }).length
  if (newer) await self.navigator.setAppBadge(newer)
  else await self.navigator.clearAppBadge()
}
