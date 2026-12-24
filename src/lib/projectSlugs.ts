/**
 * The slug of every project page, in src/api/apps.md and work.md order.
 * Kept here as well so the worker can check a `project-<slug>` source tag
 * without reading the content files; a test keeps the two in step.
 */
export const PROJECT_SLUGS = [
  "shot-clock",
  "cue-quest",
  "pooltabl-es",
  "where-is-johnny",
  "kate-french",
  "betania",
  "smart-fields",
  "agent-schedule-requests",
  "app-layout-and-navigation",
  "design-token-migration",
  "trading-dashboard",
  "unqork-design-system",
] as const

export type ProjectSlug = (typeof PROJECT_SLUGS)[number]
