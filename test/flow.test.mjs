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
