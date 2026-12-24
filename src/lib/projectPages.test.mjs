import fm from "front-matter"
import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import { test } from "node:test"

import {
  projectPages,
  projectPath,
  projectVia,
  shownQuote,
} from "./projectPages.ts"
import { PROJECT_SLUGS } from "./projectSlugs.ts"
import { toVia, viaFrom } from "./startForm.ts"

const read = (name) =>
  fm(readFileSync(new URL(`../api/${name}.md`, import.meta.url), "utf8"))
const content = {
  apps: read("apps"),
  work: read("work"),
  experience: read("experience"),
}
const pages = projectPages(content)

test("the slug list matches the content files, in order", () => {
  assert.deepEqual(
    pages.map((page) => page.slug),
    [...PROJECT_SLUGS],
  )
})

test("slugs are unique and safe in a URL and a source tag", () => {
  assert.equal(new Set(PROJECT_SLUGS).size, PROJECT_SLUGS.length)
  for (const slug of PROJECT_SLUGS) {
    assert.match(slug, /^[a-z0-9]+(?:-[a-z0-9]+)*$/)
    assert.equal(viaFrom(`?from=${projectVia(slug)}`), `project-${slug}`)
  }
  assert.equal(projectPath("cue-quest"), "/projects/cue-quest")
})

test("an unknown project tag is not a source", () => {
  assert.equal(toVia("project-anything-a-visitor-typed"), null)
  assert.equal(toVia(42), null)
})

test("every page has what it shows", () => {
  for (const page of pages) {
    assert.ok(page.name && page.summary, page.slug)
    if (page.kind === "app") {
      assert.ok(page.app.screenshots.length > 0, page.slug)
      assert.ok(page.app.tags.length > 0, page.slug)
      assert.ok(page.app.links.length > 0, page.slug)
    } else {
      assert.ok(page.project.detail.length > 0, page.slug)
      assert.ok(page.roles.length > 0, `${page.slug} has no role`)
    }
  }
})

test("client pages take their roles from the résumé", () => {
  const unqork = pages.find((page) => page.slug === "unqork-design-system")
  assert.deepEqual(unqork.roles, [
    { title: "Senior Software Engineer", years: "2020–2024" },
    { title: "Software Engineer Contractor", years: "2018–2020" },
  ])
  const smart = pages.find((page) => page.slug === "smart-fields")
  assert.equal(smart.roles[0].years, "2026")
})

test("a quote shows only once it has words", () => {
  assert.equal(shownQuote({}), null)
  assert.equal(shownQuote({ quote: { text: null, by: "Kate French" } }), null)
  assert.equal(shownQuote({ quote: { text: "  ", by: "Kate French" } }), null)
  assert.deepEqual(shownQuote({ quote: { text: " It works. ", by: "Kate" } }), {
    text: "It works.",
    by: "Kate",
  })
  assert.deepEqual(shownQuote({ quote: { text: "It works." } }), {
    text: "It works.",
    by: null,
  })
})

test("every quote names who would say it", () => {
  for (const page of pages) {
    if (page.kind !== "app" || !page.app.quote) continue
    assert.ok(page.app.quote.by, page.slug)
  }
})
