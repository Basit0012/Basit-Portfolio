// Counts who has been here and who is here now. No names, no IP addresses: each browser makes up a random id for itself.

/** Someone who hasn't been heard from for this long has left. The page speaks up every 30 seconds. */
export const AWAY = 70_000
const ID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/

/** What the page may send. Anything else is turned away. */
export function readVisit(body) {
  if (!body || typeof body.id !== 'string' || !ID.test(body.id)) return null
  return { id: body.id, opened: body.opened === true, left: body.left === true }
}

// One script, so two people arriving in the same instant can't get the same number
const SCRIPT = `
if ARGV[4] == '1' then redis.call('ZREM', KEYS[4], ARGV[1]) return {0, 0, 0, 0} end
local you = redis.call('HGET', KEYS[1], ARGV[1])
if not you then
  you = redis.call('INCR', KEYS[2])
  redis.call('HSET', KEYS[1], ARGV[1], you)
end
if ARGV[3] == '1' then redis.call('INCR', KEYS[3]) end
redis.call('ZADD', KEYS[4], ARGV[2], ARGV[1])
redis.call('ZREMRANGEBYSCORE', KEYS[4], '-inf', ARGV[2] - ${AWAY})
return {tonumber(you), redis.call('ZCARD', KEYS[4]), tonumber(redis.call('GET', KEYS[2]) or 0), tonumber(redis.call('GET', KEYS[3]) or 0)}`

/** Online: a small Redis database (Upstash, free on Vercel), spoken to over https. */
export async function countOnline(visit, { url, token }) {
  const r = await fetch(url, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}` },
    body: JSON.stringify(['EVAL', SCRIPT, 4, 'visit:numbers', 'visit:people', 'visit:views', 'visit:here', visit.id, Date.now(), visit.opened ? 1 : 0, visit.left ? 1 : 0]),
    signal: AbortSignal.timeout(4000),
  })
  if (!r.ok) throw new Error(`The counter answered ${r.status}`)
  const [you, here, people, views] = (await r.json()).result
  return { you, here, people, views }
}

/** On this computer: the same rules, kept in one plain object. */
export function countHere(visit, book, now = Date.now()) {
  if (visit.left) {
    delete book.here[visit.id]
    return { you: 0, here: 0, people: 0, views: 0 }
  }
  book.numbers[visit.id] ??= ++book.people
  if (visit.opened) book.views++
  book.here[visit.id] = now
  for (const [id, at] of Object.entries(book.here)) if (at < now - AWAY) delete book.here[id]
  return { you: book.numbers[visit.id], here: Object.keys(book.here).length, people: book.people, views: book.views }
}
