import assert from "node:assert/strict"
import { test } from "node:test"

import { toEvent } from "./events.ts"

test("accepts a page view with a known source", () => {
  assert.deepEqual(toEvent({ type: "view", path: "/start", from: "hero" }), {
    type: "view",
    path: "/start",
    from: "hero",
  })
})

test("drops an unknown source but keeps the view", () => {
  assert.deepEqual(toEvent({ type: "view", path: "/", from: "evil" }), {
    type: "view",
    path: "/",
    from: null,
  })
})

test("rejects unknown types and anything that isn't a plain site path", () => {
  for (const bad of [
    null,
    "view",
    { type: "click", path: "/" },
    { type: "view", path: "/start?email=a@b.c" },
    { type: "view", path: "https://evil.example/" },
    { type: "view", path: "/Posts" },
    { type: "view", path: `/${"a".repeat(90)}` },
    { type: "view" },
  ]) {
    assert.equal(toEvent(bad), null)
  }
})

test("accepts nested post paths", () => {
  assert.equal(
    toEvent({ type: "view", path: "/posts/3n2lzpme6lc24" })?.path,
    "/posts/3n2lzpme6lc24",
  )
})
