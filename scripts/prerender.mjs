// Runs after each build. Writes every page into its own HTML file, so it shows at once and search engines can read it,
// and adds the parts that need the site's own address. Vercel supplies the address; elsewhere set SITE_URL.
import { createHash } from 'node:crypto'
import { mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { dirname } from 'node:path'
import { build } from 'vite'

const host = process.env.SITE_URL ?? process.env.VERCEL_PROJECT_PRODUCTION_URL ?? ''
const site = host && (host.startsWith('http') ? host : `https://${host}`).replace(/\/$/, '')

const out = 'node_modules/.prerender'
await build({ logLevel: 'error', build: { ssr: 'src/prerender.tsx', outDir: out, emptyOutDir: true, copyPublicDir: false } })
const { pages, missing, html, facts } = await import(new URL(`../${out}/prerender.js`, import.meta.url))

const fonts = readdirSync('dist/assets').filter((f) => /^(host-grotesk-latin-wght|anton-latin-400).*\.woff2$/.test(f))
const shell = readFileSync('dist/index.html', 'utf8').replaceAll('\r\n', '\n')
const safe = (text) => text.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;')

/** Swaps one part of the shared page. Stops the build if that part has gone missing. */
const swap = (text, part, next) => {
  if (!part.test(text)) throw new Error(`index.html no longer has ${part}`)
  return text.replace(part, () => next)
}

/**
 * What a page may load and run. The browser refuses everything else, so a script someone manages to slip in does nothing.
 * The one script written into the page itself is known by its fingerprint. 'wasm-unsafe-eval' is for unpacking the 3D models.
 */
const own = [...shell.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(([, code]) => `'sha256-${createHash('sha256').update(code).digest('base64')}'`)
const rules = [
  "default-src 'self'",
  `script-src 'self' 'wasm-unsafe-eval' ${own.join(' ')}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "media-src 'self' data: blob:",
  "connect-src 'self' data: blob: https://api.cal.com",
  'frame-src https://www.youtube-nocookie.com',
  "object-src 'none'",
  "base-uri 'none'",
  "form-action 'self'",
].join('; ')

function write(page, file) {
  const known = page !== missing
  const address = site + (page.path === '/' ? '/' : page.path)
  const head = [
    page.picture && `<link rel="preload" as="image" href="${page.picture}" fetchpriority="high" />`,
    ...fonts.map((f) => `<link rel="preload" as="font" type="font/woff2" crossorigin href="/assets/${f}" />`),
    known ? `<script type="application/ld+json">${JSON.stringify(facts(page, site)).replaceAll('<', '\\u003c')}</script>` : '<meta name="robots" content="noindex" />',
    known && site && `<link rel="canonical" href="${address}" />`,
    known && site && `<meta property="og:url" content="${address}" />`,
    `<meta property="og:image" content="${site}/share.jpg" />`,
  ].filter(Boolean)
  let text = shell
  text = swap(text, /<meta charset="UTF-8" \/>/, `<meta charset="UTF-8" />\n    <meta http-equiv="Content-Security-Policy" content="${rules}" />`)
  text = swap(text, /<title>.*?<\/title>/, `<title>${safe(page.title)}</title>`)
  text = swap(text, /<meta name="description" content=".*?" \/>/, `<meta name="description" content="${safe(page.description)}" />`)
  if (page.path !== '/') {
    text = swap(text, /<meta property="og:title" content=".*?" \/>/, `<meta property="og:title" content="${safe(page.title)}" />`)
    text = swap(text, /<meta property="og:description" content=".*?" \/>/, `<meta property="og:description" content="${safe(page.description)}" />`)
    text = swap(text, /<meta property="og:type" content=".*?" \/>/, '<meta property="og:type" content="website" />')
  }
  text = swap(text, /<\/head>/, `  ${head.join('\n    ')}\n  </head>`)
  text = swap(text, /<div id="root"><\/div>/, `<div id="root">${html(page)}</div>`)
  if (!text.includes('<h1')) throw new Error(`${page.path} was not written into ${file}`)
  mkdirSync(dirname(file), { recursive: true })
  writeFileSync(file, text)
  return text.length
}

const sizes = pages.map((page) => write(page, page.path === '/' ? 'dist/index.html' : `dist${page.path}.html`))
write(missing, 'dist/404.html')

writeFileSync('dist/robots.txt', `User-agent: *\nAllow: /\n${site ? `Sitemap: ${site}/sitemap.xml\n` : ''}`)
if (site) {
  const today = new Date().toISOString().slice(0, 10)
  const list = pages.map((p) => `<url><loc>${site}${p.path}</loc><lastmod>${today}</lastmod></url>`).join('')
  writeFileSync('dist/sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${list}</urlset>\n`)
}
rmSync(out, { recursive: true, force: true })
console.log(`${pages.length} pages written into HTML (largest ${Math.round(Math.max(...sizes) / 1024)} KB)${site ? ` for ${site}` : ', no site address yet: canonical links and sitemap skipped'}`)
