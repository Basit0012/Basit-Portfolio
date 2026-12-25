// Reads the public GitHub profile. No password or token is needed.
// Used by the website's own /api/github address, by the dev server, and by the build (which saves a backup copy).
const USER = 'Basit0012'
const CALENDAR = `https://github.com/users/${USER}/contributions`

async function get(url, headers = {}) {
  const res = await fetch(url, { headers: { 'User-Agent': 'portfolio', ...headers }, signal: AbortSignal.timeout(9000) })
  if (!res.ok) throw new Error(`${url} answered ${res.status}`)
  return res
}

/** Every day on a calendar page, in order: [date, how many contributions, shade from 0 to 4]. */
function readDays(html) {
  const counts = new Map()
  for (const [, id, text] of html.matchAll(/<tool-tip[^>]*\bfor="([^"]+)"[^>]*>\s*([^<]*)/g)) {
    counts.set(id, Number(/^[\d,]+/.exec(text)?.[0].replace(/,/g, '') ?? 0))
  }
  const days = []
  for (const [cell] of html.matchAll(/<td[^>]*\bdata-date="[^>]*>/g)) {
    const of = (name) => new RegExp(`\\b${name}="([^"]*)"`).exec(cell)?.[1]
    days.push([of('data-date'), counts.get(of('id')) ?? 0, Number(of('data-level') ?? 0)])
  }
  return days.sort((a, b) => (a[0] < b[0] ? -1 : 1))
}

const total = (days) => days.reduce((sum, day) => sum + day[1], 0)

/** The last year, day by day, and its total. */
export function readCalendar(html) {
  const days = readDays(html)
  if (days.length < 300) throw new Error('GitHub changed its calendar page')
  return { total: total(days), days }
}

/**
 * The last year up to today in India. GitHub's own chart ends at today in UTC, so from midnight to 5:30 in the morning
 * it leaves out a day that has already begun here. The page for the whole year has that day, so it is added from there.
 */
async function readYear(now) {
  const today = now.toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' })
  const year = today.slice(0, 4)
  const page = (query = '') => get(CALENDAR + query).then((r) => r.text())
  const [chart, whole] = await Promise.all([
    page().then(readCalendar),
    today > now.toISOString().slice(0, 10) ? page(`?from=${year}-01-01&to=${year}-12-31`).then(readDays).catch(() => []) : [],
  ])
  const last = chart.days.at(-1)[0]
  const days = [...chart.days, ...whole.filter(([date]) => date > last && date <= today)]
  return { total: total(days), days }
}

async function readRepos() {
  const token = process.env.GITHUB_TOKEN // optional, only raises GitHub's hourly limit
  const res = await get(`https://api.github.com/users/${USER}/repos?per_page=100&sort=pushed`, token ? { Authorization: `Bearer ${token}` } : {})
  return (await res.json()).filter((r) => !r.fork && !r.archived && r.size > 0).map((r) => ({
    name: r.name, about: r.description ?? '', language: r.language ?? '', created: r.created_at, pushed: r.pushed_at, site: r.homepage ?? '',
  }))
}

export async function readGithub(now = new Date()) {
  const [calendar, repos] = await Promise.all([
    readYear(now),
    readRepos().catch(() => null), // the graph is still worth showing if the repo list is busy
  ])
  return { ...calendar, repos }
}
