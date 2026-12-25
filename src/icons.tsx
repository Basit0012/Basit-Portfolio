import {
  siBlender, siCplusplus, siDjango, siDotnet, siExpress, siJavascript, siLangchain, siLanggraph, siLaravel,
  siMistralai, siMongodb, siNextdotjs, siNodedotjs, siPostgresql, siPython, siReact, siSocketdotio, siSupabase,
  siTailwindcss, siTypescript, siUnity,
} from 'simple-icons'

const marks = {
  Blender: siBlender, 'C++': siCplusplus, Django: siDjango, 'C#': siDotnet, Express: siExpress, JavaScript: siJavascript,
  LangChain: siLangchain, LangGraph: siLanggraph, Laravel: siLaravel, Mistral: siMistralai, MongoDB: siMongodb,
  'Next.js': siNextdotjs, 'Node.js': siNodedotjs, PostgreSQL: siPostgresql, Python: siPython, React: siReact,
  'Socket.IO': siSocketdotio, Supabase: siSupabase, 'Tailwind CSS': siTailwindcss, TypeScript: siTypescript, 'Unity 6': siUnity,
}
export type Tech = keyof typeof marks

const Glyph = ({ d, size = 18 }: { d: string; size?: number }) => (
  <svg viewBox="0 0 24 24" width={size} height={size} fill="currentColor" aria-hidden="true"><path d={d} /></svg>
)

export const TechList = ({ of }: { of: Tech[] }) => (
  <ul className="tech">{of.map((t) => <li key={t}><Glyph d={marks[t].path} size={14} />{t}</li>)}</ul>
)
