export type JourneyPhase = 'opening' | 'mounting' | 'riding' | 'arrived'

export interface WorldDefinition {
  id: number
  key: string
  title: string
  subtitle: string
  startProgress: number
  endProgress: number
  zPos: number
  color: string
}

export const ROAD_TOTAL_LENGTH = 1600

export const WORLDS: WorldDefinition[] = [
  {
    id: 0,
    key: 'beginning',
    title: 'World 0 · The Beginning',
    subtitle: 'Where every journey starts',
    startProgress: 0.0,
    endProgress: 0.07,
    zPos: 0,
    color: '#3b82f6',
  },
  {
    id: 1,
    key: 'identity',
    title: 'World 1 · Identity & Purpose',
    subtitle: 'Software Developer · AI & Full-Stack',
    startProgress: 0.07,
    endProgress: 0.18,
    zPos: -170,
    color: '#60a5fa',
  },
  {
    id: 2,
    key: 'education',
    title: 'World 2 · Leadership & Foundations',
    subtitle: 'Dev Track Club · REVA University',
    startProgress: 0.18,
    endProgress: 0.31,
    zPos: -360,
    color: '#38bdf8',
  },
  {
    id: 3,
    key: 'internships',
    title: 'World 3 · Industry Experience',
    subtitle: 'Zyvora Innovations · Specular Graphics · Dev Track',
    startProgress: 0.31,
    endProgress: 0.47,
    zPos: -610,
    color: '#818cf8',
  },
  {
    id: 4,
    key: 'projects',
    title: 'World 4 · Project Universe',
    subtitle: 'Rapid Chat (RAG + WebRTC) · Tour De India',
    startProgress: 0.47,
    endProgress: 0.64,
    zPos: -870,
    color: '#c084fc',
  },
  {
    id: 5,
    key: 'achievements',
    title: 'World 5 · Impact & Competitions',
    subtitle: '35% Faster APIs · 40% Faster UI · Hackathon Wins',
    startProgress: 0.64,
    endProgress: 0.77,
    zPos: -1130,
    color: '#a855f7',
  },
  {
    id: 6,
    key: 'skills',
    title: 'World 6 · Skills & Architecture',
    subtitle: 'React, Next.js, Node.js, Redis, Docker & AWS',
    startProgress: 0.77,
    endProgress: 0.88,
    zPos: -1330,
    color: '#34d399',
  },
  {
    id: 7,
    key: 'certifications',
    title: 'World 7 · Certifications Observatory',
    subtitle: 'AWS S3, MongoDB, Full-Stack & Competitions',
    startProgress: 0.88,
    endProgress: 0.95,
    zPos: -1480,
    color: '#f472b6',
  },
  {
    id: 8,
    key: 'contact',
    title: 'World 8 · Final Horizon',
    subtitle: 'Connect with Rohith · Bangalore, India',
    startProgress: 0.95,
    endProgress: 1.0,
    zPos: -1600,
    color: '#60a5fa',
  },
]
