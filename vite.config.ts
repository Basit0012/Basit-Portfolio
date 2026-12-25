import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { defineConfig, type Connect, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
// @ts-expect-error plain JavaScript, shared with the live site
import { GET } from './api/github.mjs'
// @ts-expect-error plain JavaScript, shared with the live site
import { countHere, readVisit } from './server/visitors.mjs'

/** Answers /api/github on this computer the way Vercel does online. */
function api(): Plugin {
  let last: { at: number; body: string; status: number } | undefined
  const answer: Connect.NextHandleFunction = async (_req, res) => {
    if (!last || last.status !== 200 || Date.now() - last.at > 120_000) {
      const r: Response = await GET()
      last = { at: Date.now(), body: await r.text(), status: r.status }
    }
    res.statusCode = last.status
    res.setHeader('Content-Type', 'application/json')
    res.end(last.body)
  }
  return {
    name: 'github-api',
    configureServer: (s) => void s.middlewares.use('/api/github', answer),
    configurePreviewServer: (s) => void s.middlewares.use('/api/github', answer),
  }
}

/** The visitor counter on this computer. It keeps its own small file, so test visits never mix with real ones. */
function visitors(): Plugin {
  const file = 'node_modules/.cache/visitors.json'
  let book = { people: 0, views: 0, numbers: {}, here: {} }
  try {
    book = JSON.parse(readFileSync(file, 'utf8'))
  } catch {
    // The first visit
  }
  const answer: Connect.NextHandleFunction = (req, res) => {
    let text = ''
    req.on('data', (part) => (text += part)).on('end', () => {
      let visit = null
      try {
        visit = readVisit(JSON.parse(text))
      } catch {
        // Not a visit
      }
      res.statusCode = visit ? 200 : 400
      res.setHeader('Content-Type', 'application/json')
      res.end(JSON.stringify(visit ? countHere(visit, book) : { error: 'Not a visit' }))
      mkdirSync('node_modules/.cache', { recursive: true })
      writeFileSync(file, JSON.stringify(book))
    })
  }
  return {
    name: 'visitors-api',
    configureServer: (s) => void s.middlewares.use('/api/visitors', answer),
    configurePreviewServer: (s) => void s.middlewares.use('/api/visitors', answer),
  }
}

export default defineConfig({ plugins: [react(), api(), visitors()], server: { port: 5199, strictPort: true } })
