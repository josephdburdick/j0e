/**
 * What a search engine needs from each built page. Plain ESM with no
 * imports, so both `node --test` and scripts/check-seo.mjs run it.
 */

export const SITE = "https://j0e.me"

const decode = (value) =>
  value
    .replace(/&quot;/g, '"')
    .replace(/&#x27;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&amp;/g, "&")

/** The JSON-LD type each kind of page must carry besides Person and WebSite. */
function requiredTypes(path) {
  if (path.startsWith("/projects/"))
    return [["SoftwareApplication", "CreativeWork"]]
  if (path.startsWith("/posts/")) return [["SocialMediaPosting"]]
  return []
}

/**
 * @param {string} path the page's site path, "/" for the home page
 * @param {string} html
 * @returns {{ title: string, description: string, problems: string[] }}
 */
export function checkPage(path, html) {
  const problems = []
  const title = decode(html.match(/<title>([\s\S]*?)<\/title>/)?.[1] ?? "")
  const description = decode(
    html.match(/<meta name="description" content="([\s\S]*?)"/)?.[1] ?? "",
  )
  const canonical = html.match(/<link rel="canonical" href="([^"]*)"/)?.[1]
  const expected = path === "/" ? SITE : `${SITE}${path}`

  if (!title.trim()) problems.push("no title")
  if (!description.trim()) problems.push("no description")
  else if (description !== description.trim())
    problems.push("description has stray whitespace")
  if (!canonical) problems.push("no canonical URL")
  else if (canonical !== expected)
    problems.push(`canonical is ${canonical}, expected ${expected}`)

  const types = new Set()
  for (const block of html.matchAll(
    /<script type="application\/ld\+json">([\s\S]*?)<\/script>/g,
  )) {
    try {
      types.add(JSON.parse(block[1])["@type"])
    } catch {
      problems.push("JSON-LD that doesn't parse")
    }
  }
  for (const need of [["Person"], ["WebSite"], ...requiredTypes(path)]) {
    if (!need.some((type) => types.has(type)))
      problems.push(`no ${need.join(" or ")} JSON-LD`)
  }
  return { title, description, problems }
}

const isPost = (path) => path.startsWith("/posts/")

/**
 * Checks every page and that no two share a title or a description. Two
 * posts may: their titles are cut from what was posted, so two posts that
 * open with the same words, or two with no text on the same day, would
 * otherwise fail the build over content rather than code.
 * @param {{ path: string, html: string }[]} pages
 * @returns {string[]} one line per problem, empty when all is well
 */
export function checkSite(pages) {
  const problems = []
  const seen = { title: new Map(), description: new Map() }
  for (const { path, html } of pages) {
    const page = checkPage(path, html)
    for (const problem of page.problems) problems.push(`${path}: ${problem}`)
    for (const key of ["title", "description"]) {
      const value = page[key].trim()
      if (!value) continue
      const first = seen[key].get(value)
      if (!first) seen[key].set(value, path)
      else if (!(isPost(path) && isPost(first)))
        problems.push(`${path}: same ${key} as ${first}`)
    }
  }
  return problems
}
