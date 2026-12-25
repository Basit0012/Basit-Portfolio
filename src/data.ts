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
]
