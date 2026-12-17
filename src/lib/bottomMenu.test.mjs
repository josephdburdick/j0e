import assert from "node:assert/strict"
import { test } from "node:test"

import { hasUnread, nextMenuHidden } from "./bottomMenu.ts"

test("scrolling down past the top hides the menu", () => {
  assert.equal(nextMenuHidden(false, 200, 260, 3000), true)
})

test("scrolling up shows the menu", () => {
  assert.equal(nextMenuHidden(true, 900, 860, 3000), false)
})

test("small moves keep the current state", () => {
  assert.equal(nextMenuHidden(true, 500, 505, 3000), true)
  assert.equal(nextMenuHidden(false, 500, 495, 3000), false)
})

test("the menu shows near the top and at the bottom of the page", () => {
  assert.equal(nextMenuHidden(true, 20, 40, 3000), false)
  assert.equal(nextMenuHidden(true, 2900, 3000, 3000), false)
})

test("a newer post than the last one seen is unread", () => {
  assert.equal(
    hasUnread("2026-12-16T10:00:00.000Z", "2026-12-14T10:00:00.000Z"),
    true,
  )
  assert.equal(
    hasUnread("2026-12-14T10:00:00.000Z", "2026-12-14T10:00:00.000Z"),
    false,
  )
})

test("nothing is unread before the reader has a last-seen post", () => {
  assert.equal(hasUnread("2026-12-16T10:00:00.000Z", null), false)
  assert.equal(hasUnread(undefined, "2026-12-14T10:00:00.000Z"), false)
})
