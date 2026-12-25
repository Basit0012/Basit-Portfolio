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
