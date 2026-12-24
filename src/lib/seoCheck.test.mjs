import assert from "node:assert/strict"
import { test } from "node:test"

import { checkPage, checkSite } from "./seoCheck.mjs"

const ld = (type) =>
  `<script type="application/ld+json">${JSON.stringify({ "@type": type })}</script>`

const page = ({
  title = "Cue Quest | Joe Burdick",
  description = "A map of pool tables.",
  canonical = "https://j0e.me/projects/cue-quest",
  types = ["Person", "WebSite", "SoftwareApplication"],
} = {}) =>
  `<html><head><title>${title}</title>` +
  `<meta name="description" content="${description}"/>` +
  (canonical ? `<link rel="canonical" href="${canonical}"/>` : "") +
  types.map(ld).join("") +
  `</head></html>`

test("a complete project page passes", () => {
  assert.deepEqual(checkPage("/projects/cue-quest", page()).problems, [])
})

test("the home page's canonical URL has no trailing slash", () => {
  const html = page({ canonical: "https://j0e.me", types: ["Person", "WebSite"] })
  assert.deepEqual(checkPage("/", html).problems, [])
})

test("each missing piece is named", () => {
  const html = page({ title: "", description: "", canonical: "", types: [] })
  assert.deepEqual(checkPage("/projects/cue-quest", html).problems, [
    "no title",
    "no description",
    "no canonical URL",
    "no Person JSON-LD",
    "no WebSite JSON-LD",
    "no SoftwareApplication or CreativeWork JSON-LD",
  ])
})

test("a canonical URL that points at another page fails", () => {
  const html = page({ canonical: "https://j0e.me" })
  assert.match(
    checkPage("/projects/cue-quest", html).problems[0],
    /canonical is https:\/\/j0e\.me, expected/,
  )
})

test("a post needs its own posting data", () => {
  const html = page({
    canonical: "https://j0e.me/posts/abc123",
    types: ["Person", "WebSite"],
  })
  assert.deepEqual(checkPage("/posts/abc123", html).problems, [
    "no SocialMediaPosting JSON-LD",
  ])
})

test("two pages can't share a title or a description", () => {
  const problems = checkSite([
    { path: "/projects/cue-quest", html: page() },
    {
      path: "/projects/shot-clock",
      html: page({ canonical: "https://j0e.me/projects/shot-clock" }),
    },
  ])
  assert.deepEqual(problems, [
    "/projects/shot-clock: same title as /projects/cue-quest",
    "/projects/shot-clock: same description as /projects/cue-quest",
  ])
})

test("two posts may share a title, since it comes from what was posted", () => {
  const post = (rkey) => ({
    path: `/posts/${rkey}`,
    html: page({
      title: "Shipped.",
      description: "Shipped.",
      canonical: `https://j0e.me/posts/${rkey}`,
      types: ["Person", "WebSite", "SocialMediaPosting"],
    }),
  })
  assert.deepEqual(checkSite([post("abc123"), post("def456")]), [])
})
