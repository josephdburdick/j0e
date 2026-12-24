import api from "@/api"
import { projectPages } from "@/lib/projectPages"
import { PROJECT_SLUGS } from "@/lib/projectSlugs"
import { ImageResponse } from "next/og"

export const alt = "A project by Joe Burdick"
export const size = { width: 1200, height: 630 }
export const contentType = "image/png"

export function generateStaticParams() {
  return PROJECT_SLUGS.map((slug) => ({ slug }))
}

export default async function Image({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params
  const project = projectPages(await api()).find(
    (page) => page.slug === slug,
  )
  const name = project?.name ?? "Projects"
  const section = project?.kind === "client" ? "Client work" : "Shipped"
  const detail =
    project?.kind === "client"
      ? `${project.project.client}, ${project.project.years}`
      : (project?.app.status ?? "")

  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        padding: "72px 80px",
        background: "#f3f4f1",
        color: "#111418",
      }}
    >
      <div
        style={{
          display: "flex",
          gap: 18,
          fontSize: 28,
          letterSpacing: 2,
          color: "#555e69",
        }}
      >
        <span>j0e.me</span>
        <span style={{ color: "#1d4fd8" }}>/</span>
        <span>{section}</span>
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
        <div
          style={{
            display: "flex",
            fontSize: name.length > 22 ? 76 : 96,
            lineHeight: 1.05,
            fontWeight: 800,
          }}
        >
          {name}
        </div>
        <div
          style={{
            display: "flex",
            fontSize: 36,
            lineHeight: 1.3,
            color: "#555e69",
          }}
        >
          {project?.summary ?? ""}
        </div>
      </div>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          borderTop: "4px solid #111418",
          paddingTop: 28,
          fontSize: 28,
        }}
      >
        <span>Joe Burdick</span>
        <span style={{ color: "#555e69" }}>{detail}</span>
      </div>
    </div>,
    size,
  )
}
