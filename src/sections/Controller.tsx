import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react'
import { Alignment, Fit, Layout, Rive, RuntimeLoader, type StateMachineInput } from '@rive-app/canvas-lite'
import wasm from '@rive-app/canvas-lite/rive.wasm?url'
import { spots } from './spots'
import { wantsLess } from '../lib/screen'

RuntimeLoader.setWasmUrl(wasm) // from this site, not from a CDN
Rive.suppressDeprecationWarnings = ['state-machine-inputs']

/** The buttons of a standard gamepad, in the order browsers report them. */
const order = ['a', 'b', 'x', 'y', 'lb', 'rb', 'lt', 'rt', 'back', 'start', 'ls', 'rs', 'up', 'down', 'left', 'right']
const keys: Record<string, string> = { ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right', a: 'a', b: 'b', x: 'x', y: 'y', q: 'lb', e: 'rb', Enter: 'start' }
/** An old secret. */
const code = 'up up down down left right left right b a'
const [WIDE, TALL] = [800, 480]
const middle = [400, 232]

const firstSay = () => (matchMedia('(hover: hover)').matches ? 'Nothing plugged in. Your mouse and keyboard will do.' : 'Nothing plugged in. A thumb will do.')

/**
 * A controller drawn in Rive (scripts/controller.mjs). It copies a real one that is plugged in.
 * Without one the sticks follow the mouse, and a click, a tap or the keyboard presses its buttons.
 */
export default function Controller() {
  const canvas = useRef<HTMLCanvasElement>(null)
  const [ready, setReady] = useState(false)
  const [says, setSays] = useState(firstSay)
  const goal = useRef<Record<string, number>>({})
  const wake = useRef(() => {})
  const last = useRef<string[]>([])
  const spin = useRef(0)

  const press = (name: string, on: boolean) => {
    goal.current[name] = on ? 1 : 0
    wake.current()
    if (!on) return
    last.current = [...last.current, name].slice(-10)
    if (last.current.join(' ') !== code) return
    last.current = []
    spin.current++
    setSays('Thirty extra lives. None of my games accept them.')
  }

  useEffect(() => {
    const el = canvas.current!
    let inputs = new Map<string, StateMachineInput>()
    let frame = 0
    let before = 0
    let still = 0
    let seen = true
    let turned = 0
    let plugged = false
    const held = new Set<string>()

    const rive = new Rive({
      src: '/media/controller.riv', canvas: el, stateMachine: 'Play', autoplay: true,
      layout: new Layout({ fit: Fit.Contain, alignment: Alignment.Center }),
      onLoad: () => {
        rive.resizeDrawingSurfaceToCanvas()
        inputs = new Map(rive.stateMachineInputs('Play')?.map((i) => [i.name, i]))
        setReady(true)
        wake.current()
      },
    })

    const step = (now: number) => {
      const dt = Math.min(0.05, (now - before) / 1000)
      before = now
      const pad = plugged ? navigator.getGamepads().find((g) => g?.connected) : null
      if (pad) {
        ;['lx', 'ly', 'rx', 'ry'].forEach((axis, i) => (goal.current[axis] = Math.abs(pad.axes[i] ?? 0) < 0.08 ? 0 : pad.axes[i]))
        order.forEach((name, i) => {
          const value = pad.buttons[i]?.value ?? 0
          goal.current[name] = value
          if (value > 0.5 && !held.has(name)) {
            held.add(name)
            press(name, true)
          } else if (value < 0.3) held.delete(name)
        })
      }
      let moving = !!pad
      for (const [name, input] of inputs) {
        const to = name === 'turn' ? 0 : (goal.current[name] ?? 0)
        const value = input.value as number
        const next = value + (to - value) * (1 - Math.exp(-dt * (/^[lr][xy]$/.test(name) ? 16 : 26)))
        if (Math.abs(to - next) > 0.002) moving = true
        input.value = Math.abs(to - next) > 0.002 ? next : to
      }
      if (turned !== spin.current) {
        turned = spin.current
        inputs.get('turn')!.value = 1 // a full turn, which then unwinds
      }
      still = moving ? 0 : still + 1
      // Drawing stops when nothing has moved for a moment
      if (still < 6 && seen) frame = requestAnimationFrame(step)
      else {
        frame = 0
        rive.pause()
      }
    }
    wake.current = () => {
      still = 0
      if (frame || !seen || !inputs.size) return
      rive.play()
      before = performance.now()
      frame = requestAnimationFrame(step)
    }

    const plug = (e: GamepadEvent) => {
      plugged = e.type === 'gamepadconnected' || navigator.getGamepads().some((g) => g?.connected)
      setSays(plugged ? 'Controller found. Go on, press something.' : 'Unplugged. Back to the mouse.')
      if (!plugged) goal.current = {}
      wake.current()
    }
    const size = new ResizeObserver(() => {
      if (!inputs.size) return
      rive.resizeDrawingSurfaceToCanvas()
      wake.current()
    })
    const watch = new IntersectionObserver(([on]) => {
      seen = on.isIntersecting
      wake.current()
    })
    size.observe(el)
    watch.observe(el)
    addEventListener('gamepadconnected', plug)
    addEventListener('gamepaddisconnected', plug)
    return () => {
      cancelAnimationFrame(frame)
      size.disconnect()
      watch.disconnect()
      removeEventListener('gamepadconnected', plug)
      removeEventListener('gamepaddisconnected', plug)
      wake.current = () => {}
      rive.cleanup()
    }
  }, [])

  /** The pointer in the drawing's own measure, from the middle of the controller. */
  const at = (e: PointerEvent) => {
    const box = canvas.current!.getBoundingClientRect()
    const scale = Math.min(box.width / WIDE, box.height / TALL)
    return [(e.clientX - box.left - box.width / 2) / scale + WIDE / 2 - middle[0], (e.clientY - box.top - box.height / 2) / scale + TALL / 2 - middle[1]]
  }
  const lean = (e: PointerEvent) => {
    if (wantsLess()) return
    const [x, y] = at(e)
    for (const [stick, [sx, sy]] of [['l', spots.ls], ['r', spots.rs]] as const) {
      const far = Math.hypot(x - sx, y - sy)
      const reach = Math.min(1, far / 170) / (far || 1)
      goal.current[`${stick}x`] = (x - sx) * reach
      goal.current[`${stick}y`] = (y - sy) * reach
    }
    wake.current()
  }
  const down = (e: PointerEvent) => {
    const [x, y] = at(e)
    const [name, far] = Object.entries(spots).filter(([n]) => n !== 'cross').map(([n, [sx, sy]]) => [n, Math.hypot(x - sx, y - sy)] as const).sort((a, b) => a[1] - b[1])[0]
    if (far < 60) press(name, true)
    lean(e)
  }
  const rest = () => {
    goal.current = {}
    wake.current()
  }
  const key = (on: boolean) => (e: KeyboardEvent) => {
    const name = keys[e.key.length === 1 ? e.key.toLowerCase() : e.key]
    if (!name || e.ctrlKey || e.metaKey || e.altKey) return
    e.preventDefault()
    if (!e.repeat) press(name, on)
  }

  return (
    <>
      <canvas
        ref={canvas} className={ready ? 'is-ready' : undefined} tabIndex={0} role="application"
        aria-label="A game controller. Arrow keys, A, B, X and Y press its buttons."
        onPointerMove={lean} onPointerLeave={rest} onPointerCancel={rest}
        onPointerDown={down} onPointerUp={(e) => { for (const name of order) goal.current[name] = 0; if (e.pointerType !== 'mouse') rest(); wake.current() }}
        onKeyDown={key(true)} onKeyUp={key(false)} onBlur={rest}
      />
      <p className="pad-says" role="status">{says}</p>
    </>
  )
}
