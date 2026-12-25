import { countOnline, readVisit } from '../lib/visitors.mjs'

// Vercel runs this when the page says someone is here. Until a database is connected it answers 503, and the page hides the counter.
export async function POST(request) {
}
