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

test('with nothing to book, it says so', async () => {
  says([])
  await assert.rejects(readKind(), /No kind of call/)
})

test('the place of the call is named in plain words', async () => {
  for (const [location, name] of [[{ type: 'integration', integration: 'google-meet' }, 'Google Meet'], [{ type: 'phone' }, 'the phone'], [{ type: 'integration', integration: 'new-thing' }, 'video']]) {
    says([type({ locations: [location] })])
    assert.equal((await readKind()).where, name)
    mock.restoreAll()
  }
})

test('days are written the same way all year', () => {
  assert.equal(dayOf(new Date(2027, 0, 4, 9)), '2027-01-04')
  assert.equal(dayOf(new Date(2027, 10, 23, 23, 59)), '2027-11-23')
})

test('free times are sorted by the visitor’s own day', async () => {
  const late = new Date(2027, 0, 4, 23, 30).toISOString()
  const early = new Date(2027, 0, 5, 0, 30).toISOString()
  says({ whatever: [{ start: late }, { start: early }] })
  assert.deepEqual([...(await readFree(kind))], [['2027-01-04', [late]], ['2027-01-05', [early]]])
})

test('it asks for the next four weeks, in the visitor’s time zone', async () => {
  const asked = says({})
  await readFree(kind)
  const { url } = sent(asked)
  const days = (Date.parse(url.searchParams.get('end')) - Date.parse(url.searchParams.get('start'))) / 86_400_000
  assert.equal(days, AHEAD)
  assert.equal(url.searchParams.get('timeZone'), zone())
})

test('a guest’s name and email never go into an address', async () => {
  const asked = says(made())
  await book(kind, start, guest)
  const { url, method, body } = sent(asked)
  assert.equal(method, 'POST')
  assert.equal(url.search, '')
  assert.deepEqual(JSON.parse(body).attendee, { name: guest.name, email: guest.email, timeZone: zone(), language: 'en' })
})

test('a guest’s note is sent only when there is one', async () => {
  const asked = says(made())
  await book(kind, start, guest)
  await book(kind, start, { ...guest, about: 'A project' })
  const [without, withNote] = asked.mock.calls.map((c) => JSON.parse(c.arguments[1].body))
  assert.ok(!('bookingFieldsResponses' in without))
  assert.deepEqual(withNote.bookingFieldsResponses, { notes: 'A project' })
})

test('the call link is shown when it is a secure address', async () => {
  says(made())
  assert.equal((await book(kind, start, guest)).link, 'https://meet.test/abc')
})

test('anything else in place of a call link is never made into one', async () => {
  for (const location of ['javascript:alert(1)', 'http://meet.test', 'integrations:daily', undefined]) {
    says(made({ location }))
    assert.equal((await book(kind, start, guest)).link, '', String(location))
    mock.restoreAll()
  }
})

test('a call that still has to be accepted says it is waiting', async () => {
  says(made({ status: 'pending' }))
  assert.equal((await book(kind, start, guest)).waits, true)
})

test('a time someone else just took asks for another one', async () => {
  says({ error: { message: 'User either already has booking at this time or is not available' } }, 400)
  await assert.rejects(book(kind, start, guest), (e) => e instanceof Refused && /Pick another/.test(e.message))
})

test('a wrong email address is named as the problem', async () => {
  says({ error: { message: 'attendee.email must be an email' } }, 400)
  await assert.rejects(book(kind, start, guest), (e) => e instanceof Refused && /email/.test(e.message))
})

test('any other trouble at cal.com is not blamed on the visitor', async () => {
  mock.method(globalThis, 'fetch', async () => new Response('<html>down</html>', { status: 502 }))
  await assert.rejects(book(kind, start, guest), (e) => !(e instanceof Refused) && /502/.test(e.message))
})
