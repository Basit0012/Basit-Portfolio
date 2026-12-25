// The facts behind my CVs: nothing private in a public file, and every CV made of parts that exist.
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import * as cv from '../cv/facts.mjs'

const words = readFileSync(new URL('../cv/facts.mjs', import.meta.url), 'utf8')
const each = (check) => Object.entries(cv.cvs).forEach(([name, one]) => check(one, name))

test('no phone number is written in the CV facts', () => {
  assert.doesNotMatch(words, /(\+91[\s-]?)?\b[6-9]\d{4}[\s-]?\d{5}\b/)
})

test('no grades are written in the CV facts', () => {
  assert.doesNotMatch(words, /\bCGPA\b|\bGPA\b|\d\.\d+\s*\/\s*10\b/i)
})

test('every project a CV asks for exists', () => {
  each(({ projects, beside = [] }, name) => {
    for (const [key] of [...projects, ...beside]) assert.ok(cv.projects[key], `${name}: ${key}`)
  })
})

test('every group of skills a CV asks for exists', () => {
  each(({ skills }, name) => {
    for (const key of skills) assert.ok(cv.skills[key], `${name}: ${key}`)
  })
})

test('every course a CV asks for exists', () => {
  each(({ training }, name) => {
    for (const key of training) assert.ok(cv.training[key], `${name}: ${key}`)
  })
})

test('the CVs and the site give the same email address', async () => {
  const { load } = await import('./load.mjs')
  assert.equal(cv.me.email, (await load('/src/content/data.ts')).links.email)
})
