#!/usr/bin/env node
// Retakes the screenshots in src/api/apps.md that name a `capture` URL,
// keeps a retake only when it differs enough from the file in the repo, and
// checks that every link in src/api/*.md still loads. Writes a Markdown
// report, and `changed` and `broken` to $GITHUB_OUTPUT when it is set.
//
// Usage: node scripts/freshness.mjs [--report <file>] [--dry-run]
//   --dry-run   compare and report, but leave the image files alone
import fm from "front-matter"
import { appendFileSync, readFileSync, readdirSync, writeFileSync } from "node:fs"
import { join } from "node:path"
import { chromium, devices } from "playwright"

import {
  CHANGED_SHARE,
  VIEWPORTS,
  linkState,
  linksIn,
  reportMarkdown,
  shotsToRetake,
  staleNumbers,
} from "../src/lib/freshness.mjs"

const args = process.argv.slice(2)
const dryRun = args.includes("--dry-run")
const reportPath = args.includes("--report")
  ? args[args.indexOf("--report") + 1]
  : null

const API = "src/api"
// Pages keep drawing after `load`: map tiles, a globe, web fonts.
const SETTLE_MS = 8000
const LINK_TIMEOUT_MS = 20000
const LINKS_AT_ONCE = 8
const WEBP_QUALITY = 0.82

const content = fm(readFileSync(join(API, "apps.md"), "utf8")).attributes
const { retake, skipped } = shotsToRetake(content)

const browser = await chromium.launch()

async function capture(shot) {
  const viewport = VIEWPORTS[shot.kind]
  const context = await browser.newContext({
    ...(shot.kind === "mobile" ? devices["iPhone 15 Pro"] : {}),
    viewport: { width: viewport.width, height: viewport.height },
    deviceScaleFactor: viewport.scale,
    colorScheme: shot.capture.scheme,
  })
  try {
    const page = await context.newPage()
    await page.goto(shot.capture.url, { waitUntil: "load", timeout: 60000 })
    await page.waitForTimeout(SETTLE_MS)
    return {
      png: await page.screenshot(),
      text: await page.evaluate(() => document.body.innerText),
    }
  } finally {
    await context.close()
  }
}

// The browser decodes, compares and encodes, so the job needs no image
// library: both pictures go onto a canvas, and the new one comes back as WebP.
const compare = await browser.newPage()
async function diff(oldWebp, newPng) {
  return compare.evaluate(
    async ({ before, after, quality }) => {
      const load = async (dataUrl) => {
        const image = new Image()
        image.src = dataUrl
        await image.decode()
        const canvas = document.createElement("canvas")
        canvas.width = image.naturalWidth
        canvas.height = image.naturalHeight
        const context = canvas.getContext("2d")
        context.drawImage(image, 0, 0)
        return { canvas, context }
      }
      const next = await load(after)
      const webp = next.canvas.toDataURL("image/webp", quality).split(",")[1]
      const { width, height } = next.canvas
      const previous = await load(before)
      if (previous.canvas.width !== width || previous.canvas.height !== height)
        return { share: 1, webp, width, height }
      const a = previous.context.getImageData(0, 0, width, height).data
      const b = next.context.getImageData(0, 0, width, height).data
      let differing = 0
      for (let i = 0; i < a.length; i += 4) {
        const delta = Math.max(
          Math.abs(a[i] - b[i]),
          Math.abs(a[i + 1] - b[i + 1]),
          Math.abs(a[i + 2] - b[i + 2]),
        )
        if (delta > 48) differing++
      }
      return { share: differing / (width * height), webp, width, height }
    },
    {
      before: `data:image/webp;base64,${oldWebp.toString("base64")}`,
      after: `data:image/png;base64,${newPng.toString("base64")}`,
      quality: WEBP_QUALITY,
    },
  )
}

const changed = []
const same = []
const failed = []
for (const shot of retake) {
  const file = join("public", shot.src)
  try {
    const { png, text } = await capture(shot)
    const result = await diff(readFileSync(file), png)
    if (result.share < CHANGED_SHARE) {
      same.push(shot)
      console.log(`same     ${shot.src} (${(result.share * 100).toFixed(1)}%)`)
      continue
    }
    const entry = {
      ...shot,
      url: shot.capture.url,
      share: result.share,
      stale: staleNumbers(shot.alt ?? "", text),
    }
    if (!dryRun) writeFileSync(file, Buffer.from(result.webp, "base64"))
    changed.push(entry)
    console.log(`changed  ${shot.src} (${(result.share * 100).toFixed(1)}%)`)
  } catch (error) {
    failed.push({ ...shot, error: String(error.message).split("\n")[0] })
    console.log(`failed   ${shot.src}`)
  }
}
await browser.close()

const urls = [
  ...new Set(
    readdirSync(API)
      .filter((file) => file.endsWith(".md"))
      .flatMap((file) => linksIn(readFileSync(join(API, file), "utf8"))),
  ),
].sort()

async function status(url) {
  try {
    const response = await fetch(url, {
      redirect: "follow",
      signal: AbortSignal.timeout(LINK_TIMEOUT_MS),
      headers: { "user-agent": "Mozilla/5.0 (compatible; link-check)" },
    })
    await response.body?.cancel()
    return response.status
  } catch {
    return null
  }
}

// One slow answer shouldn't fail the week's run, so a broken link gets a
// second try before it is reported.
async function check(url) {
  let answer = await status(url)
  if (linkState(answer) === "broken") answer = await status(url)
  return { url, status: answer, state: linkState(answer) }
}

const links = []
for (let start = 0; start < urls.length; start += LINKS_AT_ONCE)
  links.push(
    ...(await Promise.all(urls.slice(start, start + LINKS_AT_ONCE).map(check))),
  )
for (const link of links.filter((link) => link.state !== "ok"))
  console.log(`${link.state.padEnd(8)} ${link.url} (${link.status ?? "no answer"})`)

const broken = links.some((link) => link.state === "broken")
const report = reportMarkdown({
  repo: process.env.GITHUB_REPOSITORY ?? "josephdburdick/j0e",
  before: process.env.GITHUB_SHA ?? "main",
  after: process.env.FRESHNESS_BRANCH ?? "main",
  changed,
  same,
  skipped,
  failed,
  links,
})
if (reportPath) writeFileSync(reportPath, report)
else console.log(`\n${report}`)

if (process.env.GITHUB_OUTPUT)
  appendFileSync(
    process.env.GITHUB_OUTPUT,
    `changed=${changed.length > 0}\nbroken=${broken || failed.length > 0}\n`,
  )
