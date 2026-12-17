import { clipWords, formatFullDate } from "@/lib/postMeta.mjs"
import { snapshotPost, snapshotPosts } from "@/lib/snapshotPosts"
import { ImageResponse } from "next/og"

export const alt = "A post by Joe Burdick"
export const size = { width: 1200, height: 630 }
export const contentType = "image/png"

export function generateStaticParams() {
  return snapshotPosts.map((post) => ({ rkey: post.rkey }))
}

export default async function Image({
  params,
}: {
  params: Promise<{ rkey: string }>
}) {
  const post = snapshotPost((await params).rkey)
  const text = clipWords(post?.text ?? "", 220) || "A post from Bluesky"
  const date = post ? formatFullDate(post.createdAt) : ""

  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        padding: "72px 80px",
        background: "#f3f4f1",
        color: "#111418",
      }}
    >
      <div
        style={{
          display: "flex",
          gap: 18,
          fontSize: 28,
          letterSpacing: 2,
          color: "#555e69",
        }}
      >
        <span>j0e.me</span>
        <span style={{ color: "#1d4fd8" }}>/</span>
        <span>Posts</span>
      </div>
      <div
        style={{
          display: "flex",
          fontSize: text.length > 140 ? 46 : 58,
          lineHeight: 1.25,
          fontWeight: 600,
        }}
      >
        {text}
      </div>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          borderTop: "4px solid #111418",
          paddingTop: 28,
          fontSize: 28,
        }}
      >
        <span>Joe Burdick</span>
        <span style={{ color: "#555e69" }}>{date}</span>
      </div>
    </div>,
    size,
  )
}
