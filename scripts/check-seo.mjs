#!/usr/bin/env node
// Fails when a built page lacks a title, a description, its own canonical
// URL or its JSON-LD, or shares a title or description with another page.
// Run after `next build`.
import { readFileSync, readdirSync } from "node:fs"
import { join, relative } from "node:path"

import { checkSite } from "../src/lib/seoCheck.mjs"

const OUT = "out"
// Error pages are never indexed.
const SKIP = new Set(["404.html", "_not-found.html"])

const pages = readdirSync(OUT, { recursive: true, encoding: "utf8" })
  .filter((file) => file.endsWith(".html") && !SKIP.has(file))
  .sort()
  .map((file) => {
    const name = relative(".", file).replace(/\.html$/, "")
    return {
      path: name === "index" ? "/" : `/${name}`,
      html: readFileSync(join(OUT, file), "utf8"),
    }
  })

if (pages.length === 0) {
  console.log("FAIL no built pages found in out/")
  process.exit(1)
}
const problems = checkSite(pages)
for (const problem of problems) console.log(`FAIL ${problem}`)
console.log(
  problems.length
    ? `${problems.length} problem${problems.length === 1 ? "" : "s"} on ${pages.length} pages`
    : `ok   ${pages.length} pages have a title, description, canonical URL and JSON-LD`,
)
process.exit(problems.length ? 1 : 0)
