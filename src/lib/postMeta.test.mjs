import assert from "node:assert/strict"
import { test } from "node:test"

import {
  atomFeed,
  clipWords,
  formatFullDate,
  postDescription,
  postTitle,
} from "./postMeta.mjs"

test("permalink dates carry the year", () => {
  assert.equal(formatFullDate("2026-12-14T23:30:00.000Z"), "Dec 14, 2026")
  assert.equal(formatFullDate("2026-11-10T02:00:00.000Z"), "Nov 9, 2026")
})

test("a title is the first sentence of the first line", () => {
  assert.equal(
    postTitle("Drawer 3 is out. The whole drawer scrolls.\n\nMore", "Post"),
    "Drawer 3 is out.",
  )
})

test("a long first line is cut at a word with an ellipsis", () => {
  const title = postTitle(
    "As a boy I'd fold up notebook pages and each crease was a boundary of a device I would draw",
    "Post",
  )
  assert.ok(title.length <= 71)
  assert.ok(title.endsWith("…"))
  assert.ok(!title.includes("  "))
})

test("a post with no text gets the fallback", () => {
  assert.equal(postTitle("", "Post from Dec 14"), "Post from Dec 14")
  assert.equal(postDescription("  ", "Fallback"), "Fallback")
})

test("version numbers don't end the first sentence", () => {
  assert.equal(
    postTitle("drawer v3.2 ships today", "Post"),
    "drawer v3.2 ships today",
  )
})

test("clipWords leaves short text alone and flattens whitespace", () => {
  assert.equal(clipWords("one\n\ntwo", 20), "one two")
})

test("the feed escapes post text and links each entry to its permalink", () => {
  const xml = atomFeed(
    [
      {
        rkey: "abc",
        url: "https://bsky.app/profile/j0e.me/post/abc",
        createdAt: "2026-12-14T10:00:00.000Z",
        text: 'Tags like <b> & "quotes"',
      },
    ],
    {
      title: "Posts",
      author: "Joe Burdick",
      updated: "2026-12-15T00:00:00.000Z",
    },
  )
  assert.match(xml, /<id>https:\/\/j0e\.me\/posts\/abc<\/id>/)
  assert.match(xml, /Tags like &lt;b&gt; &amp; &quot;quotes&quot;/)
  assert.match(xml, /<updated>2026-12-14T10:00:00\.000Z<\/updated>/)
  assert.doesNotMatch(xml, /<b>/)
})
