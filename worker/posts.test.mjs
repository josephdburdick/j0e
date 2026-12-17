import assert from "node:assert/strict"
import { test } from "node:test"

import { servePost } from "./posts.ts"

const assets = (status) => ({
  fetch: async () => new Response("asset", { status }),
})

test("a permalink with a page is served as is", async () => {
  const response = await servePost(
    new Request("https://j0e.me/posts/3mabcdefg2k"),
    assets(200),
  )
  assert.equal(response.status, 200)
  assert.equal(await response.text(), "asset")
})

test("a permalink without a page redirects to the post on the timeline", async () => {
  const response = await servePost(
    new Request("https://j0e.me/posts/3mabcdefg2k"),
    assets(404),
  )
  assert.equal(response.status, 302)
  assert.equal(
    response.headers.get("location"),
    "https://j0e.me/posts#3mabcdefg2k",
  )
})

test("other missing paths under /posts keep the 404", async () => {
  for (const path of [
    "/posts/3mabcdefg2k/opengraph-image",
    "/posts/Not-A-Key",
    "/posts/feed.xml",
  ]) {
    const response = await servePost(
      new Request(`https://j0e.me${path}`),
      assets(404),
    )
    assert.equal(response.status, 404, path)
  }
})
