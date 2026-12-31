#!/usr/bin/env node
// Runs mobile Lighthouse against every page in the live sitemap, several
// times each, and records the medians. Throttling is applied to the real
// load, as lighthouserc.json does for the build: Lighthouse's default
// simulation estimates this site's LCP near 3.3s when the measured value is
// 1.7s. Requests to /api/ and to Cloudflare's Web Analytics beacon are blocked
// so these loads aren't counted as page views in either place; the addtohome
// script still loads, as it does for visitors.
//
// Usage: node scripts/lighthouse-live.mjs [--runs 3] [--out <dir>] [--only /path ...]
// Writes <dir>/record.json and <dir>/report.md, and `low` and `missing`
// (true|false) to $GITHUB_OUTPUT when it is set.
import { execFile } from "node:child_process"
import { appendFileSync, mkdirSync, readFileSync, writeFileSync } from "node:fs"
import { join } from "node:path"
import { promisify } from "node:util"

import {
  belowBar,
  isComplete,
  reportMarkdown,
  sitemapUrls,
  summarize,
} from "../src/lib/lighthouseLive.mjs"

const SITE = "https://j0e.me"
const args = process.argv.slice(2)
const option = (name, fallback) =>
  args.includes(name) ? args[args.indexOf(name) + 1] : fallback
const runs = Number(option("--runs", 3))
const out = option("--out", ".lighthouse-live")
const only = args.includes("--only")
  ? args.slice(args.indexOf("--only") + 1).filter((arg) => !arg.startsWith("--"))
  : null

const run = promisify(execFile)
mkdirSync(out, { recursive: true })

const sitemap = await fetch(`${SITE}/sitemap.xml`)
if (!sitemap.ok) throw new Error(`sitemap.xml answered ${sitemap.status}`)
const paths = sitemapUrls(await sitemap.text())
  .map((url) => new URL(url).pathname)
  .filter((path) => !only || only.includes(path))

async function lighthouse(path, attempt) {
  const file = join(out, `run-${attempt}.json`)
  await run(
    "npx",
    [
      "-y",
      "lighthouse@12",
      `${SITE}${path === "/" ? "" : path}`,
      "--quiet",
      "--throttling-method=devtools",
      "--blocked-url-patterns=*/api/*",
      "--blocked-url-patterns=*cloudflareinsights.com*",
      "--chrome-flags=--headless=new --no-sandbox",
      "--output=json",
      `--output-path=${file}`,
    ],
    { timeout: 180000 },
  )
  const result = JSON.parse(readFileSync(file, "utf8"))
  if (!isComplete(result)) throw new Error("a score or metric is missing")
  return result
}

const pages = {}
for (const path of paths) {
  const results = []
  for (let attempt = 1; attempt <= runs; attempt++) {
    try {
      results.push(await lighthouse(path, attempt))
    } catch (error) {
      console.log(`  run ${attempt} of ${path} failed: ${String(error.message).split("\n")[0]}`)
    }
  }
  if (results.length === 0) {
    console.log(`skipped  ${path}: no run finished`)
    continue
  }
  pages[path] = summarize(results)
  const { performance, lcp } = pages[path]
  console.log(`${String(performance).padStart(3)}  ${path} (LCP ${(lcp / 1000).toFixed(1)} s, ${results.length} runs)`)
}

const record = {
  date: new Date().toISOString(),
  sha: process.env.DEPLOYED_SHA || process.env.GITHUB_SHA || "local",
  pages,
}
const missing = paths.filter((path) => !pages[path])
let report = reportMarkdown(record)
if (missing.length)
  report += `\n\nNo run finished for: ${missing.join(", ")}.`
writeFileSync(join(out, "record.json"), JSON.stringify(record))
writeFileSync(join(out, "report.md"), report)
console.log(`\n${report}`)

if (process.env.GITHUB_OUTPUT)
  appendFileSync(
    process.env.GITHUB_OUTPUT,
    `low=${belowBar(pages).length > 0}\nmissing=${missing.length > 0}\n`,
  )
