import { useEffect, useLayoutEffect } from 'react'

/** useLayoutEffect, except while the page is being written at build time, where there is no layout. */
export const useBrowserLayout = typeof window === 'undefined' ? useEffect : useLayoutEffect

export const wantsLess = () => matchMedia('(prefers-reduced-motion: reduce)').matches
