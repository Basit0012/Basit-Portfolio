import { useEffect, useRef, useState, type FocusEvent, type PointerEvent as Point } from 'react'

/** A small card that opens from a button: point at it, tap it or press Enter. Escape, or a press anywhere else, closes it. */
export function usePopup() {
  const [open, setOpen] = useState(false)
  const box = useRef<HTMLDivElement>(null)
  const pointed = useRef(false)
}
