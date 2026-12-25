import { useEffect, useId, useRef, useState, type FormEvent } from 'react'
import { AHEAD, book, dayOf, practice, readFree, readKind, Refused, type Booked, type Free, type Kind } from './calls'
import { links } from '../content/data'
import { lockScroll } from '../lib/hooks'

const say = (time: Date | string, how: Intl.DateTimeFormatOptions) => new Date(time).toLocaleString('en-GB', how)
const clock = (time: string) => new Date(time).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })
const zoneName = () => new Intl.DateTimeFormat('en-GB', { timeZoneName: 'long' }).formatToParts().find((p) => p.type === 'timeZoneName')?.value
const longDay = (time: Date | string) => say(time, { weekday: 'long', day: 'numeric', month: 'long' })

/** Four weeks, from the Monday of this one. */
function weeks() {
  const first = new Date()
  first.setHours(12, 0, 0, 0)
  first.setDate(first.getDate() - ((first.getDay() + 6) % 7))
  return Array.from({ length: AHEAD + 7 }, (_, i) => {
    const day = new Date(first)
    day.setDate(first.getDate() + i)
    return day
  })
}

/** Pick a day, a time, say who you are: booked. */
export default function Call({ onClose }: { onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null)
  const step = useRef<HTMLHeadingElement>(null)
  const title = useId()
  const [kind, setKind] = useState<Kind | null>(null)
  const [free, setFree] = useState<Free | null>(null)
  const [day, setDay] = useState('')
  const [time, setTime] = useState('')
  const [booked, setBooked] = useState<Booked | null>(null)
  const [busy, setBusy] = useState(false)
  const [wrong, setWrong] = useState('')
  const [lost, setLost] = useState(false)

  const read = async (known?: Kind) => {
    setLost(false)
    try {
      const k = known ?? (await readKind())
      setKind(k)
      const f = await readFree(k)
      setFree(f)
      setDay((now) => (f.has(now) ? now : [...f.keys()].sort()[0] ?? ''))
    } catch {
      setLost(true)
    }
  }
  useEffect(() => {
    if (!dialog.current!.open) dialog.current!.showModal()
    lockScroll(true)
    void read()
    return () => lockScroll(false)
  }, [])
  // A new step is read out from its heading
  useEffect(() => {
    if (time || booked) step.current?.focus()
  }, [time, booked])

  const send = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (!kind || busy) return
    const form = new FormData(e.currentTarget)
    const field = (name: string) => String(form.get(name) ?? '').trim()
    setBusy(true)
    setWrong('')
    try {
      setBooked(await book(kind, time, { name: field('name'), email: field('email'), about: field('about') }))
    } catch (error) {
      setWrong(error instanceof Refused ? error.message : 'That didn’t go through. Check your connection and try again.')
      void read(kind)
    } finally {
      setBusy(false)
    }
  }

  const today = dayOf(new Date())
  const days = weeks()
  const times = free?.get(day) ?? []

  return (
    <dialog ref={dialog} className="call" aria-labelledby={title} onClose={onClose} onClick={(e) => e.target === dialog.current && dialog.current.close()}>
      <div className="call-side">
        <h2 id={title}>Book a call</h2>
        <p>{kind ? `${kind.minutes} minutes on ${kind.where}. ` : ''}Bring a role, a project or a hard question.</p>
        <p className="call-zone">Times are on your clock: {zoneName()}</p>
        {practice && <p className="call-zone">Practice mode: these times are made up and nothing is sent.</p>}
      </div>
      <div className="call-main">
        <button type="button" className="call-close" onClick={() => dialog.current?.close()}>Close</button>
        {booked ? (
          <div className="call-done" role="status">
            <h3 ref={step} tabIndex={-1}>{booked.waits ? 'Nearly there' : 'See you then'}</h3>
            <p className="call-when">{longDay(booked.start)}<br />{clock(booked.start)} to {clock(booked.end)}</p>
            <p>{practice ? 'On the live site, the invitation goes out by email now.' : booked.waits ? 'I’ll confirm it, and then the invitation lands in your inbox.' : 'The invitation is on its way to your inbox, with links to move or cancel it.'}</p>
            {booked.link && <a className="button" href={booked.link} target="_blank" rel="noreferrer">Open the call link</a>}
          </div>
        ) : lost ? (
          <div className="call-done" role="alert">
            <h3>The calendar isn’t answering</h3>
            <p>Try once more, or just send me an email.</p>
            <div className="call-do">
              <button type="button" className="button" onClick={() => void read()}>Try again</button>
              <a className="button is-quiet" href={`mailto:${links.email}?subject=A%20call`}>Email me</a>
            </div>
          </div>
        ) : time ? (
          <form onSubmit={send}>
            <h3 ref={step} tabIndex={-1}>{longDay(time)}, {clock(time)}</h3>
            <label>Your name<input name="name" autoComplete="name" required maxLength={80} /></label>
            <label>Email<input name="email" type="email" autoComplete="email" required maxLength={120} /></label>
            <label><span>What’s it about? <i>Optional</i></span><textarea name="about" rows={3} maxLength={600} /></label>
            {wrong && <p className="call-wrong" role="alert">{wrong}</p>}
            <div className="call-do">
              <button type="submit" className="button" aria-disabled={busy}>{busy ? 'Booking…' : 'Book it'}</button>
              <button type="button" className="button is-quiet" onClick={() => { setTime(''); setWrong('') }}>Change time</button>
            </div>
          </form>
        ) : (
          <div className="call-pick" aria-busy={!free}>
            <h3>Pick a day</h3>
            <div className="call-days">
              {days.slice(0, 7).map((d) => <span key={d.getDay()} aria-hidden="true">{say(d, { weekday: 'short' })}</span>)}
              {days.map((d, i) => {
                const id = dayOf(d)
                const open = !!free?.has(id)
                return (
                  <button key={id} type="button" disabled={!open} aria-pressed={id === day} aria-label={longDay(d)} className={id === today ? 'is-today' : undefined} onClick={() => setDay(id)}>
                    {(d.getDate() === 1 || !i) && <small>{say(d, { month: 'short' })}</small>}{d.getDate()}
                  </button>
                )
              })}
            </div>
            {!free ? <p className="call-wait" role="status">Looking for free times…</p> : day ? (
              <>
                <h3 aria-live="polite">{longDay(`${day}T12:00`)}</h3>
                <div className="call-times">
                  {times.map((t) => <button key={t} type="button" onClick={() => setTime(t)}>{clock(t)}</button>)}
                </div>
              </>
            ) : <p className="call-wait">No free times in the next four weeks. Email me and we’ll find one.</p>}
          </div>
        )}
      </div>
    </dialog>
  )
}
