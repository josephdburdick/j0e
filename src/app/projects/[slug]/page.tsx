import api from "@/api"
import { ShotPanel } from "@/components/global/ShotPanel"
import { SiteFooter } from "@/components/global/SiteFooter"
import { SiteHeader } from "@/components/global/SiteHeader"
import {
  AppLinks,
  AppModes,
  formatReleased,
} from "@/components/projects/AppParts"
import { SITE, clipWords, formatFullDate } from "@/lib/postMeta.mjs"
import { projectJsonLd } from "@/lib/projectJsonLd"
import { postsForProject } from "@/lib/projectLinks"
import {
  type ProjectPage,
  projectPages,
  projectPath,
  projectVia,
  shownQuote,
} from "@/lib/projectPages"
import { PROJECT_SLUGS } from "@/lib/projectSlugs"
import { snapshotPosts } from "@/lib/snapshotPosts"
import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import { Fragment, type ReactNode } from "react"

type Props = { params: Promise<{ slug: string }> }

export const dynamicParams = false

export function generateStaticParams() {
  return PROJECT_SLUGS.map((slug) => ({ slug }))
}

async function findProject(slug: string) {
  const data = await api()
  const pages = projectPages(data)
  const index = pages.findIndex((page) => page.slug === slug)
  return { pages, index, project: pages[index] }
}

const description = (project: ProjectPage) =>
  project.kind === "app"
    ? project.app.description.replace(/\s+/g, " ").trim()
    : project.summary

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { project } = await findProject((await params).slug)
  if (!project) return {}
  const url = `${SITE}${projectPath(project.slug)}`
  const title =
    project.kind === "app"
      ? project.name
      : `${project.name}, ${project.project.client}`

  return {
    title,
    description: description(project),
    openGraph: {
      title,
      description: description(project),
      url,
      type: "article",
    },
    twitter: {
      card: "summary_large_image",
      title,
      description: description(project),
    },
    alternates: { canonical: url },
  }
}

function Fact({ term, children }: { term: string; children: ReactNode }) {
  return (
    <div className="flex flex-wrap gap-x-5 gap-y-1 border-b border-line py-3.5">
      <dt className="label flex-[0_0_110px] pt-[3px] text-xs text-dim">
        {term}
      </dt>
      <dd className="flex-[1_1_200px]">{children}</dd>
    </div>
  )
}

/** Résumé lines mark code with backticks. */
function WithCode({ text }: { text: string }) {
  return text.split("`").map((part, index) =>
    index % 2 === 1 ? (
      <code key={index} className="font-mono text-[0.92em]">
        {part}
      </code>
    ) : (
      <Fragment key={index}>{part}</Fragment>
    ),
  )
}

function Crumb({
  href,
  section,
  children,
}: {
  href: string
  section: string
  children: ReactNode
}) {
  return (
    <p className="label flex flex-wrap items-baseline gap-3 text-xs">
      <Link href={href} className="text-dim hover:text-ink">
        {section}
      </Link>
      <span aria-hidden="true" className="text-brand">
        /
      </span>
      <span>{children}</span>
    </p>
  )
}

const titleClassName =
  "display text-balance text-[clamp(40px,6.4vw,88px)] leading-none tracking-[-0.02em]"

function AppBody({ project }: { project: ProjectPage & { kind: "app" } }) {
  const { app } = project
  const quote = shownQuote(app)
  return (
    <>
      <header className="flex flex-col gap-6">
        <Crumb href="/#shipped" section="Shipped">
          {app.status}
          {app.released && <> · {formatReleased(app.released)}</>}
        </Crumb>
        <h1 className={titleClassName}>{app.name}</h1>
        <p className="max-w-[54ch] text-xl font-medium">{app.tagline}</p>
      </header>
      <ShotPanel
        title={app.name}
        screenshots={app.screenshots}
        className="py-10"
        eager
      />
      <div className="flex flex-wrap items-start gap-x-14 gap-y-10">
        <div className="flex min-w-0 flex-[2_1_340px] flex-col gap-3.5">
          <p className="max-w-[62ch] text-dim">{app.description}</p>
          {quote && (
            <figure className="flex max-w-[62ch] flex-col gap-2 border-l-2 border-brand pl-5">
              <blockquote className="text-xl font-medium">
                “{quote.text}”
              </blockquote>
              {quote.by && (
                <figcaption className="label text-xs text-dim">
                  {quote.by}
                </figcaption>
              )}
            </figure>
          )}
          <AppLinks links={app.links} />
        </div>
        <dl className="flex min-w-0 flex-[1_1_300px] flex-col border-t-2 border-ink">
          <Fact term="Status">{app.status}</Fact>
          {app.released && (
            <Fact term="Released">{formatReleased(app.released)}</Fact>
          )}
          <Fact term="Stack">{app.tags.join(", ")}</Fact>
          {app.result && <Fact term="So far">{app.result}</Fact>}
        </dl>
      </div>
      {app.modes && (
        <div className="flex">
          <AppModes modes={app.modes} heading="h2" />
        </div>
      )}
      {app.build && (
        <div className="flex">
          <AppModes modes={app.build} heading="h2" />
        </div>
      )}
    </>
  )
}

function ClientBody({
  project,
}: {
  project: ProjectPage & { kind: "client" }
}) {
  const { client, years, detail } = project.project
  return (
    <>
      <header className="flex flex-col gap-6">
        <Crumb href="/#work" section="Client work">
          {client}, {years}
        </Crumb>
        <h1 className={titleClassName}>{project.name}</h1>
        <p className="max-w-[54ch] text-xl font-medium">{project.summary}</p>
      </header>
      <div className="flex flex-wrap items-start gap-x-14 gap-y-10">
        <div className="flex min-w-0 flex-[2_1_340px] flex-col gap-3.5">
          <h2 className="label text-xs text-dim">From the résumé</h2>
          <ul className="flex max-w-[62ch] flex-col gap-4 text-dim">
            {detail.map((line) => (
              <li key={line}>
                <WithCode text={line} />
              </li>
            ))}
          </ul>
          <Link href="/resume" className="text-link self-start">
            Full résumé
          </Link>
        </div>
        <dl className="flex min-w-0 flex-[1_1_300px] flex-col border-t-2 border-ink">
          <Fact term="Client">{client}</Fact>
          <Fact term="Years">{years}</Fact>
          {project.roles.length > 0 && (
            <Fact term="Role">
              {project.roles.map((role) => (
                <span key={role.title + role.years} className="block">
                  {role.title}, {role.years}
                </span>
              ))}
            </Fact>
          )}
          {project.skills.length > 0 && (
            <Fact term="Skills">{project.skills.join(", ")}</Fact>
          )}
        </dl>
      </div>
    </>
  )
}

export default async function ProjectPageRoute({ params }: Props) {
  const { pages, index, project } = await findProject((await params).slug)
  if (!project) notFound()
  const via = projectVia(project.slug)
  const posts = postsForProject(project, snapshotPosts, pages)
  const previous = pages[index - 1]
  const next = pages[index + 1]

  return (
    <>
      <SiteHeader />
      <main className="shell text-[17px] leading-[1.55]">
        <article className="flex flex-col gap-12 border-b border-line pb-16 pt-16 md:pt-[88px]">
          {project.kind === "app" ? (
            <AppBody project={project} />
          ) : (
            <ClientBody project={project} />
          )}
          {posts.length > 0 && (
            <section
              aria-labelledby="project-posts"
              className="flex flex-col gap-3.5"
            >
              <h2 id="project-posts" className="label text-xs text-dim">
                Posts
              </h2>
              <ul className="flex flex-col border-t-2 border-ink">
                {posts.map((post) => (
                  <li
                    key={post.rkey}
                    className="flex flex-wrap gap-x-6 gap-y-1 border-b border-line py-3.5"
                  >
                    <time
                      dateTime={post.createdAt}
                      className="flex-[0_0_130px] pt-[3px] font-mono text-[13px] text-dim"
                    >
                      {formatFullDate(post.createdAt)}
                    </time>
                    <Link
                      href={`/posts/${post.rkey}`}
                      className="flex-[1_1_260px] underline decoration-line decoration-2 underline-offset-[6px] transition-colors hover:text-brand hover:decoration-brand"
                    >
                      {clipWords(
                        post.text ||
                          post.external?.title ||
                          post.external?.description ||
                          "",
                        140,
                      )}
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </article>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(projectJsonLd(project)),
          }}
        />
        <nav
          aria-label="More projects"
          className="flex flex-wrap justify-between gap-4 py-8 text-[15px]"
        >
          {previous ? (
            <Link href={projectPath(previous.slug)} className="text-link">
              ← {previous.name}
            </Link>
          ) : (
            <span />
          )}
          {next ? (
            <Link href={projectPath(next.slug)} className="text-link">
              {next.name} →
            </Link>
          ) : (
            <span />
          )}
        </nav>
      </main>
      <SiteFooter
        from={via}
        headline={project.kind === "app" ? project.app.ask : undefined}
      />
    </>
  )
}
