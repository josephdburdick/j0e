import api from "@/api"
import { atomFeed } from "@/lib/postMeta.mjs"
import { snapshotPosts } from "@/lib/snapshotPosts"

export const dynamic = "force-static"

export async function GET() {
  const data = await api()
  const { name } = data.profile.attributes
  const body = atomFeed(snapshotPosts, {
    title: `${name}: Posts`,
    author: name,
    updated: new Date().toISOString(),
  })
  return new Response(body, {
    headers: { "Content-Type": "application/atom+xml; charset=utf-8" },
  })
}
