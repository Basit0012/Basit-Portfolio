import type { FlowChart } from './Flow'
import type { Tech } from './icons'

export const links = {
  email: 'basitworks144@gmail.com',
  github: 'https://github.com/Basit0012',
  linkedin: 'https://www.linkedin.com/in/md-abdul-basit18/',
  x: 'https://x.com/basitxek',
  /** Put a PDF in public/ and write its path here, e.g. '/resume.pdf'. The link appears once this is set. */
  resume: '',
  youtube: 'https://www.youtube.com/@CodexBasit',
}

export const repo = (name: string) => `${links.github}/${name}`

export type Colour = 'orange' | 'yellow' | 'violet' | 'green' | 'blue'

export type Project = {
  name: string
  kind: string
  what: string
  /** What was hard about it, and how much of it is mine. */
  how: string
  colour: Colour
  chart: FlowChart
  fact: [value: string, meaning: string]
  tech: Tech[]
  live?: string
  code?: string
}

export const projects: Project[] = [
  {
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
    name: 'Hostel Allocation',
    kind: 'Web app',
    what: 'Students at my university answer questions about sleep, noise and food, see who they would live well with, and apply for a room as a group.',
    how: 'The hard part was two people wanting the same bed at the same second. The database locks the beds while it allots them, so only one gets it. I wrote most of the code, with one teammate.',
    colour: 'yellow',
    chart: {
      height: 126,
      says: 'Seven habits become a match score, matched students form a group, the database locks the beds, and the group gets its beds in one room together.',
      steps: [
        { id: 'habits', x: 0, y: 0, name: 'Seven habits', note: 'sleep, noise, food' },
        { id: 'score', x: 120, y: 0, name: 'Match score', note: 'weighted', look: 'paper' },
        { id: 'group', x: 240, y: 0, name: 'Group', note: 'agrees on a room' },
        { id: 'lock', x: 240, y: 82, name: 'Bed lock', note: 'one at a time', look: 'check' },
        { id: 'beds', x: 120, y: 82, name: 'Beds', note: 'claimed together', look: 'solid' },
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
]
