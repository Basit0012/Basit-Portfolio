import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react'
import { useOnScreen, wantsLess } from '../lib/screen'
import { openController, type Controller3D } from './controller3d'

/** The buttons of a standard gamepad, in the order browsers report them. */
const order = ['a', 'b', 'x', 'y', 'lb', 'rb', 'lt', 'rt', 'back', 'start', 'ls', 'rs', 'up', 'down', 'left', 'right', 'home', 'touch']
const keys: Record<string, string> = { ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right', a: 'a', b: 'b', x: 'x', y: 'y', q: 'lb', e: 'rb', Enter: 'start' }
/** An old secret. */
const code = 'up up down down left right left right b a'

const firstSay = () => (matchMedia('(hover: hover)').matches ? 'Nothing plugged in. Your mouse and keyboard will do.' : 'Nothing plugged in. A thumb will do.')

/**
 * Plays the 3D controller. It copies a real one that is plugged in.
 * Without one it leans towards the mouse, a click or the keyboard presses its buttons, and dragging turns it round.
 */
export default function Controller() {
  const pad = useRef<Controller3D | null>(null)
  const [ready, setReady] = useState(false)
  const [says, setSays] = useState(firstSay)
  const last = useRef<string[]>([])
  const drag = useRef<[x: number, y: number] | null>(null)
  const onScreen = useRef(false)
  const canvas = useOnScreen<HTMLCanvasElement>((on) => {
    onScreen.current = on
    pad.current?.visible(on)
  })

  const press = (name: string, on: boolean, how = 1) => {
    if (!pad.current) return
    pad.current.goal[name] = on ? how : 0
    pad.current.wake()
    if (!on) return
    last.current = [...last.current, name].slice(-10)
    if (last.current.join(' ') !== code) return
    last.current = []
    pad.current.cheer()
    setSays('Thirty extra lives. None of my games accept them.')
  }

  useEffect(() => {
    let gone = false
    let frame = 0
    const held = new Set<string>()
    openController(canvas.current!, wantsLess()).then((made) => {
      if (gone) return made.close()
      pad.current = made
      made.visible(onScreen.current)
      setReady(true)
    }, () => {}) // no 3D on this device: the picture stays

    /** Copies the real controller, for as long as one is plugged in. */
    const read = () => {
      const real = navigator.getGamepads().find((g) => g?.connected)
      frame = real ? requestAnimationFrame(read) : 0
      const made = pad.current
      if (!real || !made || !onScreen.current) return
      ;['lx', 'ly', 'rx', 'ry'].forEach((axis, i) => (made.goal[axis] = Math.abs(real.axes[i] ?? 0) < 0.08 ? 0 : real.axes[i]))
      order.forEach((name, i) => {
        const value = real.buttons[i]?.value ?? 0
        if (value > 0.5 && !held.has(name)) {
          held.add(name)
          press(name, true, value)
        } else if (value < 0.3) held.delete(name)
        made.goal[name] = value
      })
      made.lean(((made.goal.lx ?? 0) + (made.goal.rx ?? 0)) * 0.4, ((made.goal.ly ?? 0) + (made.goal.ry ?? 0)) * 0.4)
    }
    const plug = (e: GamepadEvent) => {
      const plugged = e.type === 'gamepadconnected' || navigator.getGamepads().some((g) => g?.connected)
      setSays(plugged ? 'Controller found. Go on, press something.' : 'Unplugged. Back to the mouse.')
      if (!plugged) rest()
      else if (!frame) read()
    }
    addEventListener('gamepadconnected', plug)
    addEventListener('gamepaddisconnected', plug)
    return () => {
      gone = true
      cancelAnimationFrame(frame)
      removeEventListener('gamepadconnected', plug)
      removeEventListener('gamepaddisconnected', plug)
      pad.current?.close()
      pad.current = null
    }
    // It is opened once
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const rest = () => {
    if (!pad.current) return
    for (const name in pad.current.goal) pad.current.goal[name] = 0
    pad.current.lean(0, 0)
  }
  const letGo = () => {
    if (drag.current) pad.current?.hold(false)
    drag.current = null
    if (pad.current) for (const name of order) pad.current.goal[name] = 0
    pad.current?.wake()
  }
  const move = (e: PointerEvent) => {
    const made = pad.current
    if (!made) return
    if (drag.current) {
      made.drag((e.clientX - drag.current[0]) * 0.009, (e.clientY - drag.current[1]) * 0.006)
      drag.current = [e.clientX, e.clientY]
      return
    }
    const box = canvas.current!.getBoundingClientRect()
    const [x, y] = [((e.clientX - box.left) / box.width) * 2 - 1, ((e.clientY - box.top) / box.height) * 2 - 1]
    if (!wantsLess()) for (const [stick, sx] of [['l', -0.24], ['r', 0.24]] as const) {
      const far = Math.hypot(x - sx, y - 0.1)
      const push = Math.min(1, far * 2.4) / (far || 1)
      made.goal[`${stick}x`] = (x - sx) * push
      made.goal[`${stick}y`] = (y - 0.1) * push
    }
    made.lean(x, y)
  }
  const down = (e: PointerEvent) => {
    if (e.button || !pad.current) return
    const name = pad.current.at(e.clientX, e.clientY)
    if (name) press(name, true)
    else if (e.pointerType === 'mouse') {
      drag.current = [e.clientX, e.clientY]
      pad.current.hold(true)
      canvas.current!.setPointerCapture(e.pointerId)
      return
    }
    move(e)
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
        aria-label="A game controller in 3D. Arrow keys, A, B, X and Y press its buttons."
        onPointerMove={move} onPointerLeave={() => !drag.current && rest()} onPointerCancel={() => { letGo(); rest() }}
        onPointerDown={down} onPointerUp={(e) => { letGo(); if (e.pointerType !== 'mouse') rest() }}
        onKeyDown={key(true)} onKeyUp={key(false)} onBlur={rest}
      />
      <p className="pad-says" role="status">{says}</p>
    </>
  )
}
