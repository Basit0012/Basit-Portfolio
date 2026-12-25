import { Branches, Cabinet, Exploded, Terminal, Turntable } from '@lucasmarkes/hairline/react'

// Hairline by Lucas Marques, MIT: https://github.com/lucasmarkes/hairline
const figures = { terminal: Terminal, app: Exploded, rack: Cabinet, blocks: Turntable, commits: Branches }
export type FigureName = keyof typeof figures

export default function Figure({ of }: { of: FigureName }) {
  const Drawing = figures[of]
  return <Drawing intensity={0.7} />
}
