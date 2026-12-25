// Every page as it is written into HTML: what search engines and screen readers get before any script runs.
import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { test } from 'node:test'
import { load } from './load.mjs'

const { facts, html, missing, pages } = await load('/src/prerender.tsx')
const { pageAt } = await load('/src/pages/index.tsx')
const { hasCurtain } = await load('/src/lib/curtain.ts')
const { links } = await load('/src/content/data.ts')
const site = 'https://site.test'
const all = [...pages, missing].map((page) => ({ page, path: page.path, text: html(page) }))
const each = (check) => all.forEach((one) => check(one.text, one.path, one.page))
const tags = (text, name) => [...text.matchAll(new RegExp(`<${name}\\b[^>]*>`, 'g'))].map(([tag]) => tag)
const of = (tag, name) => new RegExp(`\\s${name}="([^"]*)"`).exec(tag)?.[1]
const plain = (text) => text.replace(/<[^>]*>/g, '').trim()

test('no two pages share an address', () => {
  assert.equal(new Set(pages.map((p) => p.path)).size, pages.length)
})

test('no two pages share a title', () => {
  assert.equal(new Set(pages.map((p) => p.title)).size, pages.length)
})

test('every title fits in a search result', () => {
  for (const p of pages) assert.ok(p.title.length >= 10 && p.title.length <= 65, `${p.path}: ${p.title.length}`)
})

test('every page has its own description, long enough to say something', () => {
  assert.equal(new Set(pages.map((p) => p.description)).size, pages.length)
  for (const p of pages) assert.ok(p.description.length >= 50, `${p.path}: ${p.description.length}`)
})

test('an unknown address gets the page that says so', () => {
  assert.equal(pageAt('/nothing-here'), missing)
  assert.equal(pageAt('/about').path, '/about')
})

test('every page has exactly one main title', () => {
  each((text, path) => assert.equal(tags(text, 'h1').length, 1, path))
})

test('headings go down one step at a time', () => {
  each((text, path) => {
    let last = 0
    for (const [, level] of text.matchAll(/<h([1-6])\b/g)) {
      assert.ok(level - last <= 1, `${path}: h${level} after h${last}`)
      last = Number(level)
    }
  })
})

test('no id is used twice on a page', () => {
  each((text, path) => {
    const ids = [...text.matchAll(/\sid="([^"]+)"/g)].map(([, id]) => id)
    assert.deepEqual(ids.filter((id, i) => ids.indexOf(id) !== i), [], path)
  })
})

test('every picture says what it shows, or that it is only for looks', () => {
  each((text, path) => {
    for (const img of tags(text, 'img')) assert.ok(of(img, 'alt') !== undefined, `${path}: ${img}`)
  })
})

test('every picture on a page is a file that exists', () => {
  each((text, path) => {
    for (const img of tags(text, 'img')) {
      const src = of(img, 'src')
      if (src?.startsWith('/media/')) assert.ok(existsSync(new URL(`../public${src}`, import.meta.url)), `${path}: ${src}`)
    }
  })
})

test('every link inside the site leads to a page or a file', () => {
  const known = new Set(pages.map((p) => p.path))
  each((text, path) => {
    for (const a of tags(text, 'a')) {
      const to = of(a, 'href')
      if (!to?.startsWith('/')) continue
      const place = to.split('#')[0]
      assert.ok(known.has(place) || existsSync(new URL(`../public${place}`, import.meta.url)), `${path}: ${to}`)
    }
  })
})

test('every link that opens a new tab keeps this page to itself', () => {
  each((text, path) => {
    for (const a of tags(text, 'a')) if (of(a, 'target') === '_blank') assert.match(of(a, 'rel') ?? '', /noreferrer|noopener/, `${path}: ${a}`)
  })
})

test('every link out of the site is secure', () => {
  each((text, path) => assert.doesNotMatch(text, /href="http:\/\//, path))
})

test('every button has a name', () => {
  each((text, path) => {
    for (const [whole, inside] of text.matchAll(/<button\b[^>]*>([\s\S]*?)<\/button>/g)) assert.ok(plain(inside) || of(whole, 'aria-label'), `${path}: ${whole.slice(0, 160)}`)
  })
})

test('every link has a name', () => {
  each((text, path) => {
    for (const [whole, inside] of text.matchAll(/<a\b[^>]*>([\s\S]*?)<\/a>/g)) assert.ok(plain(inside) || of(whole, 'aria-label') || /alt="[^"]+"/.test(inside), `${path}: ${whole.slice(0, 160)}`)
  })
})

test('every page can be skipped into from the keyboard', () => {
  each((text, path) => assert.ok(text.includes('href="#main"') && text.includes('id="main"'), path))
})

test('every main page of the menu has its coloured sheet', () => {
  for (const path of ['/', '/projects', '/games', '/blender', '/about']) assert.ok(hasCurtain(path), path)
  assert.equal(hasCurtain('/projects/delvo'), false)
})

test('the home page tells search engines who I am, with my real accounts', () => {
  const said = facts(pages[0], site)
  assert.equal(said['@type'], 'ProfilePage')
  assert.deepEqual(said.mainEntity.sameAs, [links.github, links.linkedin, links.x, links.youtube])
})

test('a case study tells search engines which page it belongs under', () => {
  const said = facts(pageAt('/projects/delvo'), site)
  assert.deepEqual(said.itemListElement.map((i) => i.item), [`${site}/projects`, `${site}/projects/delvo`])
  assert.deepEqual(said.itemListElement.map((i) => i.position), [1, 2])
})

test('without the site’s address, no half-made links are written for search engines', () => {
  for (const p of pages) assert.doesNotMatch(JSON.stringify(facts(p, '')), /"(item|url)":"(\/|undefined)/, p.path)
})

test('every page says I am open to internships and freelance work', () => {
  each((text, path) => assert.match(text, /Open to internships and freelance work/, path))
})
