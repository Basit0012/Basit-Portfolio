import { useEffect, useRef, type PointerEvent } from 'react'
import { canBook } from './calls'
import { links } from './data'
import { Accounts, Clock, Fact, Facts } from './Facts'
import { useCall } from './parts'
import { wantsLess } from './screen'
import { shown } from './Tile'

const letters = [['B', 'orange'], ['A', 'yellow'], ['S', 'red'], ['I', 'green'], ['T', 'blue']] as const

/** My name, at the end of every page. Push a letter: it lights up, leans, bumps the ones beside it, and stands up again. */
function Pushable() {
  const name = useRef<HTMLParagraphElement>(null)
  const push = useRef((_letter: number, _lean: number, _hop: number) => {})

}

