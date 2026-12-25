// Book a call, against a pretend cal.com: nothing here ever books a real one.
import assert from 'node:assert/strict'
import { afterEach, mock, test } from 'node:test'
import { load } from './load.mjs'

const { links } = await load('/src/content/data.ts')
links.call = 'someone' // before calls.ts is read, so it doesn't start in practice
const { AHEAD, book, canBook, dayOf, practice, readFree, readKind, Refused, zone } = await load('/src/layout/calls.ts')

const kind = { slug: 'talk', minutes: 30, where: 'Google Meet' }
const guest = { name: 'A Guest', email: 'guest@site.test', about: '' }
const start = '2027-01-04T11:30:00.000Z'
const says = (data, status = 200) => mock.method(globalThis, 'fetch', async () => Response.json(status === 200 ? { data } : data, { status }))
const sent = (asked) => ({ url: new URL(asked.mock.calls[0].arguments[0]), ...asked.mock.calls[0].arguments[1] })
const type = (more) => ({ slug: 'talk', lengthInMinutes: 30, ...more })
const made = (more) => ({ start, end: '2027-01-04T12:00:00.000Z', status: 'accepted', location: 'https://meet.test/abc', ...more })

afterEach(() => mock.restoreAll())

test('with a cal.com name set, booking is real and on offer', () => {
  assert.equal(practice, false)
  assert.equal(canBook, true)
})

test('the half-hour call is offered first', async () => {
  says([type({ slug: 'long', lengthInMinutes: 60 }), type({ slug: 'half' })])
  assert.equal((await readKind()).slug, 'half')
})

test('without a half-hour call, the first one is offered', async () => {
  says([type({ slug: 'short', lengthInMinutes: 15 }), type({ slug: 'long', lengthInMinutes: 60 })])
  assert.deepEqual(await readKind(), { slug: 'short', minutes: 15, where: 'video' })
})

test('a hidden kind of call stays hidden', async () => {
  says([type({ slug: 'private', hidden: true }), type({ slug: 'open', lengthInMinutes: 15 })])
  assert.equal((await readKind()).slug, 'open')
})
