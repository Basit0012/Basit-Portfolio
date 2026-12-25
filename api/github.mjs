import { readGithub } from '../server/github.mjs'

// Vercel runs this when the page asks for /api/github. The answer is kept for an hour, so GitHub is asked at most hourly.
export async function GET() {
  try {
    return Response.json(await readGithub(), { headers: { 'Cache-Control': 'public, s-maxage=3600, stale-while-revalidate=86400' } })
  } catch {
    return Response.json({ error: 'GitHub is not answering' }, { status: 502 })
  }
}
