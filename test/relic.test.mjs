// Relic Dash's rules, moved from C#: the ground, the guardian, and getting around things.
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { load } from './load.mjs'

const { GRID, Guardian, SPAN, perlin, pond, relics, rules, step, terrain, toWorld, trees } = await load('/src/sections/demos/relic.ts')
const apart = (a, b) => Math.hypot(a.x - b.x, a.z - b.z)
const far = { x: 500, z: 500 }
const all = [true, true, true]
const middle = GRID * ((GRID - 1) / 2) + (GRID - 1) / 2
/** Lets the guardian live for some seconds, sixty steps in each. */
const live = (g, you, seconds, each = () => {}) => {
  for (let i = 0; i < seconds * 60; i++) each(g.tick(you, 1 / 60), i / 60)
}

test('the noise stays between 0 and 1', () => {
  for (let i = 0; i < 4000; i++) {
    const n = perlin(i * 0.173, i * 0.091)
    assert.ok(n >= 0 && n <= 1, String(n))
  }
})

test('the noise gives the same answer for the same place', () => {
  assert.equal(perlin(3.7, 9.2), perlin(3.7, 9.2))
})

test('the noise repeats every 256 steps, as Unity’s does', () => {
  assert.ok(Math.abs(perlin(3.25, 9.5) - perlin(259.25, 265.5)) < 1e-9)
})

test('the noise is flat on whole numbers, so grid lines never show', () => {
  for (const [x, y] of [[0, 0], [5, 9], [120, 44]]) assert.equal(perlin(x, y), 0.69 / 1.483)
})

test('the noise has no sudden steps', () => {
  for (let x = 0; x < 12; x += 0.01) assert.ok(Math.abs(perlin(x, 4.3) - perlin(x + 0.01, 4.3)) < 0.03)
})

test('the grid runs from one shore to the other', () => {
  assert.equal(toWorld(0), -SPAN / 2)
  assert.equal(toWorld(GRID - 1), SPAN / 2)
  assert.equal(toWorld((GRID - 1) / 2), 0)
})

test('one seed always makes the same island', () => {
  assert.deepEqual(terrain(7, all), terrain(7, all))
})

test('another seed makes another island', () => {
  assert.notDeepEqual(terrain(7, all), terrain(8, all))
})

test('the island has a height for every point of the grid', () => {
  assert.equal(terrain(1, all).length, GRID * GRID)
})

test('the island sinks to sea level at its corners', () => {
  const ground = terrain(3, all)
  for (const i of [0, GRID - 1, GRID * (GRID - 1), GRID * GRID - 1]) assert.equal(ground[i], 0)
})

test('no part of the island goes below the sea', () => {
  assert.ok(Math.min(...terrain(5, all)) >= 0)
})

test('without noise the middle of the island is a plain two metres high', () => {
  assert.equal(terrain(5, [false, false, false])[middle], 2)
})

test('every layer of noise adds height', () => {
  const sum = (layers) => terrain(4, layers).reduce((a, b) => a + b, 0)
  assert.ok(sum([false, false, false]) < sum([true, false, false]))
  assert.ok(sum([true, false, false]) < sum([true, true, false]))
  assert.ok(sum([true, true, false]) < sum(all))
})

test('the ground dips where the pond is', () => {
  const ground = terrain(2, [false, false, false])
  const line = (metres) => Math.round((metres / SPAN + 0.5) * (GRID - 1))
  const inside = ground[line(pond.z) * GRID + line(pond.x)]
  const mirrored = ground[line(-pond.z) * GRID + line(-pond.x)] // as far from the middle, on dry land
  assert.ok(inside < mirrored - 0.5)
})

test('there are three relics to find', () => {
  assert.equal(relics.length, 3)
})

test('no relic lies in the pond', () => {
  for (const r of relics) assert.ok(apart(r, pond) > pond.radius)
})

test('no relic is stuck inside a tree', () => {
  for (const r of relics) for (const t of trees) assert.ok(apart(r, t) > 1, JSON.stringify([r, t]))
})

test('no tree grows in the pond', () => {
  for (const t of trees) assert.ok(apart(t, pond) > pond.radius)
})

test('the player can outrun the guardian, but not by much', () => {
  assert.ok(rules.move > rules.chase && rules.chase > rules.patrol)
})

test('with nobody near, the guardian walks its patrol', () => {
  const g = new Guardian()
  assert.equal(g.tick(far, 1 / 60), 'patrol')
  assert.equal(g.moving, true)
})

test('the guardian notices you within eight metres', () => {
  const g = new Guardian()
  assert.equal(g.tick({ x: g.x + rules.detect - 0.1, z: g.z }, 1 / 60), 'chase')
})

test('the guardian misses you just outside its range', () => {
  const g = new Guardian()
  assert.equal(g.tick({ x: g.x + rules.detect + 0.1, z: g.z }, 1 / 60), 'patrol')
})

test('the guardian catches you at arm’s length, and stops running', () => {
  const g = new Guardian()
  assert.equal(g.tick({ x: g.x + 1, z: g.z }, 1 / 60), 'catch')
  assert.equal(g.moving, false)
})

test('a chase brings the guardian closer to someone who stands still', () => {
  const g = new Guardian()
  const you = { x: g.x + 6, z: g.z }
  live(g, you, 2)
  assert.equal(g.branch, 'catch')
})

test('the guardian chases faster than it patrols', () => {
  const gone = (you) => {
    const g = new Guardian()
    const from = { x: g.x, z: g.z }
    g.tick(you(g), 0.1)
    return apart(from, g)
  }
  assert.ok(gone((g) => ({ x: g.x + 6, z: g.z })) > gone(() => far))
})

test('the guardian goes back to its patrol when it loses you', () => {
  const g = new Guardian()
  g.tick({ x: g.x + 5, z: g.z }, 1 / 60)
  assert.equal(g.tick(far, 1 / 60), 'patrol')
})

test('the guardian rests a second and a half at each stop', () => {
  const g = new Guardian()
  let rest = 0
  live(g, far, 14, () => void (g.moving || (rest += 1 / 60)))
  assert.ok(Math.abs(rest - rules.wait) < 0.1, `rested ${rest} s`)
})

test('the patrol goes all the way round the island', () => {
  const g = new Guardian()
  const sides = new Set()
  live(g, far, 70, () => void sides.add(`${g.x > 10 ? 'east' : g.x < -10 ? 'west' : ''} ${g.z > 10 ? 'north' : g.z < -8 ? 'south' : ''}`))
  for (const corner of ['east north', 'east south', 'west south', 'west north']) assert.ok(sides.has(corner), corner)
})

test('a new round starts the guardian far from its last place, on patrol', () => {
  const g = new Guardian()
  g.tick({ x: g.x + 1, z: g.z }, 1 / 60)
  g.reset()
  assert.equal(g.branch, 'patrol')
  assert.deepEqual({ x: g.x, z: g.z }, { x: 20, z: -12 })
})

test('a step never goes past the place it is going to', () => {
  const who = { x: 0, z: 0, facing: 0 }
  step(who, { x: 1, z: 0 }, 50)
  assert.ok(Math.abs(who.x - 1) < 1e-9 && Math.abs(who.z) < 1e-9)
})

test('someone who has arrived stays put', () => {
  const who = { x: 2, z: 2, facing: 1 }
  step(who, { x: 2.01, z: 2 }, 1)
  assert.deepEqual(who, { x: 2, z: 2, facing: 1 })
})

test('turning takes the short way round', () => {
  const who = { x: 0, z: 0, facing: Math.PI - 0.1 }
  step(who, { x: -1, z: -10 }, 0.1) // just across the line where the angle jumps
  assert.ok(who.facing > Math.PI - 0.1 && who.facing < Math.PI + 0.1)
})

test('nobody can walk through the pond', () => {
  const who = { x: pond.x - 12, z: pond.z + 0.3, facing: 0 }
  for (let i = 0; i < 600; i++) {
    step(who, { x: pond.x + 12, z: pond.z }, 0.1)
    assert.ok(apart(who, pond) > pond.radius)
  }
  assert.ok(who.x > pond.x + 10, 'and they still get to the other side')
})

test('nobody gets stuck behind a tree', () => {
  const [tree] = trees
  const who = { x: tree.x - 6, z: tree.z, facing: 0 }
  for (let i = 0; i < 400; i++) step(who, { x: tree.x + 5, z: tree.z }, 0.1)
  assert.ok(apart(who, { x: tree.x + 5, z: tree.z }) < 0.5)
})
