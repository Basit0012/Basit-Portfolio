// The words, links and files of the site: nothing missing, nothing private, nothing pointing nowhere.
import assert from 'node:assert/strict'
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs'
import { test } from 'node:test'
import { load } from './load.mjs'

const data = await load('/src/content/data.ts')
const { stories } = await load('/src/content/work.ts')
const { cases, certificates, cvs, extra, film, games, hiddenRepos, links, models, more, projects, scenes, skills } = data
const file = (path) => new URL(`../public${path}`, import.meta.url)
const there = (path) => assert.ok(existsSync(file(path)), `${path} is missing`)
const once = (list) => assert.deepEqual(list, [...new Set(list)])
const kilobytes = (path) => statSync(file(path)).size / 1024
const words = readdirSync(new URL('../src/content', import.meta.url)).filter((f) => f.endsWith('.ts')).map((f) => readFileSync(new URL(`../src/content/${f}`, import.meta.url), 'utf8')).join('\n')
const slugs = [...cases, ...games].map((w) => w.slug)
/** The header of a GLB file, and the JSON inside it. */
const glb = (path) => {
  const bytes = readFileSync(file(path))
  return { mark: bytes.toString('latin1', 0, 4), version: bytes.readUInt32LE(4), length: bytes.readUInt32LE(8), size: bytes.length, json: JSON.parse(bytes.toString('utf8', 20, 20 + bytes.readUInt32LE(12))) }
}
const turnable = models.filter((m) => m.file)

test('every model has its 3D file', () => {
  for (const m of turnable) there(m.file)
})

test('every model has a picture to show while it loads', () => {
  for (const m of models) there(m.poster)
})

test('every baked model has both its light and its shadow', () => {
  for (const m of models) if (m.baked) for (const path of [m.baked.light, m.baked.shadow]) there(path)
})

test('every saved simulation has its file and its picture', () => {
  for (const { motion } of models) for (const path of [motion?.file, motion?.picture]) if (path) there(path)
})

test('no two models share an id, or their buttons and links would mix up', () => {
  once(models.map((m) => m.id))
})

test('a model’s id can stand in an address', () => {
  for (const m of models) assert.match(m.id, /^[a-z]+$/)
})

test('every 3D file is a whole GLB, not one cut short', () => {
  for (const m of turnable) {
    const { mark, version, length, size } = glb(m.file)
    assert.deepEqual([mark, version, length], ['glTF', 2, size], m.file)
  }
})

test('no 3D file carries a folder path or a person’s name from my computer', () => {
  for (const m of turnable) assert.doesNotMatch(JSON.stringify(glb(m.file).json), /[A-Z]:\\|\/Users\/|BASIT\\/i, m.file)
})

test('3D files need nothing from outside', () => {
  for (const m of turnable) for (const part of [...(glb(m.file).json.buffers ?? []), ...(glb(m.file).json.images ?? [])]) assert.ok(!part.uri || part.uri.startsWith('data:'), m.file)
})

test('no model takes more than 1.6 MB to open', () => {
  for (const m of models) {
    const all = [m.file, m.motion?.file, m.motion?.picture, m.baked?.light, m.baked?.shadow].filter(Boolean)
    const size = all.reduce((sum, path) => sum + kilobytes(path), 0)
    assert.ok(size < 1600, `${m.id} is ${Math.round(size)} KB`)
  }
})

test('the pictures shown before the 3D are light, under 120 KB', () => {
  for (const m of models) assert.ok(kilobytes(m.poster) < 120, `${m.poster} is ${Math.round(kilobytes(m.poster))} KB`)
})

test('every model is described for people who can’t see it', () => {
  for (const m of models) assert.ok(m.alt.length > 20, m.id)
})

test('the camera starts above the ground and leaves some room', () => {
  for (const m of models) assert.ok(m.height > 0 && m.height < Math.PI / 2 && m.room > 0.5 && m.room <= 1, m.id)
})

test('no two neighbours on the stage share a colour', () => {
  models.forEach((m, i) => i && assert.notEqual(m.colour, models[i - 1].colour, m.id))
})

test('every scene on the wall has its clip', () => {
  for (const s of scenes) there(`/media/sims/${s.file}.mp4`)
})

test('every scene on the wall has a still picture', () => {
  for (const s of scenes) there(`/media/sims/${s.file}.webp`)
})

test('no scene is on the wall twice', () => {
  once(scenes.map((s) => s.file))
  once(scenes.map((s) => s.name))
})

test('every scene says what it shows', () => {
  for (const s of scenes) assert.ok(s.alt.length > 15 && s.how, s.file)
})

test('no clip on the wall is left without its scene', () => {
  const known = new Set(scenes.map((s) => s.file))
  for (const f of readdirSync(file('/media/sims/'))) assert.ok(known.has(f.replace(/\.\w+$/, '')), f)
})

test('the film has its pictures and both short loops', () => {
  for (const path of [film.poster, film.loop.poster, film.loop.clip, film.burnt.poster, film.burnt.clip]) there(path)
})

test('the film’s YouTube id looks like one', () => {
  assert.match(film.id, /^[\w-]{11}$/)
})

test('every game has its cover', () => {
  for (const g of games) there(g.image)
})

test('every game’s clip and gameplay video are there', () => {
  for (const g of games) for (const path of [g.clip, g.video]) if (path) there(path)
})

test('every game’s cover is described', () => {
  for (const g of games) assert.ok(g.alt?.length > 20, g.slug)
})

test('the silent clips on the cards stay under half a megabyte', () => {
  for (const g of games) if (g.clip) assert.ok(kilobytes(g.clip) < 512, g.clip)
})

test('every project and game has a case study', () => {
  for (const slug of slugs) assert.ok(stories[slug], slug)
})

test('no case study is left without its project', () => {
  for (const slug of Object.keys(stories)) assert.ok(slugs.includes(slug), slug)
})

test('no two pages want the same address', () => {
  once(slugs)
})

test('addresses are small letters and dashes', () => {
  for (const slug of slugs) assert.match(slug, /^[a-z0-9]+(-[a-z0-9]+)*$/)
})

test('every picture in a case study is there', () => {
  for (const { shots } of Object.values(stories)) for (const s of shots) there(s.src)
})

test('every posted video in a case study is there, and starts without loading to its end', () => {
  for (const { reel } of Object.values(stories)) if (reel) {
    there(reel.poster)
    there(reel.video)
    const bytes = readFileSync(file(reel.video))
    assert.ok(bytes.indexOf('moov') < bytes.indexOf('mdat'), reel.video)
    assert.ok(kilobytes(reel.poster) < 120, reel.poster)
    assert.ok(reel.alt.length > 20 && reel.says && reel.length, reel.video)
  }
})

test('every posted video links to a post of mine', () => {
  for (const { reel } of Object.values(stories)) if (reel) assert.ok(reel.post.startsWith(`${links.x}/status/`), reel.post)
})

test('every picture in a case study is described and has a caption', () => {
  for (const { shots } of Object.values(stories)) for (const s of shots) assert.ok(s.alt.length > 15 && s.says.length > 5, s.src)
})

test('no picture made for a case study lies around unused', () => {
  const used = new Set(Object.values(stories).flatMap((s) => s.shots.map((one) => one.src)))
  for (const f of readdirSync(file('/media/work/'))) assert.ok(used.has(`/media/work/${f}`), f)
})

test('every case study says whose work it is', () => {
  for (const [slug, s] of Object.entries(stories)) assert.ok(s.role, slug)
})

test('every case study admits what is still missing', () => {
  for (const [slug, s] of Object.entries(stories)) assert.ok(s.missing.length > 0, slug)
})

test('every case study explains a choice with a reason', () => {
  for (const [slug, s] of Object.entries(stories)) {
    assert.ok(s.choices.length > 0, slug)
    for (const [what, why] of s.choices) assert.ok(what && why.length > 20, `${slug}: ${what}`)
  }
})

test('every case study opens with numbers, and each says what it counts', () => {
  for (const [slug, s] of Object.entries(stories)) {
    assert.ok(s.numbers.length > 0, slug)
    for (const [value, meaning] of s.numbers) assert.ok(/\d/.test(value) && meaning.length > 4, `${slug}: ${value}`)
  }
})

test('a project’s number on its card is also in its case study', () => {
  for (const p of [...cases, ...games]) {
    const all = JSON.stringify(stories[p.slug])
    if (p.fact) assert.ok(all.includes(p.fact[0]), `${p.slug}: ${p.fact[0]}`)
  }
})

test('every link to code goes to my own GitHub', () => {
  for (const { code, name } of [...cases, ...games, ...more]) if (code) assert.ok(code.startsWith(`${links.github}/`), name)
})

test('every link to a live site is secure', () => {
  for (const { live, name } of cases) if (live) assert.match(live, /^https:\/\//, name)
})

test('my own links are all secure', () => {
  for (const [name, href] of Object.entries(links)) if (!['email', 'call'].includes(name)) assert.match(href, /^https:\/\//, name)
})

test('every CV on offer is there, in both designs', () => {
  for (const c of cvs) for (const path of [c.href, c.plain]) there(path)
})

test('the CV files are real PDFs', () => {
  for (const c of cvs) for (const path of [c.href, c.plain]) assert.equal(readFileSync(file(path)).toString('latin1', 0, 5), '%PDF-')
})

test('every certificate that has a link has its file', () => {
  for (const c of certificates) if (c.href) there(c.href)
})

test('no certificate file is online without being listed', () => {
  const listed = certificates.map((c) => c.href)
  for (const f of readdirSync(file('/certificates/'))) assert.ok(listed.includes(`/certificates/${f}`), f)
})

test('every certificate says who gave it and when', () => {
  for (const c of certificates) assert.match(c.by, /\w+.*20\d\d$/, c.name)
})

test('no phone number is written anywhere in the site’s words', () => {
  assert.doesNotMatch(words, /(\+91[\s-]?)?\b[6-9]\d{4}[\s-]?\d{5}\b/)
})

test('the only email address on the site is the one for work', () => {
  const found = new Set(words.match(/[\w.+-]+@[\w-]+\.[a-z]{2,}/gi))
  assert.deepEqual([...found], [links.email])
})

test('repos already on the page don’t show up again as new ones', () => {
  once(hiddenRepos)
  for (const name of ['Basit0012', 'Basit-Portfolio', 'basit0012.github.io']) assert.ok(hiddenRepos.includes(name), name)
})

test('no two lines in the project list have the same name', () => {
  once([...projects, ...games, ...extra, ...more].map((p) => p.name))
})

test('every skill group names at least three things', () => {
  for (const [name, list] of skills) assert.ok(list.split(', ').length >= 3, name)
})

test('no skill is listed twice', () => {
  once(skills.flatMap(([, list]) => list.split(', ')))
})

test('nothing on the site is still a placeholder', () => {
  assert.doesNotMatch(words, /lorem|ipsum|\bTODO\b|\bTBD\b|coming soon|example\.com/i)
})
