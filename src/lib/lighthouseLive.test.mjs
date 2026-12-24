import assert from "node:assert/strict"
import { test } from "node:test"

import {
  belowBar,
  isComplete,
  median,
  reportMarkdown,
  sitemapUrls,
  summarize,
} from "./lighthouseLive.mjs"

const run = (performance, lcp, cls = 0) => ({
  categories: {
    performance: { score: performance / 100 },
    accessibility: { score: 1 },
    "best-practices": { score: 1 },
    seo: { score: 1 },
  },
  audits: {
    "largest-contentful-paint": { numericValue: lcp },
    "cumulative-layout-shift": { numericValue: cls },
  },
})

test("median takes the middle run, so one bad run doesn't count", () => {
  assert.equal(median([99, 89, 98]), 98)
  assert.equal(median([91]), 91)
  assert.equal(median([99, 89]), 89)
})

test("sitemap URLs are read from loc tags", () => {
  const xml =
    "<urlset><url><loc>https://j0e.me</loc></url><url><loc>https://j0e.me/posts</loc></url></urlset>"
  assert.deepEqual(sitemapUrls(xml), ["https://j0e.me", "https://j0e.me/posts"])
})

test("a page's summary is the median of each score and metric", () => {
  const summary = summarize([run(99, 1700), run(89, 1800, 0.01), run(98, 1650)])
  assert.equal(summary.performance, 98)
  assert.equal(summary.accessibility, 100)
  assert.equal(summary.lcp, 1700)
  assert.equal(summary.cls, 0)
  assert.equal(summary.runs, 3)
})

test("only medians under the bar are reported", () => {
  const pages = {
    "/": summarize([run(99, 1700)]),
    "/posts": summarize([run(93, 2600)]),
  }
  assert.deepEqual(belowBar(pages), [
    { path: "/posts", category: "Performance", score: 93 },
  ])
  assert.deepEqual(belowBar(pages, 90), [])
})

test("the report has a row per page and names what's under the bar", () => {
  const record = {
    date: "2026-12-24T10:00:00.000Z",
    sha: "50ab200aaaaaaaa",
    pages: {
      "/": summarize([run(99, 1700)]),
      "/posts": summarize([run(93, 2600)]),
    },
  }
  const report = reportMarkdown(record)
  assert.match(report, /2026-12-24, commit 50ab200/)
  assert.match(report, /\| \/ \| 99 \| 100 \| 100 \| 100 \| 1\.7 s \| 0 \|/)
  assert.match(report, /- \/posts: Performance 93/)
  assert.match(
    reportMarkdown({ ...record, pages: { "/": record.pages["/"] } }),
    /Every page is at 95 or above/,
  )
})

test("a run with a null score or a missing metric is not complete", () => {
  assert.equal(isComplete(run(99, 1700)), true)
  const noScore = run(99, 1700)
  noScore.categories.performance.score = null
  assert.equal(isComplete(noScore), false)
  const noShift = run(99, 1700)
  delete noShift.audits["cumulative-layout-shift"].numericValue
  assert.equal(isComplete(noShift), false)
})
