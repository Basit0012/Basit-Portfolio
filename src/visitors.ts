import { useSyncExternalStore } from 'react'

export type Traffic = { you: number; here: number; people: number; views: number }

const EVERY = 30_000
