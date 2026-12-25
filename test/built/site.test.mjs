// The finished site in dist/, just as a visitor gets it. Run `npm run build` first, then `npm run test:build`.
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
import { test } from 'node:test'

const dist = new URL('../../dist/', import.meta.url)
const read = (path) => readFileSync(new URL(path, dist), 'utf8')
const files = readdirSync(dist, { recursive: true }).map((f) => f.replaceAll('\\', '/'))
const pages = files.filter((f) => f.endsWith('.html')).map((path) => ({ path, text: read(path) }))
const code = files.filter((f) => /^assets\/.*\.(js|css)$/.test(f))
const rules = ({ text }) => Object.fromEntries(/http-equiv="Content-Security-Policy" content="([^"]+)"/.exec(text)[1].split('; ').map((r) => [r.split(' ')[0], r.split(' ').slice(1)]))
const known = pages.filter((p) => p.path !== '404.html')

test('every page is a file of its own', () => {
  assert.equal(known.length, 14)
  for (const { text, path } of pages) assert.match(text, /<h1\b/, path)
})

test('every page tells the browser which scripts it may run', () => {
  for (const p of pages) assert.ok(rules(p)['script-src'].includes("'self'"), p.path)
})

test('no page lets a planted script run', () => {
  for (const p of pages) for (const way of ["'unsafe-inline'", "'unsafe-eval'", '*', 'https:', 'data:']) assert.ok(!rules(p)['script-src'].includes(way), `${p.path}: ${way}`)
})
