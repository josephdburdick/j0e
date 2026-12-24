import type { AppLink, Modes } from "@/lib/projectPages"
import Image from "next/image"

type StoreLink = AppLink & Required<Pick<AppLink, "badge">>

export const formatReleased = (value: string) =>
  new Date(value).toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  })

// Store guidelines require the stores' own badge artwork for this wording.
function StoreBadge({ link }: { link: StoreLink }) {
  const { badge } = link
  const { width = 120, height = 40 } = badge
  return (
    <a href={link.url} className="inline-block py-1">
      <Image
        src={badge.light}
        alt={link.label}
        width={width}
        height={height}
        className="h-11 w-auto dark:hidden"
      />
      <Image
        src={badge.dark}
        alt={link.label}
        width={width}
        height={height}
        className="hidden h-11 w-auto dark:block"
      />
    </a>
  )
}

export function AppLinks({ links }: { links: AppLink[] }) {
  const storeLinks = links.filter(
    (link): link is StoreLink => link.badge !== undefined,
  )
  const textLinks = links.filter((link) => !link.badge)
  return (
    <>
      {storeLinks.length > 0 && (
        <div className="flex flex-wrap items-center gap-x-3">
          {storeLinks.map((link) => (
            <StoreBadge key={link.url} link={link} />
          ))}
        </div>
      )}
      {textLinks.map((link) => (
        <a key={link.url} href={link.url} className="text-link self-start">
          {link.label}
        </a>
      ))}
    </>
  )
}

export function AppModes({
  modes,
  heading: Heading = "h4",
}: {
  modes: Modes
  heading?: "h2" | "h4"
}) {
  return (
    <div className="flex min-w-0 flex-[2_1_340px] flex-col gap-3.5">
      <Heading className="label text-xs text-dim">{modes.title}</Heading>
      <dl className="flex flex-col border-t-2 border-ink">
        {modes.items.map((item) => (
          <div
            key={item.name}
            className="flex flex-wrap gap-x-5 gap-y-1 border-b border-line py-3.5"
          >
            <dt className="flex-[0_0_170px] font-semibold">{item.name}</dt>
            <dd className="flex-[1_1_200px] text-dim">{item.note}</dd>
          </div>
        ))}
      </dl>
      {modes.link && (
        <a href={modes.link.url} className="text-link self-start">
          {modes.link.label}
        </a>
      )}
    </div>
  )
}
