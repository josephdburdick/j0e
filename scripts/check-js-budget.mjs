#!/usr/bin/env node
import { readFileSync } from "node:fs"
import { join } from "node:path"
import { brotliCompressSync } from "node:zlib"

const OUT = "out"
// Kilobytes of brotli-compressed first-load JS allowed per page.
const BUDGETS = {
  "index.html": 150,
  "posts.html": 180,
  "resume.html": 180,
  "links.html": 180,
  "start.html": 180,
}

// Counts the scripts a modern browser downloads on first load, compressed the
// way Cloudflare serves them. noModule polyfills only reach old browsers.
function firstLoadKb(page) {
  const html = readFileSync(join(OUT, page), "utf8")
  const sources = new Set()
  for (const tag of html.matchAll(/<script\b[^>]*>/g)) {
    if (/\bnoModule\b/i.test(tag[0])) continue
    const src = tag[0].match(/\bsrc="(\/_next\/[^"]+\.js)"/)?.[1]
    if (src) sources.add(src)
  }
  let bytes = 0
  for (const src of sources) {
    bytes += brotliCompressSync(readFileSync(join(OUT, src))).length
  }
  return { kb: bytes / 1024, files: sources.size }
}

let failed = false
for (const [page, budget] of Object.entries(BUDGETS)) {
  const { kb, files } = firstLoadKb(page)
  const over = kb > budget
  failed ||= over
  console.log(
    `${over ? "FAIL" : "ok  "} ${page.padEnd(12)} ${kb.toFixed(1).padStart(6)} KB in ${files} scripts (budget ${budget} KB, brotli)`,
  )
}
process.exit(failed ? 1 : 0)
