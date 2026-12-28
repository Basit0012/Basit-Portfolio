import {
  siBlender, siCplusplus, siDjango, siDotnet, siExpress, siGithub, siJavascript, siLangchain, siLanggraph, siLaravel,
  siMistralai, siMongodb, siNextdotjs, siNodedotjs, siPostgresql, siPython, siReact, siSass, siSocketdotio, siSupabase,
  siTailwindcss, siThreedotjs, siTypescript, siUnity, siVite,
} from 'simple-icons'

const marks = {
  Blender: siBlender, 'C++': siCplusplus, Django: siDjango, 'C#': siDotnet, Express: siExpress, JavaScript: siJavascript,
  LangChain: siLangchain, LangGraph: siLanggraph, Laravel: siLaravel, Mistral: siMistralai, MongoDB: siMongodb,
  'Next.js': siNextdotjs, 'Node.js': siNodedotjs, PostgreSQL: siPostgresql, Python: siPython, React: siReact,
  Sass: siSass, 'Socket.IO': siSocketdotio, Supabase: siSupabase, 'Tailwind CSS': siTailwindcss, 'Three.js': siThreedotjs, TypeScript: siTypescript, 'Unity 6': siUnity, Vite: siVite,
}
export type Tech = keyof typeof marks

const Glyph = ({ d, size = 18 }: { d: string; size?: number }) => (
  <svg viewBox="0 0 24 24" width={size} height={size} fill="currentColor" aria-hidden="true"><path d={d} /></svg>
)

export const TechList = ({ of }: { of: Tech[] }) => (
  <ul className="tech">{of.map((t) => <li key={t}><Glyph d={marks[t].path} size={14} />{t}</li>)}</ul>
)

export const ToolList = ({ of }: { of: Tech[] }) => (
  <ul>{of.map((t) => <li key={t}><Glyph d={marks[t].path} size={40} />{t}</li>)}</ul>
)

export const GithubIcon = () => <Glyph d={siGithub.path} />

const Line = ({ children }: { children: React.ReactNode }) => (
  <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{children}</svg>
)
export const LinkedinIcon = () => <Line><rect x="3" y="3" width="18" height="18" rx="3" /><path d="M8 11v5M8 8v.01M12 16v-5M16 16v-3a2 2 0 0 0-4 0" /></Line>
export const XIcon = () => <Line><path d="M4 4h4.300L20 20h-4.300ZM19.300 4l-6.600 7.300M4.700 20l6.700-7.400" /></Line>
export const MailIcon = () => <Line><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m3 7 9 6 9-6" /></Line>
export const CallIcon = () => <Line><rect x="3" y="5" width="18" height="16" rx="3" /><path d="M3 10h18M8 3v4M16 3v4M9 15.500l2 2 4-4" /></Line>
export const YoutubeIcon = () => <Line><rect x="3" y="5" width="18" height="14" rx="4" /><path d="m10.500 9.500 4 2.500-4 2.500Z" /></Line>
export const FileIcon = () => <Line><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8ZM14 3v5h5M9 13h6M9 17h6" /></Line>
export const MoonIcon = () => <Line><path d="M20 14.500A8.500 8.500 0 0 1 9.500 4 8.500 8.500 0 1 0 20 14.500Z" /></Line>
export const SunIcon = () => <Line><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M4.900 4.900l1.400 1.400M17.700 17.700l1.400 1.400M2 12h2M20 12h2M4.900 19.100l1.400-1.400M17.700 6.300l1.400-1.400" /></Line>
export const PlayIcon = () => <Glyph d="M7 4.500v15l12-7.500Z" size={16} />
export const SoundOnIcon = () => <Line><path d="M4 9.500v5h3.500L12 18.500v-13L7.500 9.500ZM15.500 9a4.200 4.200 0 0 1 0 6M18 6.500a7.800 7.800 0 0 1 0 11" /></Line>
export const SoundOffIcon = () => <Line><path d="M4 9.500v5h3.500L12 18.500v-13L7.500 9.500ZM16 9.500l5 5M21 9.500l-5 5" /></Line>
