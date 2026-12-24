import type { Screenshot } from "./screenshots.ts"
import type { Via } from "./startForm.ts"

export type AppLink = {
  url: string
  label: string
  badge?: { light: string; dark: string; width?: number; height?: number }
}

export type Modes = {
  title: string
  items: { name: string; note: string }[]
  link?: AppLink
}

export type App = {
  name: string
  slug: string
  /** Other names a post might call it by, for linking posts to it. */
  aliases?: string[]
  featured?: boolean
  tagline: string
  description: string
  status: string
  /** ISO date the app went live, shown beside its status. */
  released?: string
  links: AppLink[]
  tags: string[]
  screenshots: Screenshot[]
  modes?: Modes
  /** How it works underneath, shown on the project page only. */
  build?: Modes
  /** One sourced figure and the date it was read, shown beside the stack. */
  result?: string
  /** The client's own words. Shows nothing until `text` is filled in. */
  quote?: { text?: string | null; by?: string | null }
  /** Replaces the contact headline at the foot of this project's page. */
  ask?: string
}

export type WorkProject = {
  client: string
  years: string
  name: string
  slug: string
  /** The `company` in experience.md this project was done for. */
  company: string
  summary: string
  /** The résumé's own lines about this project. */
  detail: string[]
}

export type RoleFacts = { title: string; years: string }

export type ProjectPage =
  | { kind: "app"; slug: string; name: string; summary: string; app: App }
  | {
      kind: "client"
      slug: string
      name: string
      summary: string
      project: WorkProject
      roles: RoleFacts[]
      skills: string[]
    }

type ExperienceRole = {
  title: string
  disabled?: boolean
  date: { start: string | Date; end: string | Date | null }
  skills?: string[]
}

type ExperienceEntry = { company: string; roles: ExperienceRole[] }

/** The parsed front matter of src/api/*.md, keyed by file name. */
type SiteContent = Record<string, { attributes: Record<string, unknown> }>

const year = (value: string | Date) => new Date(value).getUTCFullYear()

function roleYears({ start, end }: ExperienceRole["date"]) {
  if (end === null) return `${year(start)}–now`
  return year(start) === year(end)
    ? String(year(start))
    : `${year(start)}–${year(end)}`
}

/** The quote to show, or null while its text is still empty. */
export function shownQuote(app: Pick<App, "quote">) {
  const text = app.quote?.text?.trim()
  return text ? { text, by: app.quote?.by?.trim() || null } : null
}

export const projectPath = (slug: string) => `/projects/${slug}`

export const projectVia = (slug: string) => `project-${slug}` as Via

/** Every project with its own page: shipped apps first, then client work. */
export function projectPages(content: SiteContent): ProjectPage[] {
  const experience = content.experience.attributes
    .experience as ExperienceEntry[]
  const apps = (content.apps.attributes.apps as App[]).map(
    (app): ProjectPage => ({
      kind: "app",
      slug: app.slug,
      name: app.name,
      summary: app.tagline,
      app,
    }),
  )
  const clients = (content.work.attributes.projects as WorkProject[]).map(
    (project): ProjectPage => {
      const roles =
        experience
          .find((entry) => entry.company === project.company)
          ?.roles.filter((role) => !role.disabled) ?? []
      return {
        kind: "client",
        slug: project.slug,
        name: project.name,
        summary: project.summary.trim(),
        project,
        roles: roles.map((role) => ({
          title: role.title,
          years: roleYears(role.date),
        })),
        skills: roles[0]?.skills ?? [],
      }
    },
  )
  return [...apps, ...clients]
}
