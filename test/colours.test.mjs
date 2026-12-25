// The site's colours are easy to read, by the web's own rule (WCAG 2, level AA).
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'

const css = readFileSync(new URL('../src/styles/base.css', import.meta.url), 'utf8')
const [light, dark] = [/:root \{([\s\S]*?)\n\}/, /:root\[data-theme='dark'\] \{([\s\S]*?)\n\}/].map((part) => Object.fromEntries([...part.exec(css)[1].matchAll(/--([\w-]+):\s*(#[0-9a-f]{3,6})/gi)].map(([, name, hex]) => [name, hex])))
const lightness = (hex) => {
  const full = hex.length === 4 ? hex.replace(/[0-9a-f]/gi, '$&$&') : hex
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(full.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4))
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}
const contrast = (a, b) => {
  const [high, low] = [lightness(a), lightness(b)].toSorted((x, y) => y - x)
  return (high + 0.05) / (low + 0.05)
}
const readable = (ink, paper, least = 4.5) => assert.ok(contrast(ink, paper) >= least, `${ink} on ${paper} is ${contrast(ink, paper).toFixed(2)}`)

test('text is easy to read in the light theme', () => {
  for (const paper of [light.bg, light.shade]) for (const ink of [light.ink, light.soft]) readable(ink, paper)
})

test('text is easy to read in the dark theme', () => {
  for (const paper of [dark.bg, dark.card, dark.shade]) for (const ink of [dark.ink, dark.soft]) readable(ink, paper)
})

test('black words are easy to read on orange, yellow and green', () => {
  for (const name of ['orange', 'yellow', 'green']) readable(light.black, light[name])
})

test('white words are easy to read on red and blue', () => {
  for (const name of ['red', 'blue']) readable('#ffffff', light[name])
})

test('the outline that shows where the keyboard is stands out in both themes', () => {
  readable(light.focus, light.bg, 3)
  readable(dark.focus, dark.bg, 3)
})
