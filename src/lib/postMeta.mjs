/**
 * Titles, descriptions and the Atom feed for post permalinks. Plain ESM with
 * no imports so `node --test` runs it directly. Bluesky posts have no
 * title, so one is cut from the post's own words.
 */

export const SITE = "https://j0e.me"

/**
 * "Dec 14, 2026" in New York time, where the posts are written. With the
 * year, because a permalink outlives the year it was built in.
 * @param {string} iso
 */
export function formatFullDate(iso) {
  return new Date(iso).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "America/New_York",
  })
}

/** @param {string} text */
function flatten(text) {
  return text.replace(/\s+/g, " ").trim()
}

/**
 * @param {string} text
 * @param {number} max
 */
export function clipWords(text, max) {
  const flat = flatten(text)
  if (flat.length <= max) return flat
  const cut = flat.slice(0, max + 1).replace(/\s+\S*$/, "")
  return `${(cut || flat.slice(0, max)).replace(/[\s,;:–—-]+$/, "")}…`
}

/**
 * The post's first line, or its first sentence when that is shorter, cut
 * to about 70 characters. Posts with no text get `fallback`.
 * @param {string} text
 * @param {string} fallback
 */
export function postTitle(text, fallback) {
  const firstLine = text.trim().split(/\n/)[0] ?? ""
  const sentence = firstLine.match(/^.+?[.!?](?=\s|$)/)?.[0] ?? firstLine
  const title = clipWords(sentence, 70)
  return title || fallback
}

/**
 * @param {string} text
 * @param {string} fallback
 */
export function postDescription(text, fallback) {
  return clipWords(text, 160) || fallback
}

/** @param {string} value */
function xml(value) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
}

/**
 * @param {{ rkey: string, url: string, createdAt: string, text: string }[]} posts
 * @param {{ title: string, author: string, updated: string }} feed
 */
export function atomFeed(posts, feed) {
  const entries = posts.map((post) => {
    const link = `${SITE}/posts/${post.rkey}`
    const title = postTitle(post.text, "Post")
    return [
      "  <entry>",
      `    <id>${link}</id>`,
      `    <title>${xml(title)}</title>`,
      `    <link rel="alternate" href="${link}"/>`,
      `    <link rel="related" href="${xml(post.url)}"/>`,
      `    <published>${post.createdAt}</published>`,
      `    <updated>${post.createdAt}</updated>`,
      `    <content type="text">${xml(post.text)}</content>`,
      "  </entry>",
    ].join("\n")
  })
  return [
    '<?xml version="1.0" encoding="utf-8"?>',
    '<feed xmlns="http://www.w3.org/2005/Atom">',
    `  <id>${SITE}/posts</id>`,
    `  <title>${xml(feed.title)}</title>`,
    `  <link rel="alternate" href="${SITE}/posts"/>`,
    `  <link rel="self" href="${SITE}/posts/feed.xml"/>`,
    `  <updated>${posts[0]?.createdAt ?? feed.updated}</updated>`,
    `  <author><name>${xml(feed.author)}</name><uri>${SITE}</uri></author>`,
    ...entries,
    "</feed>",
    "",
  ].join("\n")
}
