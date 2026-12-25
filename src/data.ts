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
