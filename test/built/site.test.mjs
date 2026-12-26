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
  assert.equal(known.length, 15)
  for (const { text, path } of pages) assert.match(text, /<h1\b/, path)
})

test('every page tells the browser which scripts it may run', () => {
  for (const p of pages) assert.ok(rules(p)['script-src'].includes("'self'"), p.path)
})

test('no page lets a planted script run', () => {
  for (const p of pages) for (const way of ["'unsafe-inline'", "'unsafe-eval'", '*', 'https:', 'data:']) assert.ok(!rules(p)['script-src'].includes(way), `${p.path}: ${way}`)
})

test('the script written into each page is the one the rules know', () => {
  for (const p of pages) for (const [, own] of p.text.matchAll(/<script>([\s\S]*?)<\/script>/g)) {
    assert.ok(rules(p)['script-src'].includes(`'sha256-${createHash('sha256').update(own).digest('base64')}'`), p.path)
  }
})

test('the rules come before any script', () => {
  for (const { text, path } of pages) assert.ok(text.indexOf('Content-Security-Policy') < text.indexOf('<script'), path)
})

test('the page may only talk to this site and cal.com', () => {
  for (const p of pages) assert.deepEqual(rules(p)['connect-src'].filter((s) => s.startsWith('http')), ['https://api.cal.com'], p.path)
})

test('only YouTube’s player without cookies may be shown inside the page', () => {
  for (const p of pages) assert.deepEqual(rules(p)['frame-src'], ['https://www.youtube-nocookie.com'], p.path)
})

test('no page has a handler written into its HTML, which the rules would block', () => {
  for (const { text, path } of pages) assert.doesNotMatch(text, /<[^>]+\son(click|load|error|submit)=/i, path)
})

test('every script, style and font a page asks for is there', () => {
  for (const { text, path } of pages) for (const [, src] of text.matchAll(/(?:src|href)="(\/assets\/[^"]+)"/g)) assert.ok(existsSync(new URL(`.${src}`, dist)), `${path}: ${src}`)
})

test('what search engines read is whole on every page', () => {
  for (const { text, path } of known) assert.equal(JSON.parse(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/.exec(text)[1])['@context'], 'https://schema.org', path)
})

test('the page for a wrong address stays out of search results', () => {
  assert.match(read('404.html'), /<meta name="robots" content="noindex"/)
  for (const { text, path } of known) assert.doesNotMatch(text, /noindex/, path)
})

test('the picture for shared links is there', () => {
  assert.ok(statSync(new URL('share.jpg', dist)).size > 10_000)
})

test('the site’s own code isn’t published a second time as source maps', () => {
  assert.deepEqual(files.filter((f) => f.endsWith('.map')), [])
})

test('no page is heavier than 150 KB before it is packed', () => {
  for (const { path } of pages) assert.ok(statSync(new URL(path, dist)).size < 150 * 1024, path)
})

test('the first script leaves the 3D for later', () => {
  const [, first] = /<script type="module"[^>]*src="\/([^"]+)"/.exec(read('index.html'))
  assert.ok(statSync(new URL(first, dist)).size < 500 * 1024, `${Math.round(statSync(new URL(first, dist)).size / 1024)} KB`)
  assert.doesNotMatch(read(first), /WebGLRenderer: /)
})

test('no phone number, key or private folder is in what visitors get', () => {
  for (const f of [...code, ...pages.map((p) => p.path), 'robots.txt']) {
    assert.doesNotMatch(read(f), /\+91[\s-]?[6-9]\d{4}|gh[pousr]_[A-Za-z0-9]{30}|AKIA[0-9A-Z]{16}|sk-[A-Za-z0-9]{32}|C:\\\\?Users/, f)
  }
})
