import type { ProjectPage } from "./projectPages.ts"

type PostLike = {
  rkey: string
  text: string
  external?: { uri: string; title: string; description: string }
}

const escape = (term: string) => term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")

const whole = (term: string) =>
  new RegExp(`(?<![\\p{L}\\p{N}])${escape(term)}(?![\\p{L}\\p{N}])`, "gu")

const names = (page: ProjectPage) =>
  [page.name, ...(page.kind === "app" ? (page.app.aliases ?? []) : [])].map(
    (name) => name.toLowerCase(),
  )

/**
 * The projects a post names, in its text or its link card. Longer names
 * claim their words first, so "Cue Quest Shot Clock" is the shot clock alone
 * and not Cue Quest as well.
 */
export function projectsForPost(
  post: PostLike,
  pages: ProjectPage[],
): ProjectPage[] {
  let text = [post.text, post.external?.title, post.external?.description]
    .filter(Boolean)
    .join("\n")
    .toLowerCase()
  const terms = pages
    .flatMap((page) => names(page).map((name) => ({ name, page })))
    .sort((a, b) => b.name.length - a.name.length)
  const found = new Set<ProjectPage>()
  for (const { name, page } of terms) {
    const pattern = whole(name)
    if (!pattern.test(text)) continue
    found.add(page)
    text = text.replace(whole(name), " ")
  }
  return pages.filter((page) => found.has(page))
}

export function postsForProject<Post extends PostLike>(
  project: ProjectPage,
  posts: Post[],
  pages: ProjectPage[],
): Post[] {
  return posts.filter((post) => projectsForPost(post, pages).includes(project))
}
