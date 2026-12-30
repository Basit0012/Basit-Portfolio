import { useEffect, useSyncExternalStore } from 'react'

/** Small interface sounds, made in the browser. They stay off until the visitor turns them on. */

type Note = [from: number, to: number, start: number, length: number, volume: number, shape: OscillatorType]
const sounds = {
  tap: [[540, 270, 0, 0.07, 0.16, 'sine']],
  tick: [[1500, 1200, 0, 0.025, 0.035, 'triangle']],
  on: [[523, 523, 0, 0.09, 0.12, 'sine'], [784, 784, 0.08, 0.16, 0.12, 'sine']],
  off: [[784, 784, 0, 0.08, 0.1, 'sine'], [523, 392, 0.07, 0.14, 0.1, 'sine']],
} satisfies Record<string, Note[]>
export type Sound = keyof typeof sounds

let enabled = false
let audio: AudioContext | null = null
const listeners = new Set<() => void>()

function ring(notes: Note[], out: AudioNode, when: number) {
  for (const [from, to, start, length, volume, shape] of notes) {
    const at = when + start
    const tone = audio!.createOscillator()
    const level = audio!.createGain()
    tone.type = shape
    tone.frequency.setValueAtTime(from, at)
    tone.frequency.exponentialRampToValueAtTime(to, at + length)
    level.gain.setValueAtTime(0.0001, at)
    level.gain.exponentialRampToValueAtTime(volume, at + 0.006)
    level.gain.exponentialRampToValueAtTime(0.0001, at + length)
    tone.connect(level).connect(out)
    tone.start(at)
    tone.stop(at + length + 0.02)
  }
}

/** Browsers only allow sound after a click or key press, so a hover can't be the first one. */
function awake(hovering: boolean) {
  if (!enabled || (hovering && audio?.state !== 'running')) return false
  audio ??= new AudioContext()
  if (audio.state === 'suspended') void audio.resume()
  return true
}

function play(name: Sound) {
  if (awake(name === 'tick')) ring(sounds[name] as Note[], audio!.destination, audio!.currentTime)
}

let stopTune = () => {}

/** A note for each step of a diagram, in time with its dot. A game gets two low notes instead. Starting one stops the last. */
export function playTune({ steps, beat, key, hovering }: { steps: number; beat: number; key: number; hovering: boolean }) {
  stopTune()
  if (!awake(hovering)) return
  const out = audio!.createGain()
  out.connect(audio!.destination)
  const scale = [0, 2, 4, 7, 9, 12, 14]
  const note = (semitones: number) => 262 * 2 ** (semitones / 12)
  const notes: Note[] = steps
    ? Array.from({ length: steps }, (_, i): Note[] => {
        const pitch = note(scale[i % scale.length] + (key % 5))
        return [[pitch, pitch, i * beat, 0.5, 0.11, 'sine'], [pitch * 2, pitch * 2, i * beat, 0.16, 0.035, 'triangle']]
      }).flat()
    : [[note(key % 5) / 3, note(key % 5) / 3, 0, 0.9, 0.2, 'triangle'], [note(key % 5) / 3.4, note(key % 5) / 3.6, 0.32, 1.5, 0.2, 'triangle']]
  ring(notes, out, audio!.currentTime + 0.05)
  stopTune = () => {
    out.gain.setTargetAtTime(0, audio!.currentTime, 0.03)
    setTimeout(() => out.disconnect(), 250)
    stopTune = () => {}
  }
}
export const hushTune = () => stopTune()

function saved() {
  try {
    return localStorage.getItem('sound') === 'on'
  } catch {
    return false
  }
}

const HOVER = '.project, .card, .film-main, .reel-play, .stage-picks button, .island a, .island button, .links a'

function set(on: boolean) {
  enabled = on
  if (!on) stopTune()
  listeners.forEach((tell) => tell())
}

/** The one sound switch. The menu and the project list both show it. */
export function useSoundSwitch() {
  const on = useSyncExternalStore((tell) => (listeners.add(tell), () => void listeners.delete(tell)), () => enabled, () => false)
  const toggle = () => {
    if (on) play('off')
    set(!on)
    if (!on) play('on')
    try {
      localStorage.setItem('sound', on ? 'off' : 'on')
    } catch {
      // Private browsing: the choice lasts for this visit only.
    }
  }
  return { on, toggle }
}

/** Plays a sound for every link and button. An element can ask for its own with data-sound, or for none. */
export function useSounds() {
  useEffect(() => {
    set(saved())
    let last: Element | null = null
    const press = (e: MouseEvent) => {
      const hit = (e.target as Element).closest<HTMLElement>('a, button')
      if (hit && hit.dataset.sound !== 'none') play((hit.dataset.sound as Sound | undefined) ?? 'tap')
    }
    const hover = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return
      const hit = (e.target as Element).closest(HOVER)
      if (hit && hit !== last) play('tick')
      last = hit
    }
    document.addEventListener('click', press)
    document.addEventListener('pointerover', hover)
    return () => {
      document.removeEventListener('click', press)
      document.removeEventListener('pointerover', hover)
    }
  }, [])
  return useSoundSwitch()
}
