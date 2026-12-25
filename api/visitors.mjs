import { countOnline, readVisit } from '../server/visitors.mjs'

// Vercel runs this when the page says someone is here. Until a database is connected it answers 503, and the page hides the counter.
export async function POST(request) {
  const url = process.env.KV_REST_API_URL ?? process.env.UPSTASH_REDIS_REST_URL
  const token = process.env.KV_REST_API_TOKEN ?? process.env.UPSTASH_REDIS_REST_TOKEN
  const say = (body, status) => Response.json(body, { status, headers: { 'Cache-Control': 'no-store' } })
  if (!url || !token) return say({ error: 'No counter is connected' }, 503)
  const visit = readVisit(await request.json().catch(() => null))
  if (!visit) return say({ error: 'Not a visit' }, 400)
  try {
    return say(await countOnline(visit, { url, token }), 200)
  } catch {
    return say({ error: 'The counter is not answering' }, 502)
  }
}
