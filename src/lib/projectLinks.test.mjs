import fm from "front-matter"
import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import { test } from "node:test"

import { projectJsonLd } from "./projectJsonLd.ts"
import { postsForProject, projectsForPost } from "./projectLinks.ts"
import { projectPages } from "./projectPages.ts"

const read = (name) =>
  fm(readFileSync(new URL(`../api/${name}.md`, import.meta.url), "utf8"))
const pages = projectPages({
  apps: read("apps"),
  work: read("work"),
  experience: read("experience"),
})
const slugs = (text, external) =>
  projectsForPost({ rkey: "a", text, external }, pages).map(
    (page) => page.slug,
  )

test("a post that names a project links to it", () => {
  assert.deepEqual(slugs("This week Cue Quest went live."), ["cue-quest"])
  assert.deepEqual(slugs("A shot clock for billiards!"), ["shot-clock"])
})

test("the longer name wins its own words", () => {
  assert.deepEqual(slugs("Cue Quest Shot Clock is out."), ["shot-clock"])
  assert.deepEqual(slugs("Cue Quest Shot Clock, built beside Cue Quest."), [
    "shot-clock",
    "cue-quest",
  ])
})

test("a name inside another word doesn't count", () => {
  assert.deepEqual(slugs("Rescue quests are fun."), [])
})

test("the link card counts too", () => {
  assert.deepEqual(
    slugs("New post.", {
      uri: "https://example.com",
      title: "Where Is Johnny, day 120",
      description: "",
    }),
    ["where-is-johnny"],
  )
})

test("a project lists the posts that name it", () => {
  const posts = [
    { rkey: "a", text: "Cue Quest went live." },
    { rkey: "b", text: "Hello world" },
  ]
  const cueQuest = pages.find((page) => page.slug === "cue-quest")
  assert.deepEqual(
    postsForProject(cueQuest, posts, pages).map((post) => post.rkey),
    ["a"],
  )
})

test("store apps are SoftwareApplications, the rest CreativeWorks", () => {
  const types = Object.fromEntries(
    pages.map((page) => [page.slug, projectJsonLd(page)["@type"]]),
  )
  assert.equal(types["shot-clock"], "SoftwareApplication")
  assert.equal(types["cue-quest"], "SoftwareApplication")
  assert.equal(types["pooltabl-es"], "CreativeWork")
  assert.equal(types["smart-fields"], "CreativeWork")
  const shotClock = projectJsonLd(pages[0])
  assert.equal(shotClock.operatingSystem, "iOS, Android")
  assert.equal(shotClock.datePublished, "2026-11-02")
  assert.equal(shotClock.url, "https://j0e.me/projects/shot-clock")
})

test("an accented letter next to a name is part of the word, not a boundary", () => {
  assert.deepEqual(slugs("smart fieldsé"), [])
  assert.deepEqual(slugs("Smart Fields."), ["smart-fields"])
})
