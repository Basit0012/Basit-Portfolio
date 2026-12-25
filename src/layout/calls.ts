import { links } from '../content/data'

/**
 * Booking a call, through the public service of cal.com: it knows when I am free, keeps two people from taking the same time,
 * and sends both sides the invitation with the video link. No key is needed, so this works wherever the site is hosted.
 */

export type Kind = { slug: string; minutes: number; where: string }
/** The free times by day. Both are written for the visitor's own clock. */
export type Free = Map<string, string[]>
export type Guest = { name: string; email: string; about: string }
export type Booked = { start: string; end: string; link: string; waits: boolean }

/** On my own computer, before an account is connected, the calendar runs on made-up times and sends nothing. */
export const practice = import.meta.env.DEV && !links.call
export const canBook = practice || !!links.call

const SERVICE = import.meta.env.VITE_CAL ?? 'https://api.cal.com/v2'
export const zone = () => Intl.DateTimeFormat().resolvedOptions().timeZone
/** How far ahead a call can be booked, in days. */
export const AHEAD = 28

/** An answer from cal.com that the visitor can do something about. */
export class Refused extends Error {}

async function ask<T>(path: string, version: string, body?: object): Promise<T> {
  const res = await fetch(SERVICE + path, {
    headers: { 'cal-api-version': version, ...(body && { 'Content-Type': 'application/json' }) },
    ...(body && { method: 'POST', body: JSON.stringify(body) }),
    signal: AbortSignal.timeout(15_000),
  })
  const answer = await res.json().catch(() => null)
  if (!res.ok) {
    const why = String(answer?.error?.message ?? '')
    if (/already|not available|no longer|booked|conflict/i.test(why)) throw new Refused('Someone just took that time. Pick another one.')
    if (/email/i.test(why)) throw new Refused('That email address doesn’t look right.')
    throw new Error(why || `cal.com answered ${res.status}`)
  }
  return answer.data
}

const places: Record<string, string> = { 'google-meet': 'Google Meet', zoom: 'Zoom', 'cal-video': 'Cal Video', daily: 'Cal Video', msteams: 'Microsoft Teams' }
type CalKind = { slug: string; lengthInMinutes: number; hidden?: boolean; locations?: { type: string; integration?: string }[] }

export async function readKind(): Promise<Kind> {
  if (practice) return { slug: '30min', minutes: 30, where: 'Google Meet' }
  const all = await ask<CalKind[]>(`/event-types?username=${encodeURIComponent(links.call)}`, '2024-06-14')
  const shown = all.filter((k) => !k.hidden)
  const kind = shown.find((k) => k.lengthInMinutes === 30) ?? shown[0]
  if (!kind) throw new Error('No kind of call is open for booking')
  const place = kind.locations?.[0]
  return { slug: kind.slug, minutes: kind.lengthInMinutes, where: place?.type === 'phone' ? 'the phone' : places[place?.integration ?? ''] ?? 'video' }
}

/** The day a moment falls on, for the visitor: 2026-12-27. */
export const dayOf = (time: Date) => `${time.getFullYear()}-${String(time.getMonth() + 1).padStart(2, '0')}-${String(time.getDate()).padStart(2, '0')}`

export async function readFree(kind: Kind): Promise<Free> {
  const free: Free = new Map()
  const add = (start: string) => {
    const day = dayOf(new Date(start))
    free.set(day, [...(free.get(day) ?? []), start])
  }
  if (practice) {
    await new Promise((r) => setTimeout(r, 500))
    for (let d = 1; d < AHEAD; d++) {
      const at = new Date()
      at.setDate(at.getDate() + d)
      if (at.getDay() % 6) for (let half = 0; half < 7; half++) if ((d * 7 + half * 5) % 4) add(new Date(at.setHours(17, half * 30, 0, 0)).toISOString()), at.setHours(12)
    }
    return free
  }
  const until = new Date()
  until.setDate(until.getDate() + AHEAD)
  const query = new URLSearchParams({ username: links.call, eventTypeSlug: kind.slug, start: dayOf(new Date()), end: dayOf(until), timeZone: zone() })
  const days = await ask<Record<string, { start: string }[]>>(`/slots?${query}`, '2024-09-04')
  for (const times of Object.values(days)) for (const { start } of times) add(start)
  return free
}

export async function book(kind: Kind, start: string, { name, email, about }: Guest): Promise<Booked> {
  if (practice) {
    await new Promise((r) => setTimeout(r, 700))
    return { start, end: new Date(+new Date(start) + kind.minutes * 60_000).toISOString(), link: '', waits: false }
  }
  const made = await ask<{ start: string; end: string; status: string; location?: string }>('/bookings', '2024-08-13', {
    start: new Date(start).toISOString(),
    eventTypeSlug: kind.slug,
    username: links.call,
    attendee: { name, email, timeZone: zone(), language: 'en' },
    ...(about && { bookingFieldsResponses: { notes: about } }),
  })
  return { start: made.start, end: made.end, link: /^https:/.test(made.location ?? '') ? made.location! : '', waits: made.status === 'pending' }
}
