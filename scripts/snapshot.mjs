// Runs before each build and saves today's GitHub numbers, so the page has something to show if GitHub is down.
import { existsSync, writeFileSync } from 'node:fs'
import { readGithub } from '../server/github.mjs'

const file = new URL('../src/content/github.json', import.meta.url)
try {
  const now = await readGithub()
  if (!now.repos) throw new Error('GitHub did not send the repo list')
  writeFileSync(file, JSON.stringify(now))
  console.log(`GitHub copy saved: ${now.total} contributions`)
} catch (error) {
  if (!existsSync(file)) throw error
  console.log(`Keeping the last GitHub copy (${error.message})`)
}
