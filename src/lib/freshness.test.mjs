import assert from "node:assert/strict"
import { test } from "node:test"

import {
  linkState,
  linksIn,
  reportMarkdown,
  shotsToRetake,
  staleNumbers,
} from "./freshness.mjs"

test("only shots with a capture URL and a known frame are retaken", () => {
  const { retake, skipped } = shotsToRetake({
    apps: [
      {
        name: "A",
        screenshots: [
          { src: "/a.webp", kind: "mobile", capture: { url: "https://a.test" } },
          { src: "/b.webp", kind: "mobile" },
          { src: "/c.webp", kind: "wide", capture: { url: "https://a.test" } },
        ],
      },
    ],
  })
  assert.deepEqual(retake.map((shot) => shot.src), ["/a.webp"])
  assert.deepEqual(skipped.map((shot) => shot.src), ["/b.webp", "/c.webp"])
  assert.equal(retake[0].app, "A")
})

test("numbers the page no longer shows are stale", () => {
  const alt = "the globe after 120 days, 50 stops and 6,007 miles"
  assert.deepEqual(staleNumbers(alt, "120 DAYS 6,007 MILES 50 STOPS"), [])
  assert.deepEqual(staleNumbers(alt, "127 DAYS 6,412 MILES 50 STOPS"), [
    "120",
    "6,007",
  ])
  assert.deepEqual(staleNumbers("no numbers here", "12"), [])
})

test("links are read from content without trailing punctuation", () => {
  const text = `url: https://cue.quest\nSee https://a.test/x?y=1, and "https://b.test/".\nurl: https://cue.quest`
  assert.deepEqual(linksIn(text), [
    "https://cue.quest",
    "https://a.test/x?y=1",
    "https://b.test/",
  ])
})

test("a site that turns bots away is not called broken", () => {
  assert.equal(linkState(200), "ok")
  assert.equal(linkState(301), "ok")
  assert.equal(linkState(403), "blocked")
  assert.equal(linkState(999), "blocked")
  assert.equal(linkState(404), "broken")
  assert.equal(linkState(500), "broken")
  assert.equal(linkState(null), "broken")
})

const shot = {
  app: "Where Is Johnny",
  src: "/assets/images/shots/where-is-johnny-mobile.webp",
  alt: "day 120",
  url: "https://whereisjohnny.com/",
  share: 0.214,
  stale: ["120"],
}
const base = {
  repo: "o/r",
  before: "abc",
  after: "freshness-screenshots",
  changed: [],
  same: [],
  skipped: [],
  failed: [],
  links: [{ url: "https://a.test", state: "ok", status: 200 }],
}

test("a changed shot shows before and after and flags its alt text", () => {
  const report = reportMarkdown({ ...base, changed: [shot] })
  assert.match(
    report,
    /raw\.githubusercontent\.com\/o\/r\/abc\/public\/assets\/images\/shots\/where-is-johnny-mobile\.webp/,
  )
  assert.match(report, /o\/r\/freshness-screenshots\/public/)
  assert.match(report, /21% of its pixels differ/)
  assert.match(report, /\*\*Check the alt text\.\*\* It says 120/)
})

test("nothing changed and every link loaded says so", () => {
  const report = reportMarkdown(base)
  assert.match(report, /No screenshot changed\./)
  assert.match(report, /All 1 links that could be checked loaded\./)
})

test("broken and blocked links are listed apart", () => {
  const report = reportMarkdown({
    ...base,
    links: [
      { url: "https://gone.test/x", state: "broken", status: 404 },
      { url: "https://down.test", state: "broken", status: null },
      { url: "https://media.licdn.com/a", state: "blocked", status: 403 },
      { url: "https://media.licdn.com/b", state: "blocked", status: 403 },
    ],
  })
  assert.match(report, /- https:\/\/gone\.test\/x \(404\)/)
  assert.match(report, /- https:\/\/down\.test \(no answer\)/)
  assert.match(report, /2 turned an automated request away.*: media\.licdn\.com\./)
})
