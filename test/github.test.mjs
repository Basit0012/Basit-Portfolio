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
