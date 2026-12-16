import api from "@/api"
import { MockupStrip } from "@/components/global/MockupStrip"
import { SiteFooter } from "@/components/global/SiteFooter"
import { SiteHeader } from "@/components/global/SiteHeader"
import type { Screenshot } from "@/lib/screenshots"
import { SOCIAL_IMAGE } from "@/lib/socialImage"
import type { Metadata } from "next"
import Link from "next/link"

type ArchiveProject = {
  slug: string
  title: string
  year: string
  agency: string
  role: string
  body: string[]
  shots: Pick<Screenshot, "src" | "width" | "height">[]
}

const title = "Archive"
const description =
  "Joe Burdick's agency and freelance work from 2010 to 2014, for MTV, Macy's, G-Shock, Citizen and others."
const url = "https://j0e.me/archive"

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: url },
  openGraph: {
    type: "website",
    url,
    title: `Joe Burdick | ${title}`,
    description,
    siteName: "Joe Burdick",
    images: [SOCIAL_IMAGE],
  },
  twitter: {
    card: "summary_large_image",
    title: `Joe Burdick | ${title}`,
    description,
    images: [SOCIAL_IMAGE],
  },
}

export default async function Archive() {
  const data = await api()
  const { headline, intro, projects } = data.archive.attributes

  return (
    <>
      <SiteHeader />
      <main className="shell text-[17px] leading-[1.55]">
        <section
          aria-labelledby="archive-title"
          className="flex flex-wrap items-end gap-x-16 gap-y-6 pb-16 pt-16 md:pt-[88px]"
        >
          <h1
            id="archive-title"
            className="display flex-[1_1_460px] text-balance text-[clamp(34px,4.4vw,60px)] leading-none tracking-[-0.02em]"
          >
            {headline}
          </h1>
          <p className="flex-[1_1_300px] text-dim">{intro}</p>
        </section>

        {(projects as ArchiveProject[]).map((project) => (
          <article
            key={project.slug}
            id={project.slug}
            aria-labelledby={`${project.slug}-title`}
            className="grid scroll-mt-6 gap-x-16 gap-y-7 border-t border-line py-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]"
          >
            <div className="flex flex-col gap-3">
              <p className="font-mono text-[13px] text-dim">
                {project.year}, {project.agency}
              </p>
              <h2
                id={`${project.slug}-title`}
                className="display text-[26px] leading-[1.1]"
              >
                {project.title}
              </h2>
              <p className="font-semibold">{project.role}</p>
              {project.body.map((paragraph) => (
                <p key={paragraph} className="text-base text-dim">
                  {paragraph}
                </p>
              ))}
            </div>
            <MockupStrip
              title={project.title}
              screenshots={project.shots.map((shot, index) => ({
                ...shot,
                kind: "wide" as const,
                alt: `${project.title}, screen ${index + 1}`,
              }))}
            />
          </article>
        ))}

        <p className="border-t border-line py-10">
          <Link href="/#work" className="text-link">
            See recent client work
          </Link>
        </p>
      </main>
      <SiteFooter />
    </>
  )
}
