/**
 * Writes my CVs as PDFs from facts.mjs, with the browser that is already on this computer.
 *
 *   node cv/build.mjs                         the public one-page CVs, into public/cv: two designed, two plain
 *   node cv/build.mjs --private <folder>      the same CVs with my phone number (from CV_PHONE), and the full master copy.
 *                                             The folder must be outside this repo, because the repo is public.
 *   python cv/word.py <folder>              the two plain CVs as Word files
 */
import { spawnSync } from 'node:child_process'
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, relative, resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { cvs, education, me, projects, skills, solved, training } from './facts.mjs'

const root = fileURLToPath(new URL('..', import.meta.url))
const browser = [
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/google-chrome',
].find(existsSync)
if (!browser) throw new Error('No Chrome or Edge found to make the PDF with')

const flag = process.argv.indexOf('--private')
const folder = flag > 0 ? resolve(process.argv[flag + 1] ?? '') : join(root, 'public/cv')
if (flag > 0 && !relative(root, folder).startsWith('..') && !/^[a-z]:/i.test(relative(root, folder))) throw new Error('Private copies must stay outside this repo')
const phone = flag > 0 ? process.env.CV_PHONE : undefined

const font = (file) => `url(data:font/woff2;base64,${readFileSync(join(root, 'node_modules', file)).toString('base64')})`
const safe = (text) => text.replace(/&/g, '&amp;').replace(/</g, '&lt;')
const link = ([name, href]) => `<a href="${href}">${safe(name)}</a>`

const style = (size) => `
@font-face { font-family: Host; src: ${font('@fontsource-variable/host-grotesk/files/host-grotesk-latin-wght-normal.woff2')}; font-weight: 300 800 }
@font-face { font-family: Anton; src: ${font('@fontsource/anton/files/anton-latin-400-normal.woff2')} }
@page { size: A4; margin: 11mm 15mm }
* { box-sizing: border-box; margin: 0; padding: 0 }
body { font: 400 ${size}pt/1.42 Host, Arial, sans-serif; color: #18181b; font-variant-ligatures: none }
a { color: inherit; text-decoration-color: #ff5a1f; text-underline-offset: 2px; text-decoration-thickness: 1px }
header { padding-bottom: 8pt; border-bottom: 2.5pt solid #18181b }
h1 { font: 400 27pt/1.1 Anton, Impact, sans-serif; text-transform: uppercase; letter-spacing: .01em }
.role { font-size: 1.28em; font-weight: 600; color: #c2410c }
.reach { margin-top: 3pt }
.about { margin-top: 8pt }
h2 { margin: 11pt 0 4pt; font-size: 1.22em; font-weight: 750; break-after: avoid }
.job { margin-top: 6.5pt; break-inside: avoid }
.job:first-of-type { margin-top: 0 }
.top { display: flex; justify-content: space-between; gap: 12pt }
.top span { flex: none; color: #52525b }
.made { color: #52525b }
ul { padding-left: 11pt }
li { margin-top: 1.2pt }
li::marker { color: #ff5a1f }
.note { color: #52525b; margin-bottom: 5pt }
dl { display: grid; grid-template-columns: max-content 1fr; gap: 1.5pt 12pt }
dt { font-weight: 650 }`

const project = ([id, count]) => {
  const p = projects[id]
  return `<div class="job"><div class="top"><p><b>${safe(p.name)}</b>, ${safe(p.what)}</p><span>${p.when}</span></div>
<p class="made">${safe(p.tech)}${p.links.length ? ' | ' + p.links.map(link).join(' | ') : ''}</p>
<ul>${p.points.slice(0, count).map((t) => `<li>${safe(t)}</li>`).join('')}</ul></div>`
}
const line = ([name, by, when]) => `<div class="top"><p><b>${safe(name)}</b>, ${safe(by)}</p><span>${when}</span></div>`

const page = (cv, size) => `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>${me.name}, ${cv.title}</title><style>${style(size)}</style></head><body>
<header><h1>${me.name}</h1><p class="role">${cv.title}</p>
<p class="reach">${[me.place, me.open, phone, link([me.email, `mailto:${me.email}`])].filter(Boolean).join(' | ')}</p>
<p>${me.links.map(link).join(' | ')}</p></header>
<p class="about">${safe(cv.about)}</p>
<h2>Skills</h2><dl>${cv.skills.map((s) => `<dt>${skills[s][0]}</dt><dd>${safe(skills[s][1])}</dd>`).join('')}</dl>
<h2>${cv.heading ?? (cv.beside ? 'Games' : 'Projects')}</h2>${cv.note ? `<p class="note">${safe(cv.note)}</p>` : ''}${cv.projects.map(project).join('')}
${cv.beside ? `<h2>3D work</h2>${cv.beside.map(project).join('')}` : ''}
<h2>Education</h2>${line([education.name, education.what, education.when])}<p class="made">${education.study}</p>
<h2>Training</h2>${cv.training.map((t) => line(training[t])).join('')}${cv.solved ? `<p>${solved}</p>` : ''}
</body></html>`

/** The plain layout big tech companies ask for: one column, black on white, the job title on top, school first, no pictures, colours or summary. Programs that sort CVs read it easily. */
const plainStyle = (size) => `
@page { size: A4; margin: 12mm 14mm }
* { box-sizing: border-box; margin: 0; padding: 0 }
body { font: 400 ${size}pt/1.28 'Times New Roman', Times, serif; color: #000; font-variant-ligatures: none; word-spacing: .07em }
a { color: inherit; text-underline-offset: 1.5px; text-decoration-thickness: .5pt }
header { text-align: center }
h1 { font-size: 2.15em; line-height: 1.15 }
.role { font-size: 1.12em; font-weight: 700 }
h2 { margin: 8.5pt 0 4pt; padding-bottom: 1.5pt; border-bottom: .75pt solid #000; font-size: 12pt; break-after: avoid }
.job { margin-top: 5pt; break-inside: avoid }
h2 + .job { margin-top: 0 }
.top { display: flex; justify-content: space-between; gap: 12pt }
.top span { flex: none }
ul { padding-left: 13pt }
li { margin-top: 1pt }
.note { margin-bottom: 4pt; font-style: italic }`

const plainJob = ([id, count]) => {
  const p = projects[id]
  return `<div class="job"><div class="top"><p><b>${safe(p.name)}</b> | <i>${safe(p.tech)}</i>${p.links.length ? ' | ' + p.links.map(link).join(' | ') : ''}</p><span>${p.when}</span></div>
<p><i>${safe(p.what)}</i></p>
<ul>${p.did.slice(0, count).map((t) => `<li>${safe(t)}</li>`).join('')}</ul></div>`
}
const plainPage = (cv, size) => `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>${me.name}, ${cv.title}</title><style>${plainStyle(size)}</style></head><body>
<header><h1>${me.name}</h1><p class="role">${cv.title}</p>
<p>${[me.place, me.open, phone, link([me.email, `mailto:${me.email}`])].filter(Boolean).join(' | ')}</p>
<p>${me.links.map(link).join(' | ')}</p></header>
<h2>Education</h2><div class="top"><b>${education.name}</b><span>${education.when}</span></div><p><i>${education.what}</i></p><p>Coursework: ${education.study}</p>
<h2>Technical Skills</h2>${cv.skills.map((s) => `<p><b>${skills[s][0]}:</b> ${safe(skills[s][1])}</p>`).join('')}
<h2>Projects</h2>${cv.note ? `<p class="note">${safe(cv.note)}</p>` : ''}${cv.projects.map(plainJob).join('')}
<h2>Training and Problem Solving</h2><ul>${cv.solved ? `<li>${solved}</li>` : ''}${cv.training.map((t) => `<li>${safe(training[t][0])}, ${safe(training[t][1])} (${training[t][2]})</li>`).join('')}</ul>
</body></html>`

const pagesIn = (pdf) => (readFileSync(pdf, 'latin1').match(/\/Type\s*\/Page\b/g) ?? []).length
const temp = mkdtempSync(join(tmpdir(), 'cv-'))
function write(name, cv, most = 1) {
  const html = join(temp, 'cv.html')
  const pdf = join(folder, `${name}.pdf`)
  // The largest text that still fits
  for (const size of cv.page === 'plain' ? [11, 10.8, 10.6, 10.4, 10.2, 10] : [10.2, 10, 9.8, 9.6, 9.4, 9.2, 9]) {
    writeFileSync(html, (cv.page === 'plain' ? plainPage : page)(cv, size))
    const run = spawnSync(browser, ['--headless=new', '--disable-gpu', `--user-data-dir=${join(temp, 'browser')}`, '--no-pdf-header-footer', `--print-to-pdf=${pdf}`, pathToFileURL(html).href], { stdio: 'ignore', timeout: 60000 })
    if (run.status !== 0 && !existsSync(pdf)) throw new Error('The browser could not make the PDF')
    const count = pagesIn(pdf)
    if (count <= most) return console.log(`${pdf}: ${count} page${count > 1 ? 's' : ''}, ${size}pt`)
  }
  throw new Error(`${name} does not fit on ${most} page${most > 1 ? 's' : ''}. Take a point out of facts.mjs`)
}

mkdirSync(folder, { recursive: true })
try {
  write('Md_Abdul_Basit_Software_Developer', cvs.software)
  write('Md_Abdul_Basit_Unity_Game_Developer', cvs.games)
  write('Md_Abdul_Basit_Resume_Software_Engineer', cvs.softwarePlain)
  write('Md_Abdul_Basit_Resume_Game_Developer', cvs.gamesPlain)
  if (flag > 0) write('Md_Abdul_Basit_Resume_Full_Stack_Games', cvs.fullStackGames)
  if (flag > 0) {
    const all = (list) => Object.keys(list)
    write('Md_Abdul_Basit_Master_CV', { title: 'Master CV: everything, to cut the others from', about: cvs.software.about, skills: all(skills), heading: 'Projects', projects: all(projects).map((id) => [id, 99]), note: cvs.games.note, training: all(training), solved: true }, 2)
  }
} finally {
  rmSync(temp, { recursive: true, force: true })
}
