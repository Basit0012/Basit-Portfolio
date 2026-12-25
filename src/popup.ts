import { useEffect, useRef, useState, type FocusEvent, type PointerEvent as Point } from 'react'

/** A small card that opens from a button: point at it, tap it or press Enter. Escape, or a press anywhere else, closes it. */
export function usePopup() {
  const [open, setOpen] = useState(false)
  const box = useRef<HTMLDivElement>(null)
  const pointed = useRef(false)
  const timer = useRef(0)

  const point = (inside: boolean) => (e: Point) => {
    if (e.pointerType !== 'mouse') return
    pointed.current = inside
    clearTimeout(timer.current)
    // The short wait lets the pointer cross to the card, or only pass by
    timer.current = window.setTimeout(() => setOpen(inside), inside ? 60 : 220)
  }

  useEffect(() => () => clearTimeout(timer.current), [])
  useEffect(() => {
    if (!open) return
    const press = (e: PointerEvent) => {
      if (!box.current!.contains(e.target as Node)) setOpen(false)
    }
    const key = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return
      if (box.current!.contains(document.activeElement)) box.current!.querySelector('button')!.focus()
      setOpen(false)
    }
    addEventListener('pointerdown', press)
    addEventListener('keydown', key)
    return () => {
      removeEventListener('pointerdown', press)
      removeEventListener('keydown', key)
    }
  }, [open])

  return {
    open,
    close: () => setOpen(false),
    /** For the element around both the button and the card. */
    around: {
      ref: box,
      onPointerEnter: point(true),
      onPointerLeave: point(false),
      onBlur: (e: FocusEvent) => void (e.relatedTarget && !e.currentTarget.contains(e.relatedTarget as Node) && !pointed.current && setOpen(false)),
    },
    /** For the button. */
    button: { type: 'button' as const, 'aria-expanded': open, onClick: () => setOpen(pointed.current || !open) },
  }
}
