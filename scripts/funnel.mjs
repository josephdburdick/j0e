// Prints the last 30 days of the j0e.me funnel from Workers Analytics
// Engine: page views, /start views by source, and sent and failed inquiries
// by source.
//
// Needs CLOUDFLARE_ACCOUNT_ID and a CLOUDFLARE_API_TOKEN with the
// "Account Analytics: Read" permission, from your shell, never the repo.
// Usage: node scripts/funnel.mjs [days]

const days = Number(process.argv[2] ?? 30)
const account = process.env.CLOUDFLARE_ACCOUNT_ID
const token = process.env.CLOUDFLARE_API_TOKEN
if (!account || !token || !Number.isInteger(days) || days < 1) {
  console.error(
    "Set CLOUDFLARE_ACCOUNT_ID and CLOUDFLARE_API_TOKEN (Account Analytics: Read).",
  )
  process.exit(1)
}

const sql = `
  SELECT blob1 AS type, blob2 AS path, blob3 AS source,
         SUM(_sample_interval) AS count
  FROM j0e_events
  WHERE timestamp > NOW() - INTERVAL '${days}' DAY
  GROUP BY type, path, source
  ORDER BY count DESC
  FORMAT JSON`

const response = await fetch(
  `https://api.cloudflare.com/client/v4/accounts/${account}/analytics_engine/sql`,
  { method: "POST", headers: { Authorization: `Bearer ${token}` }, body: sql },
)
if (!response.ok) {
  console.error(`Analytics Engine answered HTTP ${response.status}`)
  process.exit(1)
}
const rows = (await response.json()).data.map((row) => ({
  ...row,
  count: Number(row.count),
}))

const sum = (filter) =>
  rows.filter(filter).reduce((total, row) => total + row.count, 0)
const views = rows.filter((row) => row.type === "view")

console.log(`j0e.me, last ${days} days\n`)
console.log(`Page views: ${sum((row) => row.type === "view")}`)
const byPath = new Map()
for (const row of views)
  byPath.set(row.path, (byPath.get(row.path) ?? 0) + row.count)
for (const [path, count] of [...byPath]
  .sort((a, b) => b[1] - a[1])
  .slice(0, 10)) {
  console.log(`  ${String(count).padStart(6)}  ${path}`)
}

const sources = new Set(
  rows.filter((row) => row.path === "/start").map((row) => row.source),
)
console.log("\n/start by source       views   sent failed   rate")
for (const source of sources) {
  const opened = sum(
    (row) =>
      row.type === "view" && row.path === "/start" && row.source === source,
  )
  const sent = sum((row) => row.type === "submit" && row.source === source)
  const failed = sum((row) => row.type === "failed" && row.source === source)
  const rate = opened ? `${Math.round((sent / opened) * 100)}%` : "-"
  console.log(
    `  ${(source || "(none)").padEnd(18)} ${String(opened).padStart(6)} ${String(sent).padStart(6)} ${String(failed).padStart(6)} ${rate.padStart(6)}`,
  )
}
console.log(
  `\nInquiries sent: ${sum((row) => row.type === "submit")} of ${sum((row) => row.type === "view" && row.path === "/start")} /start views`,
)
const failed = sum((row) => row.type === "failed")
if (failed)
  console.log(
    `Failed to send: ${failed}. They're saved in D1: npm run inquiries`,
  )
