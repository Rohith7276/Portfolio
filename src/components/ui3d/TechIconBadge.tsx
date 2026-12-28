import {
  SiReact,
  SiNextdotjs,
  SiNodedotjs,
  SiExpress,
  SiMongodb,
  SiRedis,
  SiDocker,
  SiTypescript,
  SiJavascript,
  SiCplusplus,
  SiPython,
  SiC,
  SiTailwindcss,
  SiGreensock,
  SiThreedotjs,
  SiHtml5,
  SiCss3,
  SiPostgresql,
  SiMysql,
  SiFirebase,
  SiGit,
  SiLinux,
  SiVercel,
  SiVite,
  SiSocketdotio,
  SiWebrtc,
  SiMeta,
} from 'react-icons/si'
import { FaAws } from 'react-icons/fa'
import { Bot, Braces, Code2, Sparkles } from 'lucide-react'

interface TechIconEntry {
  render: (size: number) => JSX.Element
  bg: string
  border: string
}

const TECH_ICON_MAP: Record<string, TechIconEntry> = {
  React: {
    render: (size) => <SiReact size={size} color="#61DAFB" />,
    bg: 'rgba(97, 218, 251, 0.1)',
    border: 'rgba(97, 218, 251, 0.28)',
  },
  'Next.js': {
    render: (size) => <SiNextdotjs size={size} color="#ffffff" />,
    bg: 'rgba(255, 255, 255, 0.08)',
    border: 'rgba(255, 255, 255, 0.24)',
  },
  'Node.js': {
    render: (size) => <SiNodedotjs size={size} color="#5FA04E" />,
    bg: 'rgba(95, 160, 78, 0.12)',
    border: 'rgba(95, 160, 78, 0.3)',
  },
  Express: {
    render: (size) => <SiExpress size={size} color="#e2e8f0" />,
    bg: 'rgba(226, 232, 240, 0.09)',
    border: 'rgba(226, 232, 240, 0.22)',
  },
  'Express.js': {
    render: (size) => <SiExpress size={size} color="#e2e8f0" />,
    bg: 'rgba(226, 232, 240, 0.09)',
    border: 'rgba(226, 232, 240, 0.22)',
  },
  MongoDB: {
    render: (size) => <SiMongodb size={size} color="#47A248" />,
    bg: 'rgba(71, 162, 72, 0.12)',
    border: 'rgba(71, 162, 72, 0.3)',
  },
  Redis: {
    render: (size) => <SiRedis size={size} color="#FF4438" />,
    bg: 'rgba(255, 68, 56, 0.12)',
    border: 'rgba(255, 68, 56, 0.3)',
  },
  Docker: {
    render: (size) => <SiDocker size={size} color="#2496ED" />,
    bg: 'rgba(36, 150, 237, 0.12)',
    border: 'rgba(36, 150, 237, 0.3)',
  },
  AWS: {
    render: (size) => <FaAws size={size} color="#FF9900" />,
    bg: 'rgba(255, 153, 0, 0.12)',
    border: 'rgba(255, 153, 0, 0.3)',
  },
  TypeScript: {
    render: (size) => <SiTypescript size={size} color="#3178C6" />,
    bg: 'rgba(49, 120, 198, 0.14)',
    border: 'rgba(49, 120, 198, 0.34)',
  },
  JavaScript: {
    render: (size) => <SiJavascript size={size} color="#F7DF1E" />,
    bg: 'rgba(247, 223, 30, 0.12)',
    border: 'rgba(247, 223, 30, 0.3)',
  },
  'C++': {
    render: (size) => <SiCplusplus size={size} color="#38bdf8" />,
    bg: 'rgba(56, 189, 248, 0.12)',
    border: 'rgba(56, 189, 248, 0.3)',
  },
  Python: {
    render: (size) => <SiPython size={size} color="#3776AB" />,
    bg: 'rgba(55, 118, 171, 0.14)',
    border: 'rgba(55, 118, 171, 0.34)',
  },
  C: {
    render: (size) => <SiC size={size} color="#A8B9CC" />,
    bg: 'rgba(168, 185, 204, 0.12)',
    border: 'rgba(168, 185, 204, 0.28)',
  },
  'Tailwind CSS': {
    render: (size) => <SiTailwindcss size={size} color="#38B2AC" />,
    bg: 'rgba(56, 178, 172, 0.12)',
    border: 'rgba(56, 178, 172, 0.3)',
  },
  GSAP: {
    render: (size) => <SiGreensock size={size} color="#88CE02" />,
    bg: 'rgba(136, 206, 2, 0.12)',
    border: 'rgba(136, 206, 2, 0.3)',
  },
  'Three.js': {
    render: (size) => <SiThreedotjs size={size} color="#ffffff" />,
    bg: 'rgba(255, 255, 255, 0.08)',
    border: 'rgba(255, 255, 255, 0.24)',
  },
  HTML5: {
    render: (size) => <SiHtml5 size={size} color="#E34F26" />,
    bg: 'rgba(227, 79, 38, 0.12)',
    border: 'rgba(227, 79, 38, 0.3)',
  },
  CSS3: {
    render: (size) => <SiCss3 size={size} color="#1572B6" />,
    bg: 'rgba(21, 114, 182, 0.14)',
    border: 'rgba(21, 114, 182, 0.34)',
  },
  PostgreSQL: {
    render: (size) => <SiPostgresql size={size} color="#4169E1" />,
    bg: 'rgba(65, 105, 225, 0.14)',
    border: 'rgba(65, 105, 225, 0.34)',
  },
  MySQL: {
    render: (size) => <SiMysql size={size} color="#4479A1" />,
    bg: 'rgba(68, 121, 161, 0.14)',
    border: 'rgba(68, 121, 161, 0.34)',
  },
  Firebase: {
    render: (size) => <SiFirebase size={size} color="#FFCA28" />,
    bg: 'rgba(255, 202, 40, 0.12)',
    border: 'rgba(255, 202, 40, 0.3)',
  },
  Git: {
    render: (size) => <SiGit size={size} color="#F05032" />,
    bg: 'rgba(240, 80, 50, 0.12)',
    border: 'rgba(240, 80, 50, 0.3)',
  },
  Linux: {
    render: (size) => <SiLinux size={size} color="#FCC624" />,
    bg: 'rgba(252, 198, 36, 0.12)',
    border: 'rgba(252, 198, 36, 0.3)',
  },
  Vercel: {
    render: (size) => <SiVercel size={size} color="#ffffff" />,
    bg: 'rgba(255, 255, 255, 0.08)',
    border: 'rgba(255, 255, 255, 0.24)',
  },
  Vite: {
    render: (size) => <SiVite size={size} color="#646CFF" />,
    bg: 'rgba(100, 108, 255, 0.14)',
    border: 'rgba(100, 108, 255, 0.34)',
  },
  'Socket.io': {
    render: (size) => <SiSocketdotio size={size} color="#ffffff" />,
    bg: 'rgba(255, 255, 255, 0.08)',
    border: 'rgba(255, 255, 255, 0.24)',
  },
  WebRTC: {
    render: (size) => <SiWebrtc size={size} color="#38bdf8" />,
    bg: 'rgba(56, 189, 248, 0.12)',
    border: 'rgba(56, 189, 248, 0.3)',
  },
  'REST APIs': {
    render: (size) => <Braces size={size} color="#38bdf8" />,
    bg: 'rgba(56, 189, 248, 0.12)',
    border: 'rgba(56, 189, 248, 0.3)',
  },
  'Lama AI': {
    render: (size) => <SiMeta size={size} color="#60a5fa" />,
    bg: 'rgba(96, 165, 250, 0.12)',
    border: 'rgba(96, 165, 250, 0.3)',
  },
  Botpress: {
    render: (size) => <Bot size={size} color="#a78bfa" />,
    bg: 'rgba(167, 139, 250, 0.12)',
    border: 'rgba(167, 139, 250, 0.3)',
  },
  'RAG / LLMs': {
    render: (size) => <Sparkles size={size} color="#c084fc" />,
    bg: 'rgba(192, 132, 252, 0.12)',
    border: 'rgba(192, 132, 252, 0.3)',
  },
}

/**
 * Icon-only tech stack badge (hides text name, exposes accessible label/tooltip).
 */
export default function TechIconBadge({
  name,
  size = 16,
  boxSize = 32,
}: {
  name: string
  size?: number
  boxSize?: number
}) {
  const entry = TECH_ICON_MAP[name]
  const bg = entry?.bg ?? 'rgba(56, 189, 248, 0.1)'
  const border = entry?.border ?? 'rgba(56, 189, 248, 0.25)'

  return (
    <span
      title={name}
      aria-label={name}
      style={{
        width: boxSize,
        height: boxSize,
        borderRadius: 9,
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: bg,
        border: `1px solid ${border}`,
        flexShrink: 0,
      }}
    >
      {entry ? entry.render(size) : <Code2 size={size} color="#38bdf8" />}
    </span>
  )
}
