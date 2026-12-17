import archive from "@/data/bluesky-archive.json"
import snapshot from "@/data/bluesky-posts.json"
import { type BlueskyPost, mergeArchive } from "@/lib/bluesky.mjs"

/**
 * Every post with a permalink page, newest first: the full archive plus
 * anything newer in the latest snapshot. Read at build time only.
 */
export const snapshotPosts = mergeArchive(
  archive.posts as BlueskyPost[],
  snapshot.posts as BlueskyPost[],
  false,
)

export function snapshotPost(rkey: string): BlueskyPost | undefined {
  return snapshotPosts.find((post) => post.rkey === rkey)
}
