// The visitor counter: what it accepts, and how it counts.
import assert from 'node:assert/strict'
import { afterEach, mock, test } from 'node:test'
import { POST } from '../api/visitors.mjs'
import { AWAY, countHere, countOnline, readVisit } from '../server/visitors.mjs'

const one = '11111111-1111-4111-8111-111111111111'
const two = '22222222-2222-4222-8222-222222222222'
const empty = () => ({ people: 0, views: 0, numbers: {}, here: {} })
const visit = (id, more) => ({ id, opened: false, left: false, ...more })
const database = { url: 'https://counter.test', token: 'secret-token' }
const send = (body) => POST(new Request('https://site.test/api/visitors', { method: 'POST', body }))
const connect = () => Object.assign(process.env, { KV_REST_API_URL: database.url, KV_REST_API_TOKEN: database.token })

afterEach(() => {
  mock.restoreAll()
  delete process.env.KV_REST_API_URL
  delete process.env.KV_REST_API_TOKEN
})

test('a random id is let in', () => {
  assert.deepEqual(readVisit({ id: one }), visit(one))
})

test('an empty visit is turned away', () => {
  assert.equal(readVisit(null), null)
  assert.equal(readVisit({}), null)
})

test('an id that is not text is turned away', () => {
  for (const id of [7, true, [one], { id: one }]) assert.equal(readVisit({ id }), null)
})

test('an id with anything added to it is turned away', () => {
  for (const id of [`${one} `, `${one}'`, `x${one}`, `${one}\n`]) assert.equal(readVisit({ id }), null, JSON.stringify(id))
})

test('a script in place of an id is turned away', () => {
  assert.equal(readVisit({ id: '<script>alert(1)</script>' }), null)
  assert.equal(readVisit({ id: "redis.call('FLUSHALL')" }), null)
})

test('a page counts as opened only when it says exactly that', () => {
  assert.equal(readVisit({ id: one, opened: true }).opened, true)
  for (const opened of ['true', 1, {}]) assert.equal(readVisit({ id: one, opened }).opened, false)
})

test('a visitor leaves only when the page says exactly that', () => {
  assert.equal(readVisit({ id: one, left: true }).left, true)
  for (const left of ['true', 1, {}]) assert.equal(readVisit({ id: one, left }).left, false)
})

test('anything else sent with a visit is dropped', () => {
  assert.deepEqual(Object.keys(readVisit({ id: one, name: 'Someone', admin: true })).sort(), ['id', 'left', 'opened'])
})

test('the first visitor is number one', () => {
  assert.equal(countHere(visit(one), empty()).you, 1)
})

test('the next visitor gets the next number', () => {
  const book = empty()
  countHere(visit(one), book)
  assert.equal(countHere(visit(two), book).you, 2)
})

test('the same browser keeps its number', () => {
  const book = empty()
  countHere(visit(one), book)
  countHere(visit(two), book)
  const again = countHere(visit(one), book)
  assert.equal(again.you, 1)
  assert.equal(again.people, 2)
})

test('a view is counted when the page opens, not at every heartbeat', () => {
  const book = empty()
  countHere(visit(one, { opened: true }), book)
  countHere(visit(one), book)
  assert.equal(countHere(visit(one), book).views, 1)
})

test('two people on the page are both here', () => {
  const book = empty()
  countHere(visit(one), book, 1000)
  assert.equal(countHere(visit(two), book, 2000).here, 2)
})

test('someone who goes quiet stops being here', () => {
  const book = empty()
  countHere(visit(one), book, 0)
  assert.equal(countHere(visit(two), book, AWAY + 1).here, 1)
})

test('someone heard from just in time is still here', () => {
  const book = empty()
  countHere(visit(one), book, 0)
  assert.equal(countHere(visit(two), book, AWAY).here, 2)
})

test('one missed heartbeat does not make anyone leave', () => {
  assert.ok(AWAY > 2 * 30_000)
})

test('closing the page counts someone out at once', () => {
  const book = empty()
  countHere(visit(one), book, 0)
  countHere(visit(two), book, 0)
  countHere(visit(one, { left: true }), book, 1)
  assert.equal(countHere(visit(two), book, 2).here, 1)
})

test('leaving never hands out a number', () => {
  const book = empty()
  countHere(visit(one, { left: true }), book)
  assert.equal(book.people, 0)
})

test('coming back later brings the old number back', () => {
  const book = empty()
  countHere(visit(one), book, 0)
  countHere(visit(one, { left: true }), book, 1)
  countHere(visit(two), book, 2)
  assert.equal(countHere(visit(one), book, 3).you, 1)
})

test('the online counter turns the database’s list into names', async () => {
  mock.method(globalThis, 'fetch', async () => Response.json({ result: [73, 4, 90, 120] }))
  assert.deepEqual(await countOnline(visit(one), database), { you: 73, here: 4, people: 90, views: 120 })
})

test('the database’s key travels in the header, never in the address', async () => {
  const asked = mock.method(globalThis, 'fetch', async () => Response.json({ result: [1, 1, 1, 1] }))
  await countOnline(visit(one), database)
  const [url, { headers, body }] = asked.mock.calls[0].arguments
  assert.equal(headers.Authorization, 'Bearer secret-token')
  assert.ok(!url.includes('secret-token') && !body.includes('secret-token'))
})

test('a visitor’s id is handed over as a value, never written into the script', async () => {
  const asked = mock.method(globalThis, 'fetch', async () => Response.json({ result: [1, 1, 1, 1] }))
  await countOnline(visit(one), database)
  const [command, script, keys, ...rest] = JSON.parse(asked.mock.calls[0].arguments[1].body)
  assert.equal(command, 'EVAL')
  assert.ok(!script.includes(one))
  assert.equal(rest[keys], one)
})

test('a database that refuses is an error, not a zero', async () => {
  mock.method(globalThis, 'fetch', async () => new Response('', { status: 401 }))
  await assert.rejects(countOnline(visit(one), database), /401/)
})

test('without a database the counter says it is not connected', async () => {
  assert.equal((await send(JSON.stringify({ id: one }))).status, 503)
})

test('a message that is not JSON gets a clear no', async () => {
  connect()
  assert.equal((await send('not json')).status, 400)
})

test('a made-up id never reaches the database', async () => {
  connect()
  const asked = mock.method(globalThis, 'fetch', async () => Response.json({ result: [1, 1, 1, 1] }))
  assert.equal((await send(JSON.stringify({ id: 'me' }))).status, 400)
  assert.equal(asked.mock.callCount(), 0)
})

test('a counted visit is never kept by a cache', async () => {
  connect()
  mock.method(globalThis, 'fetch', async () => Response.json({ result: [1, 1, 1, 1] }))
  const answer = await send(JSON.stringify({ id: one }))
  assert.equal(answer.status, 200)
  assert.equal(answer.headers.get('cache-control'), 'no-store')
})

test('when the database is down, the visitor learns nothing about it', async () => {
  connect()
  mock.method(globalThis, 'fetch', async () => Promise.reject(new Error(`no route to ${database.url}`)))
  const answer = await send(JSON.stringify({ id: one }))
  assert.equal(answer.status, 502)
  assert.doesNotMatch(await answer.text(), /counter\.test|secret/)
})
