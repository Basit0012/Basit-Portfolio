// The two flat demos, drawn on a pretend canvas: the Observer that hides, and the car on its springs.
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { load } from './load.mjs'

const { sight } = await load('/src/sections/demos/sight.ts')
const { route } = await load('/src/sections/demos/route.ts')

// Node has no drawing tools of its own
globalThis.Path2D ??= class {
  constructor() {
    return new Proxy(this, { get: () => () => {} })
  }
}

/** A canvas pen that writes down the numbers it is given. */
function paper() {
  const numbers = []
  const pen = new Proxy({}, {
    get: (own, name) => own[name] ?? ((...args) => {
      numbers.push(...args.filter((a) => typeof a === 'number'))
      return name === 'measureText' ? { width: 40 } : { addColorStop() {} }
    }),
    set: (own, name, value) => ((own[name] = value), true),
  })
  return { pen, numbers }
}
function run(make, seconds, before = () => {}) {
  const { pen, numbers } = paper()
  const said = []
  const sketch = make(pen, (words) => said.push(words))
  for (let i = 0; i < seconds * 60; i++) {
    before(sketch, i / 60)
    sketch.frame(1 / 60, 640, 420)
  }
  return { sketch, said, numbers }
}

test('the Observer starts out moving, unseen', () => {
  assert.equal(run(sight, 0).said[0], 'It is moving')
})

test('looking around long enough makes the Observer vanish and come back elsewhere', () => {
  const { said } = run(sight, 60)
  for (const words of ['It vanishes', 'It is choosing a new spot']) assert.ok(said.includes(words), words)
  assert.equal(said[said.indexOf('It is choosing a new spot') + 1], 'It is moving')
})

test('the Observer never says the same thing twice in a row', () => {
  const { said } = run(sight, 40)
  said.forEach((words, i) => i && assert.notEqual(words, said[i - 1]))
})

test('the arrow keys turn your view, and other keys are left alone', () => {
  const { sketch } = run(sight, 1)
  assert.equal(sketch.key('ArrowLeft'), true)
  assert.equal(sketch.key('ArrowRight'), true)
  assert.equal(sketch.key('Tab'), false)
})
