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
