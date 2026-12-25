// Runs after each build. Writes the whole page into index.html, so it shows at once and search engines can read it,
// and adds the parts that need the site's own address. Vercel supplies the address; elsewhere set SITE_URL.
import { readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { build } from 'vite'

const host = process.env.SITE_URL ?? process.env.VERCEL_PROJECT_PRODUCTION_URL ?? ''
const site = host && (host.startsWith('http') ? host : `https://${host}`).replace(/\/$/, '')

const out = 'node_modules/.prerender'
await build({ logLevel: 'error', build: { ssr: 'src/prerender.tsx', outDir: out, emptyOutDir: true, copyPublicDir: false } })
const page = await import(new URL(`../${out}/prerender.js`, import.meta.url))

const fonts = readdirSync('dist/assets').filter((f) => /^(host-grotesk-latin-wght|anton-latin-400).*\.woff2$/.test(f))
const head = [
  '<link rel="preload" as="image" href="/media/me.webp" fetchpriority="high" />',
  ...fonts.map((f) => `<link rel="preload" as="font" type="font/woff2" crossorigin href="/assets/${f}" />`),
  `<script type="application/ld+json">${JSON.stringify(page.facts(site)).replaceAll('<', '\\u003c')}</script>`,
  site && `<link rel="canonical" href="${site}/" />`,
  site && `<meta property="og:url" content="${site}/" />`,
  `<meta property="og:image" content="${site}/share.jpg" />`,
].filter(Boolean)
const file = 'dist/index.html'
const html = readFileSync(file, 'utf8')
  .replace('</head>', () => `  ${head.join('\n    ')}\n  </head>`)
  .replace('<div id="root"></div>', () => `<div id="root">${page.html()}</div>`)
if (!html.includes('id="top"')) throw new Error('The page was not written into index.html')
writeFileSync(file, html)
writeFileSync('dist/robots.txt', `User-agent: *\nAllow: /\n${site ? `Sitemap: ${site}/sitemap.xml\n` : ''}`)
if (site) {
  const today = new Date().toISOString().slice(0, 10)
  writeFileSync('dist/sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>${site}/</loc><lastmod>${today}</lastmod></url></urlset>\n`)
}
rmSync(out, { recursive: true, force: true })
console.log(`Page written into HTML (${Math.round(html.length / 1024)} KB)${site ? ` for ${site}` : ', no site address yet: canonical link and sitemap skipped'}`)
