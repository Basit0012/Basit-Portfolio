import { useEffect, useLayoutEffect } from 'react'

/** useLayoutEffect, except while the page is being written at build time, where there is no layout. */
export const useBrowserLayout = typeof window === 'undefined' ? useEffect : useLayoutEffect

export const wantsLess = () => matchMedia('(prefers-reduced-motion: reduce)').matches

/** True on slow or metered connections, where big files should wait for a click. */
export const savesData = () => {
  const net = (navigator as { connection?: { saveData?: boolean; effectiveType?: string } }).connection
  return !!net?.saveData || /2g|3g/.test(net?.effectiveType ?? '')
}
