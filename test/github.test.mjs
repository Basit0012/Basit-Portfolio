// Reading the GitHub profile: the calendar page, the repo list, and what happens when GitHub is down.
import assert from 'node:assert/strict'
import { afterEach, mock, test } from 'node:test'
import { GET } from '../api/github.mjs'
import { readCalendar, readGithub } from '../server/github.mjs'

const dayAt = (i) => new Date(Date.UTC(2026, 0, 1 + i)).toISOString().slice(0, 10)
/** A calendar page like GitHub's, with every day empty except the ones given: { 5: ['1,024 contributions', 4] }. */
const calendar = (busy = {}, length = 365) =>
  Array.from({ length }, (_, i) => {
    const [says, shade] = busy[i] ?? ['No contributions', 0]
    return `<td tabindex="0" data-date="${dayAt(i)}" id="day-${i}" data-level="${shade}" role="gridcell"></td><tool-tip for="day-${i}" popover="manual">${says} on a day.</tool-tip>`
  }).join('\n')
const repo = (more) => ({ name: 'one', fork: false, archived: false, size: 10, description: 'A thing', language: 'C#', created_at: 'a', pushed_at: 'b', homepage: 'https://x.test', ...more })
const answer = (repos, page = calendar()) => mock.method(globalThis, 'fetch', async (url) => (url.includes('api.github.com') ? (repos ? Response.json(repos) : new Response('', { status: 403 })) : page ? new Response(page) : new Response('', { status: 500 })))

afterEach(() => {
  mock.restoreAll()
  delete process.env.GITHUB_TOKEN
})

test('a quiet day counts as zero', () => {
  assert.deepEqual(readCalendar(calendar()).days[0], ['2026-01-01', 0, 0])
})

test('a busy day keeps its count and its shade', () => {
  assert.deepEqual(readCalendar(calendar({ 3: ['12 contributions', 2] })).days[3], ['2026-01-04', 12, 2])
})

test('a day with one contribution counts, without its s', () => {
  assert.equal(readCalendar(calendar({ 3: ['1 contribution', 1] })).days[3][1], 1)
})

test('a count over a thousand is read past its comma', () => {
  assert.equal(readCalendar(calendar({ 8: ['1,987 contributions', 4] })).days[8][1], 1987)
})

test('the total is the sum of the days', () => {
  assert.equal(readCalendar(calendar({ 1: ['3 contributions', 1], 200: ['1,000 contributions', 4] })).total, 1003)
})

test('days come out in order, though GitHub sends them by weekday', () => {
  const rows = calendar().split('\n')
  const shuffled = [...rows.filter((_, i) => i % 7 === 3), ...rows.filter((_, i) => i % 7 !== 3)].join('\n')
  const dates = readCalendar(shuffled).days.map(([date]) => date)
  assert.deepEqual(dates, dates.toSorted())
})

test('a day without its tooltip is zero, not a crash', () => {
  const page = calendar({ 2: ['5 contributions', 1] }).replace(/<tool-tip for="day-2".*?<\/tool-tip>/, '')
  assert.equal(readCalendar(page).days[2][1], 0)
})

test('a page with too few days is refused, so a half-read year is never shown', () => {
  assert.throws(() => readCalendar(calendar({}, 120)), /changed its calendar/)
  assert.throws(() => readCalendar('<html></html>'), /changed its calendar/)
})

test('forks are left out', async () => {
  answer([repo(), repo({ name: 'two', fork: true })])
  assert.deepEqual((await readGithub()).repos.map((r) => r.name), ['one'])
})

test('archived repos are left out', async () => {
  answer([repo(), repo({ name: 'two', archived: true })])
  assert.deepEqual((await readGithub()).repos.map((r) => r.name), ['one'])
})

test('empty repos are left out', async () => {
  answer([repo(), repo({ name: 'two', size: 0 })])
  assert.deepEqual((await readGithub()).repos.map((r) => r.name), ['one'])
})

test('a repo without a description, language or site gets empty words, not null', async () => {
  answer([repo({ description: null, language: null, homepage: null })])
  assert.deepEqual((await readGithub()).repos[0], { name: 'one', about: '', language: '', created: 'a', pushed: 'b', site: '' })
})

test('the graph still shows when only the repo list is busy', async () => {
  answer(null)
  const now = await readGithub()
  assert.equal(now.repos, null)
  assert.equal(now.days.length, 365)
})

test('no token means no Authorization header', async () => {
  const asked = answer([])
  await readGithub()
  for (const call of asked.mock.calls) assert.ok(!call.arguments[1].headers.Authorization)
})

test('a token goes to GitHub’s API and nowhere else', async () => {
  process.env.GITHUB_TOKEN = 'secret-token'
  const asked = answer([])
  await readGithub()
  for (const { arguments: [url, { headers }] } of asked.mock.calls) {
    assert.equal(headers.Authorization, new URL(url).host === 'api.github.com' ? 'Bearer secret-token' : undefined, url)
  }
})

test('the site’s own address answers with the year, kept for an hour', async () => {
  answer([repo()])
  const said = await GET()
  assert.equal(said.status, 200)
  assert.match(said.headers.get('cache-control'), /s-maxage=3600/)
})

test('when GitHub is down the answer says so, and is not kept', async () => {
  answer([repo()], '')
  const said = await GET()
  assert.equal(said.status, 502)
  assert.equal(said.headers.get('cache-control'), null)
})

/** GitHub on 26 December: the chart ends on the 25th, and the page for the year already knows the 26th. */
const nightTime = (whole = calendar({ 358: ['10 contributions', 1], 359: ['184 contributions', 2], 360: ['7 contributions', 1] })) =>
  mock.method(globalThis, 'fetch', async (url) => {
    if (url.includes('api.github.com')) return Response.json([])
    if (url.includes('?from=')) return whole ? new Response(whole) : new Response('', { status: 500 })
    return new Response(calendar({ 358: ['10 contributions', 1] }, 359))
  })

test('after midnight in India, today’s work counts though GitHub’s chart hasn’t reached it', async () => {
  nightTime()
  const now = await readGithub(new Date('2026-12-26T01:15:00+05:30'))
  assert.deepEqual(now.days.at(-1), ['2026-12-26', 184, 2])
  assert.equal(now.total, 194)
})

test('from 5:30 in the morning GitHub’s chart is enough, and no day is counted twice', async () => {
  const asked = nightTime()
  assert.equal((await readGithub(new Date('2026-12-26T05:30:00+05:30'))).total, 10)
  assert.ok(!asked.mock.calls.some((c) => c.arguments[0].includes('?from=')))
})

test('if only the page for the year is down, the chart still shows', async () => {
  nightTime('')
  assert.equal((await readGithub(new Date('2026-12-26T01:15:00+05:30'))).total, 10)
})

test('on New Year’s night it asks for the new year', async () => {
  const asked = nightTime()
  await readGithub(new Date('2027-01-01T00:10:00+05:30'))
  assert.ok(asked.mock.calls.some((c) => c.arguments[0].endsWith('?from=2027-01-01&to=2027-12-31')))
})
