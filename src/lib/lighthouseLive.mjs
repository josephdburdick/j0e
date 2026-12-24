/**
 * Turns Lighthouse runs of the live site into medians, a history record and
 * a report. Plain ESM with no imports, so `node --test` runs it.
 */

/** The lowest median score, out of 100, a page may have in any category. */
export const BAR = 95

export const CATEGORIES = [
  ["performance", "Performance"],
  ["accessibility", "Accessibility"],
  ["best-practices", "Best practices"],
  ["seo", "SEO"],
]

/** The middle value; the lower middle when the count is even. */
export function median(values) {
  const sorted = [...values].sort((a, b) => a - b)
  return sorted[Math.floor((sorted.length - 1) / 2)]
}

/** Page URLs from a sitemap's XML. */
export function sitemapUrls(xml) {
  return [...xml.matchAll(/<loc>\s*([^<\s]+)\s*<\/loc>/g)].map(
    (match) => match[1],
  )
}

/**
 * Whether a run has every score and metric. Lighthouse can exit cleanly with
 * a null score, for instance when it never saw a largest paint.
 * @param {object} run a Lighthouse JSON result
 */
export function isComplete(run) {
  const number = (value) => typeof value === "number" && !Number.isNaN(value)
  return (
    CATEGORIES.every(([id]) => number(run.categories?.[id]?.score)) &&
    ["largest-contentful-paint", "cumulative-layout-shift"].every((id) =>
      number(run.audits?.[id]?.numericValue),
    )
  )
}

/**
 * Medians across one page's runs.
 * @param {object[]} runs Lighthouse JSON results
 */
export function summarize(runs) {
  const scores = Object.fromEntries(
    CATEGORIES.map(([id]) => [
      id,
      median(runs.map((run) => Math.round(run.categories[id].score * 100))),
    ]),
  )
  const metric = (id) => median(runs.map((run) => run.audits[id].numericValue))
  return {
    ...scores,
    lcp: Math.round(metric("largest-contentful-paint")),
    cls: Number(metric("cumulative-layout-shift").toFixed(3)),
    runs: runs.length,
  }
}

/**
 * Each page and category whose median is under the bar.
 * @param {Record<string, ReturnType<typeof summarize>>} pages keyed by site path
 */
export function belowBar(pages, bar = BAR) {
  const low = []
  for (const [path, summary] of Object.entries(pages)) {
    for (const [id, label] of CATEGORIES) {
      if (summary[id] < bar) low.push({ path, category: label, score: summary[id] })
    }
  }
  return low
}

/**
 * @param {{ date: string, sha: string, pages: Record<string, ReturnType<typeof summarize>> }} record
 */
export function reportMarkdown(record, bar = BAR) {
  const low = belowBar(record.pages, bar)
  const lines = [
    `Mobile Lighthouse on the live site, ${record.date.slice(0, 10)}, commit ${record.sha.slice(0, 7)}. Each number is the median of the page's runs.`,
    "",
    "| Page | Performance | Accessibility | Best practices | SEO | LCP | CLS |",
    "|---|---|---|---|---|---|---|",
  ]
  for (const [path, page] of Object.entries(record.pages)) {
    lines.push(
      `| ${path} | ${CATEGORIES.map(([id]) => page[id]).join(" | ")} | ${(page.lcp / 1000).toFixed(1)} s | ${page.cls} |`,
    )
  }
  lines.push("")
  if (low.length) {
    lines.push(`Under ${bar}:`, "")
    for (const item of low)
      lines.push(`- ${item.path}: ${item.category} ${item.score}`)
  } else {
    lines.push(`Every page is at ${bar} or above in every category.`)
  }
  return lines.join("\n")
}
