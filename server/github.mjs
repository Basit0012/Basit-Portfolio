// Reads the public GitHub profile. No password or token is needed.
// Used by the website's own /api/github address, by the dev server, and by the build (which saves a backup copy).
const USER = 'Basit0012'

async function get(url, headers = {}) {
  const res = await fetch(url, { headers: { 'User-Agent': 'portfolio', ...headers }, signal: AbortSignal.timeout(9000) })
  if (!res.ok) throw new Error(`${url} answered ${res.status}`)
  return res
}

/** Every day of the last year: [date, how many contributions, shade from 0 to 4]. */
export function readCalendar(html) {
  const counts = new Map()
  for (const [, id, text] of html.matchAll(/<tool-tip[^>]*\bfor="([^"]+)"[^>]*>\s*([^<]*)/g)) {
    counts.set(id, Number(/^[\d,]+/.exec(text)?.[0].replace(/,/g, '') ?? 0))
  }
  const days = []
  for (const [cell] of html.matchAll(/<td[^>]*\bdata-date="[^>]*>/g)) {
    const of = (name) => new RegExp(`\\b${name}="([^"]*)"`).exec(cell)?.[1]
    days.push([of('data-date'), counts.get(of('id')) ?? 0, Number(of('data-level') ?? 0)])
  }
  days.sort((a, b) => (a[0] < b[0] ? -1 : 1))
  if (days.length < 300) throw new Error('GitHub changed its calendar page')
  return { total: days.reduce((sum, day) => sum + day[1], 0), days }
}

async function readRepos() {
  const token = process.env.GITHUB_TOKEN // optional, only raises GitHub's hourly limit
  const res = await get(`https://api.github.com/users/${USER}/repos?per_page=100&sort=pushed`, token ? { Authorization: `Bearer ${token}` } : {})
  return (await res.json()).filter((r) => !r.fork && !r.archived && r.size > 0).map((r) => ({
    name: r.name, about: r.description ?? '', language: r.language ?? '', created: r.created_at, pushed: r.pushed_at, site: r.homepage ?? '',
  }))
}

export async function readGithub() {
  const [calendar, repos] = await Promise.all([
    get(`https://github.com/users/${USER}/contributions`).then((r) => r.text()).then(readCalendar),
    readRepos().catch(() => null), // the graph is still worth showing if the repo list is busy
  ])
  return { ...calendar, repos }
}
