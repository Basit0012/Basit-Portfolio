// The project diagrams: every arrow joins two boxes, and the dot can walk through all of them.
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { load } from './load.mjs'

const { turns } = await load('/src/sections/Flow.tsx')
const { cases, more } = await load('/src/content/data.ts')
const charts = [...cases, ...more].map((p) => [p.name, p.chart])
const each = (check) => charts.forEach(([name, chart]) => check(chart, name))

test('no two boxes in a diagram share an id', () => {
  each(({ steps }, name) => assert.equal(new Set(steps.map((s) => s.id)).size, steps.length, name))
})

test('every arrow starts and ends at a box', () => {
  each(({ steps, links }, name) => {
    const ids = steps.map((s) => s.id)
    for (const [from, to] of links) assert.ok(ids.includes(from) && ids.includes(to), `${name}: ${from} to ${to}`)
  })
})

test('no arrow is drawn twice', () => {
  each(({ links }, name) => assert.equal(new Set(links.map(([from, to]) => `${from} ${to}`)).size, links.length, name))
})

test('no box stands alone', () => {
  each(({ steps, links }, name) => {
    const joined = new Set(links.flatMap(([from, to]) => [from, to]))
    for (const s of steps) assert.ok(joined.has(s.id), `${name}: ${s.name}`)
  })
})

test('every diagram has one place to start', () => {
  each(({ steps, links }, name) => assert.equal(steps.filter((s) => !links.some(([, to]) => to === s.id)).length, 1, name))
})

test('no two boxes overlap', () => {
  each(({ steps }, name) => steps.forEach((a, i) => steps.slice(i + 1).forEach((b) => assert.ok(Math.abs(a.x - b.x) >= 100 || Math.abs(a.y - b.y) >= 44, `${name}: ${a.name} and ${b.name}`))))
})

test('every box fits inside its diagram', () => {
  each(({ steps, height }, name) => {
    for (const s of steps) assert.ok(s.x >= 0 && s.x + 100 <= 340 && s.y >= 0 && s.y + 44 <= height, `${name}: ${s.name}`)
  })
})

test('no diagram is taller than its boxes need', () => {
  each(({ steps, height }, name) => assert.equal(height, Math.max(...steps.map((s) => s.y)) + 44, name))
})

test('every diagram ends in a box that looks like an end', () => {
  each(({ steps }, name) => assert.ok(steps.some((s) => s.look === 'end'), name))
})

test('nothing leads away from an end', () => {
  each(({ steps, links }, name) => {
    for (const s of steps) if (s.look === 'end') assert.ok(!links.some(([from]) => from === s.id), `${name}: ${s.name}`)
  })
})

test('every diagram is told in words for screen readers', () => {
  each(({ says }, name) => assert.ok(says.length > 40, name))
})

test('the dot reaches a box only after the ones before it', () => {
  each((chart, name) => {
    const turn = turns(chart)
    for (const [from, to] of chart.links) assert.ok(turn.get(to) > turn.get(from), `${name}: ${from} to ${to}`)
  })
})

test('the walk starts at the first box', () => {
  each((chart, name) => assert.equal(Math.min(...turns(chart).values()), 0, name))
})

test('two boxes that happen together light up together', () => {
  const chart = { steps: [{ id: 'a' }, { id: 'b' }, { id: 'c' }, { id: 'd' }], links: [['a', 'b'], ['a', 'c'], ['b', 'd'], ['c', 'd']] }
  assert.deepEqual([...turns(chart).values()], [0, 1, 1, 2])
})

test('a box with a long and a short way in waits for the long one', () => {
  const chart = { steps: [{ id: 'a' }, { id: 'b' }, { id: 'c' }], links: [['a', 'c'], ['a', 'b'], ['b', 'c']] }
  assert.equal(turns(chart).get('c'), 2)
})
