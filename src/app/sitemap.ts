import { projectPath } from "@/lib/projectPages"
import { PROJECT_SLUGS } from "@/lib/projectSlugs"
import { snapshotPosts } from "@/lib/snapshotPosts"
import type { MetadataRoute } from "next"

export const dynamic = "force-static"

export default function sitemap(): MetadataRoute.Sitemap {
  const pages = ["", "/start", "/resume", "/links", "/posts"].map((path) => ({
    url: `https://j0e.me${path}`,
    changeFrequency: "monthly" as const,
  }))
  const projects = PROJECT_SLUGS.map((slug) => ({
    url: `https://j0e.me${projectPath(slug)}`,
    changeFrequency: "monthly" as const,
  }))
  const posts = snapshotPosts.map((post) => ({
    url: `https://j0e.me/posts/${post.rkey}`,
    lastModified: post.createdAt,
  }))
  return [...pages, ...projects, ...posts]
}
