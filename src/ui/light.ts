import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { SplitText } from 'gsap/SplitText'
import { onScroll } from '../lib/hooks'

gsap.registerPlugin(ScrollTrigger, SplitText)
ScrollTrigger.config({ ignoreMobileResize: true })

/** Lights a text up word by word as it is scrolled through. GSAP does the words, Lenis tells it where the page is. */
export function light(el: HTMLElement) {
  const split = SplitText.create(el, { type: 'words' })
  const words = gsap.fromTo(split.words, { opacity: 0.22 }, { opacity: 1, ease: 'none', stagger: 0.12, duration: 0.3, paused: true })
  const trigger = ScrollTrigger.create({ trigger: el, start: 'top 88%', end: 'bottom 55%', animation: words, scrub: true })
  const off = onScroll(ScrollTrigger.update)
  return () => {
    off()
    trigger.kill()
    words.kill()
    split.revert()
  }
}
