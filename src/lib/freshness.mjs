/**
 * The decisions the weekly freshness job makes, kept apart from the
 * browser and the network so `node --test` covers them. Plain ESM with no
 * imports.
 */

/** A phone shot fills the frame's 402x778 screen at 2x; a desktop shot is 1440x900. */
export const VIEWPORTS = {
  mobile: { width: 402, height: 778, scale: 2 },
  desktop: { width: 1440, height: 900, scale: 1 },
}

/**
 * Share of pixels that must differ before a shot counts as changed. Live
 * pages never render the same twice (maps, globes, lossy re-encoding), and a
 * retake that only differs by that noise shouldn't open a pull request.
 */
export const CHANGED_SHARE = 0.03

/**
 * @param {{ apps: { name: string, screenshots: object[] }[] }} content apps.md front matter
 */
export function shotsToRetake(content) {
  const retake = []
  const skipped = []
  for (const app of content.apps) {
    for (const shot of app.screenshots) {
      const entry = { app: app.name, ...shot }
      if (shot.capture && VIEWPORTS[shot.kind]) retake.push(entry)
      else skipped.push(entry)
    }
  }
  return { retake, skipped }
}

/**
 * The numbers an alt text states that the page no longer shows.
 * @param {string} alt
 * @param {string} pageText
 */
export function staleNumbers(alt, pageText) {
  const shown = new Set(pageText.match(/\d[\d,.]*\d|\d/g) ?? [])
  return (alt.match(/\d[\d,.]*\d|\d/g) ?? []).filter(
    (number) => !shown.has(number),
  )
}

/** Every http(s) link in a content file's text, without trailing punctuation. */
export function linksIn(text) {
  const found = text.match(/https?:\/\/[^\s"'<>)\]]+/g) ?? []
  return [...new Set(found.map((url) => url.replace(/[.,;:]+$/, "")))]
}

/**
 * Sites that turn automated requests away answer 401, 403, 429 or 999 for
 * pages that load fine in a browser, so those can't be called broken.
 * @param {number | null} status null when the request never got an answer
 * @returns {"ok" | "blocked" | "broken"}
 */
export function linkState(status) {
  if (status === null) return "broken"
  if (status >= 200 && status < 400) return "ok"
  if ([401, 403, 429, 999].includes(status)) return "blocked"
  return "broken"
}

const raw = (repo, ref, path) =>
  `https://raw.githubusercontent.com/${repo}/${ref}/public${path}`

/**
 * The pull request body, or the job summary when nothing changed.
 * @param {{
 *   repo: string, before: string, after: string,
 *   changed: { app: string, src: string, alt: string, url: string, share: number, stale: string[] }[],
 *   same: { app: string, src: string }[],
 *   skipped: { app: string, src: string }[],
 *   failed: { app: string, src: string, error: string }[],
 *   links: { url: string, state: string, status: number | null }[],
 * }} report
 */
export function reportMarkdown(report) {
  const { repo, before, after, changed, same, skipped, failed, links } = report
  const lines = []
  if (changed.length) {
    lines.push("## Screenshots that changed", "")
    for (const shot of changed) {
      lines.push(
        `### ${shot.app}: \`${shot.src.split("/").pop()}\``,
        "",
        `From ${shot.url}. ${Math.round(shot.share * 100)}% of its pixels differ.`,
        "",
        "| Before | After |",
        "|---|---|",
        `| ![before](${raw(repo, before, shot.src)}) | ![after](${raw(repo, after, shot.src)}) |`,
        "",
        `Alt text: "${shot.alt ?? ""}"`,
        "",
      )
      if (shot.stale.length)
        lines.push(
          `**Check the alt text.** It says ${shot.stale.join(", ")}, which the page no longer shows. It was left as it is.`,
          "",
        )
    }
  } else {
    lines.push("## Screenshots", "", "No screenshot changed.", "")
  }
  if (failed.length) {
    lines.push("## Screenshots that couldn't be retaken", "")
    for (const shot of failed)
      lines.push(`- ${shot.app}: \`${shot.src}\`: ${shot.error}`)
    lines.push("")
  }
  const broken = links.filter((link) => link.state === "broken")
  const blocked = links.filter((link) => link.state === "blocked")
  lines.push("## Links", "")
  if (broken.length) {
    lines.push("These didn't load:", "")
    for (const link of broken)
      lines.push(`- ${link.url} (${link.status ?? "no answer"})`)
    lines.push("")
  } else {
    lines.push(
      `All ${links.length - blocked.length} links that could be checked loaded.`,
      "",
    )
  }
  if (blocked.length)
    lines.push(
      `${blocked.length} turned an automated request away, so they weren't checked: ${[...new Set(blocked.map((link) => new URL(link.url).hostname))].join(", ")}.`,
      "",
    )
  lines.push(
    "## Not covered",
    "",
    `${same.length} screenshot${same.length === 1 ? "" : "s"} retaken and unchanged. ${skipped.length} can't be retaken by this job (they need a sign-in or are composed by hand): ${skipped.map((shot) => `\`${shot.src.split("/").pop()}\``).join(", ")}.`,
  )
  return lines.join("\n")
}
