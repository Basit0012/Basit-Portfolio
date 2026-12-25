import { useEffect, useRef, type PointerEvent } from 'react'
import { canBook } from './calls'
import { links } from './data'
import { Accounts, Clock, Fact, Facts } from './Facts'
import { useCall } from './parts'
import { wantsLess } from './screen'
import { shown } from './Tile'

