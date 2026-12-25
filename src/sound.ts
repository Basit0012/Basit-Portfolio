/** Small interface sounds, made in the browser. They stay off until the visitor turns them on. */

type Note = [from: number, to: number, start: number, length: number, volume: number, shape: OscillatorType]
const sounds = {
  tap: [[540, 270, 0, 0.07, 0.16, 'sine']],
  tick: [[1500, 1200, 0, 0.025, 0.035, 'triangle']],
  on: [[523, 523, 0, 0.09, 0.12, 'sine'], [784, 784, 0.08, 0.16, 0.12, 'sine']],
  off: [[784, 784, 0, 0.08, 0.1, 'sine'], [523, 392, 0.07, 0.14, 0.1, 'sine']],
} satisfies Record<string, Note[]>
export type Sound = keyof typeof sounds
