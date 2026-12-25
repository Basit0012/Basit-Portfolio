// Sliding Number from Motion Primitives (MIT): https://motion-primitives.com/docs/sliding-number
// Changed for this site: each place moves as one strip instead of ten numbers, the digits start one after another, and commas stay.
import { useEffect } from 'react'
import { motion, useSpring, useTransform } from 'motion/react'

const spring = { stiffness: 90, damping: 17, mass: 0.7 }
const digits = Array.from({ length: 10 }, (_, i) => i)

function Digit({ value, late }: { value: number; late: number }) {
  const at = useSpring(0, spring)
  // Above nine and below zero the strip shows its last or first digit, so a springy stop never shows an empty place
  const y = useTransform(at, (n) => `${-10 * Math.max(-0.12, Math.min(9.12, n))}%`)
  useEffect(() => {
    const timer = setTimeout(() => at.set(value), late)
    return () => clearTimeout(timer)
  }, [at, value, late])
  return (
    <span className="digit">
      <span>{value}</span>
      <motion.span style={{ y }}>{digits.map((n) => <i key={n}>{n}</i>)}</motion.span>
    </span>
  )
}

export default function SlidingNumber({ value }: { value: string }) {
  return <span aria-hidden="true" className="digits">{[...value].map((c, i) => (/\d/.test(c) ? <Digit key={value.length - i} value={Number(c)} late={i * 90} /> : c))}</span>
}
