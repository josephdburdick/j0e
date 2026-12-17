import api from "@/api"
import { BLUESKY_POST_LIMIT } from "@/lib/bluesky.mjs"
import { atomFeed } from "@/lib/postMeta.mjs"
import { snapshotPosts } from "@/lib/snapshotPosts"

export const dynamic = "force-static"

export async function GET() {
  const data = await api()
  const { name } = data.profile.attributes
  const body = atomFeed(snapshotPosts.slice(0, BLUESKY_POST_LIMIT), {
    title: `${name}: Posts`,
    author: name,
    updated: new Date().toISOString(),
  })
  return new Response(body, {
    headers: { "Content-Type": "application/atom+xml; charset=utf-8" },
  })
}
