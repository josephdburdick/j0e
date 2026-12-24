import api from "@/api"
import { Chapter, ChapterIntro, ChapterMark } from "@/components/global/Chapter"
import { ShotPanel } from "@/components/global/ShotPanel"
import {
  AppLinks,
  AppModes,
  formatReleased,
} from "@/components/projects/AppParts"
import { type App, projectPath } from "@/lib/projectPages"
import { cn } from "@/lib/utils"
import Link from "next/link"

type Upcoming = { stage: string; name: string; note: string }

function AppDetails({ app }: { app: App }) {
  return (
    <div className="flex min-w-0 flex-[2_1_340px] flex-col gap-3.5">
      <p
        className={cn(
          "label text-xs",
          app.released ? "text-brand" : "text-dim",
        )}
      >
        {app.status}
        {app.released && <> · {formatReleased(app.released)}</>}
      </p>
      <h3 className="display text-[32px] leading-[1.08]">
        <Link href={projectPath(app.slug)} className="underline decoration-line decoration-2 underline-offset-[6px] transition-colors hover:text-brand hover:decoration-brand">
          {app.name}
        </Link>
      </h3>
      <p className="text-[19px] font-medium">{app.tagline}</p>
      <p className="text-dim">{app.description}</p>
      <p className="font-mono text-[13px] text-dim">{app.tags.join(", ")}</p>
      <AppLinks links={app.links} />
    </div>
  )
}

export default async function Shipped() {
  const data = await api()
  const { title, headline, intro } = data.apps.attributes
  const apps: App[] = data.apps.attributes.apps
  const upcoming: Upcoming[] = data.apps.attributes.upcoming ?? []
  const featured = apps.filter((app) => app.featured)
  const rest = apps.filter((app) => !app.featured)

  return (
    <Chapter id="shipped" labelledBy="shipped-title" className="gap-14">
      <div className="flex flex-col gap-6">
        <ChapterMark number="02">{title}</ChapterMark>
        <ChapterIntro id="shipped-title" headline={headline} intro={intro} />
      </div>

      {featured.map((app) => (
        <article
          key={app.name}
          className="flex flex-wrap items-start gap-x-14 gap-y-8"
        >
          <ShotPanel
            title={app.name}
            screenshots={app.screenshots}
            className="flex-[1_1_100%] py-10"
          />
          <AppDetails app={app} />
          {app.modes && <AppModes modes={app.modes} />}
        </article>
      ))}

      {rest.map((app, index) => (
        <article
          key={app.name}
          className={cn(
            "flex items-center gap-x-14 gap-y-8",
            index % 2 === 0 ? "flex-wrap-reverse" : "flex-wrap",
          )}
        >
          {index % 2 === 0 && <AppDetails app={app} />}
          <ShotPanel
            title={app.name}
            screenshots={app.screenshots}
            className="flex-[3_1_460px] py-9"
          />
          {index % 2 === 1 && <AppDetails app={app} />}
        </article>
      ))}

      {upcoming.length > 0 && (
        <ul className="flex flex-col border-t-2 border-ink">
          {upcoming.map((project) => (
            <li
              key={project.name}
              className="flex flex-wrap gap-x-6 gap-y-1.5 border-b border-line py-4"
            >
              <span className="flex-[0_0_170px] pt-[3px] font-mono text-[13px] text-dim">
                {project.stage}
              </span>
              <span className="flex-[1_1_200px] font-semibold">
                {project.name}
              </span>
              <span className="flex-[2_1_340px] text-dim">{project.note}</span>
            </li>
          ))}
        </ul>
      )}
    </Chapter>
  )
}
