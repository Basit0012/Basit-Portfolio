import type { FlowChart } from '../sections/Flow'
import type { FigureName } from '../sections/figures'
import type { Tech } from '../ui/icons'

export const links = {
  email: 'basitworks144@gmail.com',
  github: 'https://github.com/Basit0012',
  linkedin: 'https://www.linkedin.com/in/md-abdul-basit18/',
  x: 'https://x.com/basitxek',
  youtube: 'https://www.youtube.com/@CodexBasit',
  /** My name on cal.com, e.g. 'basitxek'. "Book a call" appears once this is set. */
  call: 'basitxek',
}

/** One page each, made from cv/facts.mjs. */
export const cvs = [
  { name: 'Software CV', what: 'Web systems, AI agents and the tests behind them', href: '/cv/Md_Abdul_Basit_Software_Developer.pdf', plain: '/cv/Md_Abdul_Basit_Resume_Software_Engineer.pdf' },
  { name: 'Games CV', what: 'Unity, C# and Blender', href: '/cv/Md_Abdul_Basit_Unity_Game_Developer.pdf', plain: '/cv/Md_Abdul_Basit_Resume_Game_Developer.pdf' },
]

export const repo = (name: string) => `${links.github}/${name}`

export type Colour = 'orange' | 'yellow' | 'red' | 'green' | 'blue'

export type Project = {
  /** The end of its page’s address, and its key in work.ts. */
  slug: string
  name: string
  kind: string
  what: string
  /** What was hard about it, and how much of it is mine. */
  how: string
  colour: Colour
  chart: FlowChart
  /** Its card shows the big picture from its case study in place of the diagram. */
  pictured?: boolean
  fact: [value: string, meaning: string]
  tech: Tech[]
  live?: string
  code?: string
}

export type Game = {
  slug: string
  name: string
  colour: Colour
  what: string
  image?: string
  alt?: string
  /** A short silent clip that plays over the picture. */
  clip?: string
  /** What is technically interesting about it. */
  how: string
  fact?: [value: string, meaning: string]
  tech: Tech[]
  /** Left out while the repo is private. */
  code?: string
  video?: string
}

export const projects: Project[] = [
  {
    slug: 'metriverify',
    name: 'MetriVerify',
    kind: 'Web app',
    what: 'When a shop’s weighing scale passes inspection, it gets a certificate anyone can check by scanning a QR code. Change one detail and the scan says it was tampered with.',
    how: 'The officer who inspects a scale can never approve it, and the database enforces that, not just the screen. This is my final-year team capstone.',
    colour: 'orange',
    chart: {
      height: 126,
      says: 'A merchant applies, an officer inspects, a different person approves, a signed certificate is issued with a QR code, and a customer scans it to see whether it is real.',
      steps: [
        { id: 'apply', x: 0, y: 0, name: 'Merchant', note: 'applies online' },
        { id: 'inspect', x: 120, y: 0, name: 'Officer', note: 'inspects on site', look: 'paper' },
        { id: 'approve', x: 240, y: 0, name: 'Approver', note: 'not the officer', look: 'check' },
        { id: 'cert', x: 240, y: 82, name: 'Certificate', note: 'signed', look: 'solid' },
        { id: 'qr', x: 120, y: 82, name: 'QR code', note: 'on the paper', look: 'paper' },
        { id: 'scan', x: 0, y: 82, name: 'Customer', note: 'real or fake?', look: 'end' },
      ],
      links: [
        ['apply', 'inspect', 'r', 'l'],
        ['inspect', 'approve', 'r', 'l'],
        ['approve', 'cert', 'b', 't'],
        ['cert', 'qr', 'l', 'r'],
        ['qr', 'scan', 'l', 'r'],
      ],
    },
    fact: ['224', 'backend tests'],
    tech: ['React', 'TypeScript', 'Express', 'Supabase'],
    live: 'https://metriverify-fawn.vercel.app',
    code: repo('Capstone-149'),
  },
  {
    slug: 'hostel-allocation',
    name: 'Hostel Allocation',
    kind: 'Web app',
    what: 'Students at my university answer questions about sleep, noise and food, see who they would live well with, and apply for a room as a group.',
    how: 'The hard part was two people wanting the same bed at the same second. The database locks the beds while it allots them, so only one gets it. I wrote most of the code, with one teammate.',
    colour: 'blue',
    chart: {
      height: 126,
      says: 'Seven habits become a match score, matched students form a group, the database locks the beds, and the group gets its beds in one room together.',
      steps: [
        { id: 'habits', x: 0, y: 0, name: 'Seven habits', note: 'sleep, noise, food' },
        { id: 'score', x: 120, y: 0, name: 'Match score', note: 'weighted', look: 'paper' },
        { id: 'group', x: 240, y: 0, name: 'Group', note: 'picks a room' },
        { id: 'lock', x: 240, y: 82, name: 'Bed lock', note: 'one at a time', look: 'check' },
        { id: 'beds', x: 120, y: 82, name: 'Beds', note: 'all or none', look: 'solid' },
        { id: 'room', x: 0, y: 82, name: 'Same room', note: 'for the group', look: 'end' },
      ],
      links: [
        ['habits', 'score', 'r', 'l'],
        ['score', 'group', 'r', 'l'],
        ['group', 'lock', 'b', 't'],
        ['lock', 'beds', 'l', 'r'],
        ['beds', 'room', 'l', 'r'],
      ],
    },
    fact: ['14', 'hostels'],
    tech: ['Django', 'PostgreSQL', 'React', 'TypeScript'],
    code: repo('Hostel-Allocation-and-Roommate-Matching'),
  },
  {
    slug: 'delvo',
    name: 'Delvo',
    kind: 'AI agent',
    what: 'Ask a question and it works out what it needs: the live web, the files you uploaded, or nothing at all. Each fact it looks up carries a numbered source.',
    how: 'Sources can’t be made up. The numbers are checked against what it really found, and any that point to nothing are removed. I built it alone.',
    colour: 'yellow',
    chart: {
      height: 186,
      says: 'A question goes to the agent. It can search the web, search your files, or do neither, and then writes an answer with its sources.',
      steps: [
        { id: 'ask', x: 0, y: 71, name: 'Question', note: 'yours' },
        { id: 'agent', x: 120, y: 71, name: 'Agent', note: 'what do I need?', look: 'solid' },
        { id: 'web', x: 240, y: 0, name: 'Web search', note: 'live results', look: 'check' },
        { id: 'files', x: 240, y: 71, name: 'Your files', note: 'by meaning', look: 'check' },
        { id: 'answer', x: 120, y: 142, name: 'Answer', note: 'with sources', look: 'end' },
      ],
      links: [
        ['ask', 'agent', 'r', 'l'],
        ['agent', 'web', 't', 'l'],
        ['agent', 'files', 'r', 'l'],
        ['agent', 'answer', 'b', 't'],
      ],
    },
    fact: ['3', 'ways to answer: from memory, the web or your files'],
    tech: ['Node.js', 'MongoDB', 'LangChain', 'Mistral'],
    code: repo('Delvo-Conversational-AI-Research-Assistant'),
  },
  {
    slug: 'investment-research-agent',
    name: 'Investment Research Agent',
    kind: 'AI agent',
    what: 'Type a company name. One AI argues for investing, another argues against, and a third weighs both and says invest or pass, with how sure it is.',
    how: 'The two sides never see each other’s case, so neither can sway the other. They also work at the same time, which halved the wait. I built it for an internship assignment.',
    colour: 'green',
    chart: {
      height: 186,
      says: 'A company name goes to research. A bull case and a bear case are written at the same time, and a judge weighs both and gives a verdict with a confidence score.',
      steps: [
        { id: 'company', x: 0, y: 0, name: 'Company', note: 'any name' },
        { id: 'research', x: 120, y: 0, name: 'Research', note: 'live web search', look: 'paper' },
        { id: 'bull', x: 50, y: 71, name: 'Bull', note: 'why invest', look: 'solid' },
        { id: 'bear', x: 190, y: 71, name: 'Bear', note: 'why not', look: 'solid' },
        { id: 'judge', x: 120, y: 142, name: 'Judge', note: 'weighs both', look: 'paper' },
        { id: 'verdict', x: 240, y: 142, name: 'Verdict', note: 'with confidence', look: 'end' },
      ],
      links: [
        ['company', 'research', 'r', 'l'],
        ['research', 'bull', 'b', 't'],
        ['research', 'bear', 'b', 't'],
        ['bull', 'judge', 'b', 't'],
        ['bear', 'judge', 'b', 't'],
        ['judge', 'verdict', 'r', 'l'],
      ],
    },
    fact: ['6–8 s', 'a verdict, down from 12–15 s one step at a time'],
    tech: ['Next.js', 'TypeScript', 'LangGraph'],
  },
  {
    slug: '2am-os',
    name: '2AM OS',
    kind: 'Web app',
    what: 'A Mac-style desktop in the browser that shows who I am outside work: my notes, my photos, my playlist, and a Trash that refuses to delete my projects.',
    how: 'The hard part was keeping it smooth. The glass behind the dock was blurred again on every frame, so I blurred the wallpaper once and used that instead.',
    colour: 'red',
    chart: {
      height: 126,
      says: 'The pointer comes near an icon and the app’s code starts to load. A click opens a window that grows out of the icon. You can drag and resize it, and it shrinks back into the dock.',
      steps: [
        { id: 'near', x: 0, y: 0, name: 'Pointer', note: 'nears an icon' },
        { id: 'code', x: 120, y: 0, name: 'App code', note: 'loads early', look: 'paper' },
        { id: 'click', x: 240, y: 0, name: 'Click', note: 'opens the app' },
        { id: 'window', x: 240, y: 82, name: 'Window', note: 'grows out', look: 'solid' },
        { id: 'use', x: 120, y: 82, name: 'Desktop', note: 'drag, resize', look: 'paper' },
        { id: 'dock', x: 0, y: 82, name: 'Dock', note: 'shrinks back', look: 'end' },
      ],
      links: [
        ['near', 'code', 'r', 'l'],
        ['code', 'click', 'r', 'l'],
        ['click', 'window', 'b', 't'],
        ['window', 'use', 'l', 'r'],
        ['use', 'dock', 'l', 'r'],
      ],
    },
    pictured: true,
    fact: ['12', 'apps, and none asks you to sign in'],
    tech: ['React', 'JavaScript', 'Vite', 'Sass'],
    live: 'https://2am-os.vercel.app',
    code: repo('2AM-OS'),
  },
]

export const games: Game[] = [
  {
    slug: 'awaaz-mat-kar',
    name: 'Awaaz Mat Kar',
    colour: 'yellow',
    what: 'Multiplayer hide and seek in an Indian wedding house, right in the browser. Hide as a clay pot or a chair, but every 20 seconds you make a noise.',
    image: '/media/awaaz-matka.webp',
    alt: 'Uncle in a checked lungi standing in a sunny wedding courtyard, looking for hiders beside a clay pot and a plastic chair',
    tech: ['Three.js', 'TypeScript', 'Node.js', 'Blender'],
    clip: '/media/awaaz-clip.mp4',
    video: '/media/awaaz-mat-kar.mp4',
    how: 'The server never tells a hunter’s browser which object is a player. Pots and players arrive in the same form, each under a random number.',
    fact: ['34', 'kinds of object to hide as'],
  },
  {
    slug: 'the-endless-hallway',
    name: 'The Endless Hallway',
    colour: 'red',
    what: 'You walk the same hotel corridor eight times. If something changed, turn back. If not, keep going.',
    image: '/media/hall-exterior.webp',
    alt: 'Rainy night outside a building with a lit sign reading Marrow Point Residences',
    tech: ['Unity 6', 'C#'],
    clip: '/media/hall-clip.mp4',
    video: '/media/endless-hallway.mp4',
    how: 'The Observer has six states and really checks if you can see it. A director tracks how tense the game feels, and picks the next scare to fit.',
    fact: ['147', 'automated tests'],
    code: 'https://github.com/Basit0012/Game/tree/feat/production-vertical-slice',
  },
  {
    slug: 'magma-ridge',
    name: 'Magma Ridge',
    colour: 'orange',
    what: 'Off-road driving through a volcanic valley, with seven gates and lava that eats away at your 4x4.',
    image: '/media/magma-lava.webp',
    alt: 'A narrow valley with a pool of lava across the path',
    tech: ['Unity 6', 'C#'],
    clip: '/media/magma-clip.mp4',
    video: '/media/magma-ridge.mp4',
    how: 'All four wheels drive, each on its own spring and damper. The lava, the gates and the screen talk through events, so no part needs to know the others.',
    fact: ['4', 'driven wheels, each with its own suspension'],
    code: repo('Magma-Ridge-Off-Road-Simulator'),
  },
  {
    slug: 'hollow-loop',
    name: 'Hollow Loop',
    colour: 'green',
    what: 'A short horror story told in Hinglish. A taxi drops you at a village that is on no map.',
    image: '/media/hollow-taxi.webp',
    alt: 'A yellow taxi stopped at a tall wooden village gate at night, its headlights lighting the gate and the pines around it',
    how: 'The taxi drives itself, stops at the village and hands control to you. The gate stays locked until you find its key.',
    fact: ['7', 'days from start to finish'],
    tech: ['Unity 6', 'C#'],
    code: repo('HollowLoop'),
  },
  {
    slug: 'relic-dash',
    name: 'Relic Dash',
    colour: 'blue',
    what: 'Collect three relics on an island before its guardian catches you.',
    image: '/media/relic-chase.webp',
    alt: 'The player running for a glowing blue relic at night, with the eyepatched guardian close behind',
    tech: ['Unity 6', 'C#'],
    how: 'The guardian runs on a behaviour tree, and finds its way on a map that is built when the game starts. The water and the relics have their own shaders.',
    fact: ['2', 'HLSL shaders'],
    code: repo('Game-Navmesh'),
  },
]

/** Something that rides on moving water: where its middle is in the file, how much water around it carries it, and how high it sits. */
export type Floats = { centre: [number, number, number]; reach: number; lift: number }

export type Model = {
  id: string
  name: string
  alt: string
  /** The parts that stand still. */
  file?: string
  /** Shown while the 3D loads, and on devices that can't draw it. */
  poster: string
  /** A simulation saved from Blender, or without `file` the movement inside the model itself. `stand` tips it up (radians), `again` is the button that replays it. */
  motion?: { file?: string; picture?: string; pictureOn?: string; stand?: number; again?: string; floats?: Floats }
  /** Light and floor shadow worked out in Blender beforehand and saved as pictures: looks like a render and costs less to draw. */
  baked?: { light: string; shadow: string }
  /** Where smoke rises from, such as the top of a chimney. */
  smoke?: [number, number, number]
  /** The room to frame, as two corners, when it is more than the model fills at the start. */
  space?: [[number, number, number], [number, number, number]]
  colour: Colour
  /** Where the camera starts: angle around, angle up (radians), and how much space to leave. */
  from: number
  height: number
  room: number
  /** How fast it turns by itself. */
  cruise?: number
}

export const models: Model[] = [
  {
    id: 'chess', name: 'Chess set', alt: 'Ebony and boxwood chess pieces in their starting position on a walnut board with a brass line', file: '/media/3d/chess.glb', poster: '/media/3d/chess.webp',
    baked: { light: '/media/3d/chess-light.webp', shadow: '/media/3d/chess-shadow.webp' }, colour: 'red', from: 0.7, height: 0.5, room: 0.86,
  },
  {
    id: 'waves', name: 'Waves', alt: 'A red lifebuoy riding on moving blue waves', file: '/media/3d/sea.glb', poster: '/media/3d/waves.webp', colour: 'yellow',
    motion: { file: '/media/3d/sea.bin', floats: { centre: [-0.18, -1.03, -0.08], reach: 7.5, lift: 0.75 } }, space: [[-18, -5.8, -18], [18, 3, 18]], from: 0.5, height: 0.5, room: 0.84, cruise: 0.1,
  },
  {
    id: 'ball', name: 'Falling ball', alt: 'A red ball bouncing down four coloured steps on a walnut base, into a dish', file: '/media/3d/ball.glb', poster: '/media/3d/ball.webp', colour: 'blue',
    motion: { again: 'Drop it again' }, space: [[-6.3, 0, -1.8], [6.8, 7, 1.8]], from: 0.42, height: 0.28, room: 0.68, cruise: 0,
  },
  {
    id: 'pillow', name: 'Pillow', alt: 'A square cushion puffed up by a cloth simulation', poster: '/media/3d/pillow.webp', colour: 'orange',
    motion: { file: '/media/3d/pillow.bin', picture: '/media/3d/pillow-face.webp', pictureOn: 'Material', stand: 1.25, again: 'Puff it up again' }, space: [[-1, -0.95, -0.4], [1, 1.2, 1.5]], from: 0.35, height: 0.2, room: 0.9, cruise: 0,
  },
  { id: 'cubes', name: 'Rubik’s cubes', alt: 'Three Rubik’s cubes on a wooden board', file: '/media/3d/cubes.glb', poster: '/media/3d/cubes.webp', colour: 'blue', from: 0.45, height: 0.42, room: 0.88 },
  {
    id: 'table', name: 'Table and chairs', alt: 'A walnut dining table set for two: white plates with gold rims, forks, knives and spoons, a vase of tulips, and two chairs with linen seats', file: '/media/3d/table.glb', poster: '/media/3d/table.webp',
    baked: { light: '/media/3d/table-light.webp', shadow: '/media/3d/table-shadow.webp' }, colour: 'green', from: 0.9, height: 0.5, room: 0.7, cruise: 0.16,
  },
  {
    id: 'house', name: 'House', alt: 'A timber-framed house at dusk on a small floating island, with lit windows, a picket fence, pine trees and smoke rising from the chimney', file: '/media/3d/house.glb', poster: '/media/3d/house.webp',
    baked: { light: '/media/3d/house-light.webp', shadow: '/media/3d/house-shadow.webp' }, smoke: [-1.32, 3.3, 2.15], colour: 'blue', from: 0.62, height: 0.36, room: 0.66, cruise: 0.16,
  },
  {
    id: 'cookies', name: 'Cookies', alt: 'Four chocolate chip cookies on a blue plate, one leaning on the others, next to a glass of milk on an oak board', file: '/media/3d/cookie.glb', poster: '/media/3d/cookie.webp',
    baked: { light: '/media/3d/cookie-light.webp', shadow: '/media/3d/cookie-shadow.webp' }, colour: 'yellow', from: 0.12, height: 0.42, room: 0.9, cruise: 0.16,
  },
]

/** My practice scenes on a loop. The same pictures, names and order as in the blender-3d-models repo. Two small ones share a column. */
export const scenes: { file: string; name: string; how: string; alt: string; big?: boolean }[] = [
  { file: 'fire-simulation', name: 'Campfire', how: 'Fire simulation', alt: 'A campfire at night: burning logs in a ring of stones, sparks rising', big: true },
  { file: 'cloth-curtain', name: 'Curtain', how: 'Cloth and wind', alt: 'A linen curtain blowing at a sunny window' },
  { file: 'falling-ball-physics', name: 'Soft ball', how: 'Soft body', alt: 'A red jelly ball squeezing between four floating blocks' },
  { file: 'ocean-waves', name: 'Ocean', how: 'Ocean modifier', alt: 'A red and white lifebuoy on a rough sea', big: true },
  { file: 'liquid-simulation', name: 'Honey', how: 'Thick liquid', alt: 'Honey pouring into a stone box and splashing over the rim' },
  { file: 'conveyor-animation', name: 'Conveyor belt', how: 'Array and Curve', alt: 'Parcels dropping onto a conveyor belt and tipping into a crate' },
  { file: 'dynamic-paint', name: 'Ball in a pool', how: 'Dynamic Paint', alt: 'A red ball falling into a small tiled pool, with ripples spreading' },
  { file: 'orbit-animation', name: 'Orbits', how: 'Keyframes', alt: 'Seven planets circling a glowing sun' },
  { file: 'water-into-mug', name: 'Water into a mug', how: 'Liquid simulation', alt: 'Water filling a glass mug on a wooden table', big: true },
  { file: 'array-modifier-cube', name: 'Coloured cubes', how: 'Array modifier', alt: 'Twenty-seven glossy cubes stacked three by three by three' },
  { file: 'road-with-trees', name: 'Autumn road', how: 'Scene layout', alt: 'A wet road between rows of red trees, with leaves in the air' },
]

export const film = {
  id: '4lvplNIqsPE',
  name: 'Night street',
  what: 'My animation. Someone alone on a bench, a street lamp, and headlights that come on.',
  poster: '/media/film.webp',
  loop: {
    what: 'Another version of the same street',
    alt: 'A street at night from above: a car’s headlights on the road and a figure on a bench under a lamp',
    poster: '/media/street.webp',
    clip: '/media/street.mp4',
  },
  burnt: {
    what: 'The same street after a car fire',
    alt: 'The street at night: a burnt-out car with smoke rising from it, and an empty bench under a lamp',
    poster: '/media/burnt.webp',
    clip: '/media/burnt.mp4',
  },
}

/** Repos that are already on the page under another name, or don't belong on it. Any other public repo with a description shows up by itself. */
export const hiddenRepos = ['Basit0012', 'basit0012.github.io', 'Portfolio', 'Basit-Portfolio', 'Capstone', 'awaaz-mat-kar', 'The-Endless-Hallway', 'BACKROOMS-GAME', 'blender-3d-models']

export type Small = Pick<Project, 'name' | 'kind' | 'what' | 'colour' | 'chart'> & { made: string; code: string }

/** The two-row path most diagrams follow: right along the top, down, and back along the bottom. */
const round: FlowChart['links'] = [['1', '2', 'r', 'l'], ['2', '3', 'r', 'l'], ['3', '4', 'b', 't'], ['4', '5', 'l', 'r'], ['5', '6', 'l', 'r']]

/** Smaller projects that have a case study too, but no card at the top of the projects page. */
export const extra: Project[] = [
  {
    slug: 'vehicle-renting-system',
    name: 'Vehicle Renting System',
    kind: 'Console app',
    what: 'Rent a car, bike or truck by the day and get a receipt. An admin side keeps the vehicle list.',
    how: 'A vehicle that was ever rented can’t be deleted, so old receipts always make sense.',
    fact: ['8', 'classes'],
    tech: ['C++'],
    colour: 'blue',
    chart: {
      height: 126,
      says: 'A customer signs in, searches by ID or type, picks a vehicle, pays for a number of days, gets a receipt, and the record is saved to a text file.',
      steps: [
        { id: '1', x: 0, y: 0, name: 'Customer', note: 'signs in' },
        { id: '2', x: 120, y: 0, name: 'Search', note: 'by ID or type', look: 'paper' },
        { id: '3', x: 240, y: 0, name: 'Vehicle', note: 'car, bike, truck' },
        { id: '4', x: 240, y: 82, name: 'Cost', note: 'days × rate', look: 'solid' },
        { id: '5', x: 120, y: 82, name: 'Receipt', note: 'on screen', look: 'paper' },
        { id: '6', x: 0, y: 82, name: 'Text file', note: 'saved', look: 'end' },
      ],
      links: round,
    },
    code: repo('Rental-Vehicle-System'),
  },
]

/** Everything with a page under /projects. */
export const cases = [...projects, ...extra]


export const more: Small[] = [
  {
    name: 'Alumni Platform',
    kind: 'Web app',
    what: 'A college community site: a feed to post in, and a directory of alumni you can search by name and year. Connections, mentoring and events are started but not finished.',
    made: 'Laravel, Tailwind CSS',
    colour: 'orange',
    chart: {
      height: 44,
      says: 'A member signs in, reads and writes in the feed, and finds alumni in the directory by name or year.',
      steps: [
        { id: '1', x: 0, y: 0, name: 'Member', note: 'signs in' },
        { id: '2', x: 120, y: 0, name: 'Feed', note: 'posts, pictures', look: 'paper' },
        { id: '3', x: 240, y: 0, name: 'Directory', note: 'name or year', look: 'end' },
      ],
      links: round.slice(0, 2),
    },
    code: repo('alumni-platform'),
  },
  {
    name: 'Backrooms Chase',
    kind: 'Game prototype',
    what: 'An early horror prototype: a maze, and a zombie that always finds a path to you.',
    made: 'Unity 6, C#',
    colour: 'green',
    chart: {
      height: 44,
      says: 'Wherever you go in the maze, a path to you is worked out every frame, and the zombie follows it.',
      steps: [
        { id: '1', x: 0, y: 0, name: 'You', note: 'in the maze' },
        { id: '2', x: 120, y: 0, name: 'Path', note: 'every frame', look: 'paper' },
        { id: '3', x: 240, y: 0, name: 'Zombie', note: 'follows it', look: 'end' },
      ],
      links: round.slice(0, 2),
    },
    code: repo('backroom-game-complete'),
  },
  {
    name: 'Data structures practice',
    kind: 'Practice',
    what: 'My LeetCode solutions, sorted by topic.',
    made: 'C++, JavaScript',
    colour: 'yellow',
    chart: {
      height: 44,
      says: 'A LeetCode problem gets a solution in C++ or JavaScript, and is filed under its topic.',
      steps: [
        { id: '1', x: 0, y: 0, name: 'Problem', note: 'from LeetCode' },
        { id: '2', x: 120, y: 0, name: 'Solution', note: 'C++ or JS', look: 'paper' },
        { id: '3', x: 240, y: 0, name: 'Topic', note: 'trees, arrays…', look: 'end' },
      ],
      links: round.slice(0, 2),
    },
    code: repo('CodeHelp-DSA'),
  },
]

export const certificates = [
  { name: 'Data Structures and Algorithms, 70 hours', by: 'CipherSchools, 2025', href: '/certificates/Cipher_Certificate.pdf' },
  { name: 'Oracle Cloud Infrastructure AI Foundations Associate', by: 'Oracle, May 2026', href: '/certificates/Basit_OCI_AI_Foundations.pdf' },
  { name: 'Oracle Data Platform Foundations Associate', by: 'Oracle, May 2026', href: '/certificates/Basit_Oracle_Data_Platform.pdf' },
  { name: 'User Experience (UX) Design Principles, one-day workshop', by: 'World Technocon at IIT Roorkee, 2025' },
  { name: 'Computer Communications Specialization', by: 'University of Colorado on Coursera, 2024' },
]

export const skills: [name: string, list: string, figure: FigureName][] = [
  ['Languages', 'C++, Python, TypeScript, JavaScript, C#, HLSL, SQL', 'terminal'],
  ['Web', 'React, Node.js, Express, Django, Socket.IO', 'app'],
  ['Data', 'PostgreSQL, MongoDB, Supabase', 'rack'],
  ['Games and 3D', 'Unity 6, Three.js, URP shaders, NavMesh AI, Blender', 'blocks'],
  ['Testing and tools', 'pytest, Vitest, Playwright, Docker, Git, GitHub Actions', 'commits'],
]
