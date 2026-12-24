import type { ProjectPage } from "./projectPages.ts"

const SITE = "https://j0e.me"

const author = { "@type": "Person", name: "Joe Burdick", url: SITE }

const flat = (text: string) => text.replace(/\s+/g, " ").trim()

/** The stores an app links to say which systems it runs on. */
function operatingSystems(urls: string[]) {
  const systems = []
  if (urls.some((url) => url.includes("apps.apple.com"))) systems.push("iOS")
  if (urls.some((url) => url.includes("play.google.com")))
    systems.push("Android")
  return systems
}

/**
 * schema.org data for a project page: a store app is a SoftwareApplication,
 * a site or a piece of client work is a CreativeWork.
 */
export function projectJsonLd(project: ProjectPage) {
  const url = `${SITE}/projects/${project.slug}`
  const base = { "@context": "https://schema.org", "@id": url, url, author }
  if (project.kind === "client") {
    return {
      ...base,
      "@type": "CreativeWork",
      name: project.name,
      description: project.summary,
      sourceOrganization: {
        "@type": "Organization",
        name: project.project.client,
      },
    }
  }
  const { app } = project
  const urls = app.links.map((link) => link.url)
  const systems = operatingSystems(urls)
  return {
    ...base,
    "@type": systems.length > 0 ? "SoftwareApplication" : "CreativeWork",
    name: app.name,
    headline: app.tagline,
    description: flat(app.description),
    image: app.screenshots.map((shot) => `${SITE}${shot.src}`),
    keywords: app.tags.join(", "),
    sameAs: urls,
    ...(systems.length > 0 && { operatingSystem: systems.join(", ") }),
    ...(app.released && {
      datePublished: new Date(app.released).toISOString().slice(0, 10),
    }),
  }
}
