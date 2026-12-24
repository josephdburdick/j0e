import api from "@/api"
import { SiteFooter } from "@/components/global/SiteFooter"
import { SiteHeader } from "@/components/global/SiteHeader"
import PostCounts from "@/components/posts/PostCounts"
import PostMedia from "@/components/posts/PostMedia"
import PostText from "@/components/posts/PostText"
import { BLUESKY_HANDLE } from "@/lib/bluesky.mjs"
import {
  SITE,
  formatFullDate,
  postDescription,
  postTitle,
} from "@/lib/postMeta.mjs"
import { projectsForPost } from "@/lib/projectLinks"
import { projectPages, projectPath } from "@/lib/projectPages"
import { formatPostDateTime } from "@/lib/relativeTime"
import { snapshotPost, snapshotPosts } from "@/lib/snapshotPosts"
import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"

type Props = { params: Promise<{ rkey: string }> }

export const dynamicParams = false

export function generateStaticParams() {
  return snapshotPosts.map((post) => ({ rkey: post.rkey }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const post = snapshotPost((await params).rkey)
  if (!post) return {}
  const fallback = `Post from ${formatFullDate(post.createdAt)}`
  const title = postTitle(post.text, fallback)
  const description = postDescription(post.text, fallback)
  const url = `${SITE}/posts/${post.rkey}`

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      url,
      type: "article",
      publishedTime: post.createdAt,
    },
    twitter: { card: "summary_large_image", title, description },
    alternates: { canonical: url },
  }
}

export default async function PostPage({ params }: Props) {
  const post = snapshotPost((await params).rkey)
  if (!post) notFound()
  const data = await api()
  const { name } = data.profile.attributes
  const projects = projectsForPost(post, projectPages(data))
  const index = snapshotPosts.indexOf(post)
  const newer = snapshotPosts[index - 1]
  const older = snapshotPosts[index + 1]

  return (
    <>
      <SiteHeader />
      <main className="shell text-[17px] leading-[1.55]">
        <article className="mx-auto flex max-w-[62ch] flex-col gap-5 border-b border-line pb-12 pt-16 md:pt-[88px]">
          <p className="label flex flex-wrap items-baseline gap-3 text-xs">
            <Link href="/posts" className="text-dim hover:text-ink">
              Posts
            </Link>
            <span aria-hidden="true" className="text-brand">
              /
            </span>
            <time
              dateTime={post.createdAt}
              title={formatPostDateTime(post.createdAt)}
            >
              {formatFullDate(post.createdAt)}
            </time>
          </p>
          <h1 className="sr-only">
            {postTitle(
              post.text,
              `Post from ${formatFullDate(post.createdAt)}`,
            )}
          </h1>
          {post.text && (
            <PostText
              segments={post.segments}
              className="text-[20px] leading-normal md:text-[24px]"
            />
          )}
          <PostMedia post={post} eager />
          {projects.length > 0 && (
            <p className="label flex flex-wrap items-baseline gap-x-3 gap-y-1 text-xs">
              <span className="text-dim">
                {projects.length > 1 ? "Projects" : "Project"}
              </span>
              {projects.map((project) => (
                <Link
                  key={project.slug}
                  href={projectPath(project.slug)}
                  className="text-brand hover:text-ink"
                >
                  {project.name}
                </Link>
              ))}
            </p>
          )}
          <div className="flex flex-wrap items-center justify-between gap-4">
            <PostCounts counts={post.counts} />
            <a
              href={post.url}
              target="_blank"
              rel="noreferrer"
              className="label text-xs text-brand hover:text-ink"
            >
              Reply on Bluesky ↗
            </a>
          </div>
        </article>
        <nav
          aria-label="More posts"
          className="mx-auto flex max-w-[62ch] flex-wrap justify-between gap-4 py-8 text-[15px]"
        >
          {newer ? (
            <Link href={`/posts/${newer.rkey}`} className="text-link">
              ← Newer
            </Link>
          ) : (
            <span />
          )}
          <Link href="/posts" className="text-link">
            All posts
          </Link>
          {older ? (
            <Link href={`/posts/${older.rkey}`} className="text-link">
              Older →
            </Link>
          ) : (
            <span />
          )}
        </nav>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "SocialMediaPosting",
              "@id": `${SITE}/posts/${post.rkey}`,
              url: `${SITE}/posts/${post.rkey}`,
              datePublished: post.createdAt,
              text: post.text,
              sharedContent: post.url,
              author: {
                "@type": "Person",
                name,
                url: SITE,
                alternateName: `@${BLUESKY_HANDLE}`,
              },
            }).replace(/</g, "\\u003c"),
          }}
        />
      </main>
      <SiteFooter />
    </>
  )
}
