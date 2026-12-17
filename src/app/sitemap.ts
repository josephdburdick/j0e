import { snapshotPosts } from "@/lib/snapshotPosts"
import type { MetadataRoute } from "next"

export const dynamic = "force-static"

export default function sitemap(): MetadataRoute.Sitemap {
  const pages = ["", "/start", "/resume", "/links", "/posts"].map((path) => ({
    url: `https://j0e.me${path}`,
    changeFrequency: "monthly" as const,
  }))
  const posts = snapshotPosts.map((post) => ({
    url: `https://j0e.me/posts/${post.rkey}`,
    lastModified: post.createdAt,
  }))
  return [...pages, ...posts]
}
