import snapshot from "@/data/bluesky-posts.json"
import type { BlueskyPost } from "@/lib/bluesky.mjs"

/** Posts in the build-time snapshot: the ones that get a permalink page. */
export const snapshotPosts = snapshot.posts as BlueskyPost[]

export function snapshotPost(rkey: string): BlueskyPost | undefined {
  return snapshotPosts.find((post) => post.rkey === rkey)
}
