import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Play, Pause, Sparkles, Award, Briefcase, GraduationCap, Code2, ShieldCheck, RotateCcw } from 'lucide-react'
import HeroImg from '@/assets/images/hero.png'

interface TimelineSlide {
  id: string
  phrase: string
  elaborationTitle: string
  elaborationBadge: string
  highlights: string[]
  icon: any
}

const TIMELINE_SLIDES: TimelineSlide[] = [
  {
    id: 'intro',
    phrase: "Hi, I'm Rohith.",
    elaborationTitle: 'Rohith · Software Developer',
    elaborationBadge: 'BANGALORE · FULL-STACK & AI',
    highlights: [
      'Builds AI-powered & full-stack apps with React, Next.js & Node.js',
      'Develops LLM + RAG pipelines with semantic retrieval & WebRTC',
      'Architects scalable backends using Redis, Docker & Socket.io',
    ],
    icon: Code2,
  },
  {
    id: 'internships',
    phrase: 'Engineering production full-stack systems.',
    elaborationTitle: 'Industry Experience & Leadership',
    elaborationBadge: 'ZYVORA · SPECULAR · DEV TRACK',
    highlights: [
      'Zyvora Innovations: Node.js/Express backend & React full-stack workflows',
      'Specular Graphics: Cut API latency 35%, UI load 40%, fixed 12+ issues',
      'Dev Track Club Lead: 2nd rank in track & mentored junior developers',
    ],
    icon: Briefcase,
  },
  {
    id: 'projects',
    phrase: 'Building real-time AI & web platforms.',
    elaborationTitle: 'Rapid Chat & Tour De India',
    elaborationBadge: 'RAG · WEBRTC · REDIS · NEXT.JS',
    highlights: [
      'Rapid Chat: 20+ concurrent WebRTC users, RAG & 45% faster API via Redis',
      'Tour De India: Next.js, Lama AI, Botpress & Firebase travel assistant',
      'Focused on measurable latency gains and clean user experience',
    ],
    icon: Sparkles,
  },
  {
    id: 'certs',
    phrase: 'Continuous learning & competitive coding.',
    elaborationTitle: 'Certifications & Competitions',
    elaborationBadge: 'AWS S3 · MONGODB · REVA · GCEM',
    highlights: [
      'AWS S3 Basics (Coursera) & MongoDB Certification',
      'Full Stack Internship Certification & Technical Symposiums',
      'REVA Coding/Problem Solving & GCEM Algo Rhythm Competitions',
    ],
    icon: ShieldCheck,
  },
]

const RESUME_CHAPTERS = [
  {
    id: 'intro',
    title: 'Profile & Focus',
    icon: Code2,
    badge: 'FULL-STACK & AI',
    summary: 'Software Developer building AI-integrated and full-stack applications with React, Node.js, REST APIs, Redis, Docker, and Socket.io.',
    details: [
      'Location: Bangalore, India',
      'Focus: RAG/LLMs, real-time collaboration (WebRTC/Socket.io), scalable APIs',
      'Stack: React, Next.js, TypeScript, Node.js, Express, MongoDB, PostgreSQL',
    ],
  },
  {
    id: 'internships',
    title: 'Experience & Lead',
    icon: Briefcase,
    badge: '35% / 40% IMPACT',
    summary: 'Hands-on backend and frontend engineering across internships and university technical leadership.',
    details: [
      'Zyvora Innovations (Jul 2026 – Present): Node.js/Express & React full-stack workflows',
      'Specular Graphics (Dec 2025 – Jan 2026): 35% faster APIs, 40% faster loads, 12+ fixes',
      'Dev Track Club, REVA University (2024): Team Lead, 2nd rank in track',
    ],
  },
  {
    id: 'projects',
    title: 'Featured Projects',
    icon: Sparkles,
    badge: 'RAPID CHAT & TOUR DE INDIA',
    summary: 'Real-time AI collaboration and intelligent travel platforms shipped to production.',
    details: [
      'Rapid Chat: RAG, LLMs, WebRTC (20+ users), Docker & Redis (-45% API latency)',
      'Tour De India: Next.js, Tailwind CSS, Lama AI, Botpress & Firebase',
    ],
  },
  {
    id: 'certs',
    title: 'Certs & Awards',
    icon: Award,
    badge: '8 CREDENTIALS',
    summary: 'Verified cloud/database certifications and competitive programming accolades.',
    details: [
      'AWS S3 Basics (Coursera) & MongoDB Certification',
      'Algo Rhythm (GCEM) & Coding/Problem Solving Competitions (REVA)',
      'Full Stack Internship Cert, Design Competition & Gopalan Symposium',
    ],
  },
  {
    id: 'leadership',
    title: 'Academic & Club',
    icon: GraduationCap,
    badge: 'REVA DEV TRACK',
    summary: 'Led engineering sprints, code reviews, and mentorship in university tech communities.',
    details: [
      'Mentored junior developers in React component architecture & Git workflows',
      'Secured 2nd rank in track & 3rd place among club developers',
    ],
  },
]

export default function VideoElaboratedPresenter({
  onExploreFullPortfolio,
}: {
  onExploreFullPortfolio?: () => void
}) {
  const [slideIndex, setSlideIndex] = useState(0)
  const [isPlaying, setIsPlaying] = useState(true)
  const [activeChapterIndex, setActiveChapterIndex] = useState(0)
  const [showChapterDrawer, setShowChapterDrawer] = useState(false)

  useEffect(() => {
    if (!isPlaying) return undefined
    const timer = setInterval(() => {
      setSlideIndex((prev) => (prev + 1) % TIMELINE_SLIDES.length)
    }, 3600)
    return () => clearInterval(timer)
  }, [isPlaying])

  const activeSyncedPhrase = TIMELINE_SLIDES[slideIndex]
  const activeChapter = RESUME_CHAPTERS[activeChapterIndex]
  const progressPct = ((slideIndex + 1) / TIMELINE_SLIDES.length) * 100

  const selectChapter = (index: number) => {
    setActiveChapterIndex(index)
    setShowChapterDrawer(true)
  }

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: 12,
        width: '100%',
        maxWidth: 560,
      }}
    >
      {/* Top Status Header */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          background: 'rgba(15, 23, 42, 0.75)',
          padding: '8px 14px',
          borderRadius: 12,
          border: '1px solid rgba(56, 189, 248, 0.25)',
          backdropFilter: 'blur(16px)',
          flexWrap: 'wrap',
          gap: 6,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
          <span
            style={{
              width: 7,
              height: 7,
              borderRadius: '50%',
              background: '#34d399',
              boxShadow: '0 0 8px #34d399',
              animation: 'cursor-blink 1.4s ease-in-out infinite',
            }}
          />
          <span style={{ fontSize: 11.5, color: '#ffffff', fontWeight: 700, letterSpacing: '0.04em', fontFamily: '"Space Grotesk", sans-serif' }}>
            Rohith · Interactive Showcase
          </span>
        </div>

        <span style={{ fontSize: 9.5, color: '#38bdf8', fontWeight: 700, letterSpacing: '0.08em', fontFamily: '"Space Grotesk", sans-serif' }}>
          {isPlaying ? 'AUTO REEL ACTIVE' : 'PAUSED'}
        </span>
      </div>

      {/* Main Visual Stage */}
      <div
        style={{
          position: 'relative',
          width: '100%',
          aspectRatio: '16/9',
          borderRadius: 16,
          overflow: 'hidden',
          background: 'radial-gradient(circle at 30% 30%, #0f172a 0%, #020617 75%)',
          border: '1.5px solid rgba(56, 189, 248, 0.35)',
          boxShadow: '0 20px 50px rgba(0,0,0,0.65), 0 0 35px rgba(56, 189, 248, 0.15)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '20px 22px',
          gap: 16,
        }}
      >
        {/* Ambient grid */}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            backgroundImage:
              'linear-gradient(rgba(56,189,248,0.06) 1px, transparent 1px), linear-gradient(90deg, rgba(56,189,248,0.06) 1px, transparent 1px)',
            backgroundSize: '28px 28px',
            pointerEvents: 'none',
          }}
        />

        {/* Left: Code & Intro */}
        <div style={{ position: 'relative', zIndex: 5, flex: 1, minWidth: 0 }}>
          <div style={{ fontFamily: '"Space Mono", monospace', fontSize: 10, color: '#34d399', marginBottom: 6 }}>
            {'// profile.about.js'}
          </div>
          <div
            style={{
              fontFamily: '"Space Grotesk", sans-serif',
              fontSize: 'clamp(16px, 2vw, 22px)',
              fontWeight: 800,
              color: '#ffffff',
              lineHeight: 1.2,
              marginBottom: 8,
            }}
          >
            {activeSyncedPhrase.phrase}
          </div>
          <div
            style={{
              fontFamily: '"Space Mono", monospace',
              fontSize: 10.5,
              color: '#94a3b8',
              lineHeight: 1.5,
            }}
          >
            const stack = [&apos;React&apos;, &apos;Node.js&apos;, &apos;RAG&apos;, &apos;Redis&apos;, &apos;Docker&apos;];
          </div>
        </div>

        {/* Right: Hero Avatar */}
        <motion.div
          animate={{ y: [0, -5, 0] }}
          transition={{ duration: 3.5, repeat: Infinity, ease: 'easeInOut' }}
          style={{
            position: 'relative',
            zIndex: 5,
            width: 'clamp(96px, 16vw, 136px)',
            height: 'clamp(96px, 16vw, 136px)',
            flexShrink: 0,
            borderRadius: 18,
            background: 'rgba(15, 23, 42, 0.75)',
            border: '1px solid rgba(52, 211, 153, 0.35)',
            padding: 8,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 0 30px rgba(56, 189, 248, 0.2)',
          }}
        >
          <img
            src={HeroImg}
            alt="Rohith developer illustration"
            style={{ width: '100%', height: '100%', objectFit: 'contain' }}
          />
        </motion.div>

        {/* Live Synchronized Badge Top-Left */}
        <div
          style={{
            position: 'absolute',
            top: 10,
            left: 10,
            display: 'flex',
            alignItems: 'center',
            gap: 6,
            background: 'rgba(10, 15, 29, 0.85)',
            border: '1px solid rgba(56, 189, 248, 0.4)',
            borderRadius: 20,
            padding: '3px 10px',
            backdropFilter: 'blur(8px)',
            zIndex: 10,
          }}
        >
          <span style={{ fontSize: 9.5, color: '#38bdf8', fontWeight: 700, letterSpacing: '0.06em' }}>
            {activeSyncedPhrase.elaborationBadge}
          </span>
        </div>

        {/* Bottom Controls */}
        <div
          style={{
            position: 'absolute',
            bottom: 0,
            left: 0,
            right: 0,
            padding: '8px 12px',
            background: 'linear-gradient(to top, rgba(2,6,23,0.95) 0%, rgba(2,6,23,0.5) 75%, transparent 100%)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            zIndex: 10,
          }}
        >
          <div
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              height: 3,
              background: 'rgba(255,255,255,0.16)',
            }}
          >
            <div
              style={{
                height: '100%',
                width: `${progressPct}%`,
                background: 'linear-gradient(90deg, #34d399, #38bdf8, #818cf8)',
                transition: 'width 0.3s ease',
              }}
            />
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <button
              onClick={() => setIsPlaying((p) => !p)}
              aria-label={isPlaying ? 'Pause showcase' : 'Play showcase'}
              style={{
                minWidth: 32,
                minHeight: 32,
                borderRadius: '50%',
                background: 'rgba(255,255,255,0.14)',
                border: '1px solid rgba(255,255,255,0.28)',
                color: '#fff',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
              }}
            >
              {isPlaying ? <Pause size={13} /> : <Play size={13} />}
            </button>

            <button
              onClick={() => setSlideIndex(0)}
              aria-label="Restart showcase"
              style={{
                minWidth: 30,
                minHeight: 30,
                borderRadius: '50%',
                background: 'rgba(255,255,255,0.1)',
                border: '1px solid rgba(255,255,255,0.2)',
                color: '#fff',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
              }}
            >
              <RotateCcw size={12} />
            </button>
          </div>

          <div style={{ display: 'flex', gap: 5 }}>
            {TIMELINE_SLIDES.map((s, idx) => (
              <button
                key={s.id}
                onClick={() => setSlideIndex(idx)}
                aria-label={`Slide ${idx + 1}`}
                style={{
                  width: slideIndex === idx ? 18 : 7,
                  height: 7,
                  borderRadius: 99,
                  border: 'none',
                  background: slideIndex === idx ? '#38bdf8' : 'rgba(255,255,255,0.28)',
                  cursor: 'pointer',
                  transition: 'all 0.2s',
                }}
              />
            ))}
          </div>
        </div>
      </div>

      {/* Synchronized Elaboration Card */}
      <AnimatePresence mode="wait">
        <motion.div
          key={activeSyncedPhrase.id}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
          transition={{ duration: 0.2 }}
          style={{
            background: 'rgba(15, 23, 42, 0.85)',
            border: '1px solid rgba(56, 189, 248, 0.25)',
            borderRadius: 14,
            padding: '12px 16px',
            backdropFilter: 'blur(20px)',
            display: 'flex',
            flexDirection: 'column',
            gap: 8,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
              <span
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  width: 24,
                  height: 24,
                  borderRadius: 6,
                  background: 'rgba(56, 189, 248, 0.15)',
                  color: '#38bdf8',
                }}
              >
                <activeSyncedPhrase.icon size={13} />
              </span>
              <span style={{ fontFamily: '"Space Grotesk", sans-serif', fontWeight: 700, fontSize: 12.5, color: '#fff' }}>
                {activeSyncedPhrase.elaborationTitle}
              </span>
            </div>
            <span style={{ fontSize: 9.5, color: '#94a3b8', fontFamily: '"Space Grotesk", sans-serif' }}>
              Slide {slideIndex + 1} / {TIMELINE_SLIDES.length}
            </span>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
            {activeSyncedPhrase.highlights.map((h, i) => (
              <div
                key={i}
                style={{
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: 6,
                  fontSize: 11.5,
                  color: 'rgba(255,255,255,0.85)',
                  fontFamily: '"Space Grotesk", sans-serif',
                  lineHeight: 1.4,
                }}
              >
                <span style={{ color: '#38bdf8', marginTop: 1 }}>•</span>
                <span>{h}</span>
              </div>
            ))}
          </div>
        </motion.div>
      </AnimatePresence>

      {/* Chapter Pills */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span style={{ fontSize: 10, color: '#94a3b8', fontFamily: '"Space Grotesk", sans-serif', textTransform: 'uppercase', letterSpacing: '0.08em', fontWeight: 700 }}>
            Explore Portfolio Chapters
          </span>
          <span style={{ fontSize: 9.5, color: '#38bdf8' }}>Click to expand</span>
        </div>

        <div style={{ display: 'flex', gap: 6, overflowX: 'auto', paddingBottom: 2, WebkitOverflowScrolling: 'touch' }}>
          {RESUME_CHAPTERS.map((ch, idx) => (
            <button
              key={ch.id}
              onClick={() => selectChapter(idx)}
              style={{
                flexShrink: 0,
                display: 'flex',
                alignItems: 'center',
                gap: 5,
                padding: '7px 12px',
                borderRadius: 8,
                background: activeChapterIndex === idx && showChapterDrawer
                  ? 'rgba(56, 189, 248, 0.22)'
                  : 'rgba(255,255,255,0.05)',
                border: activeChapterIndex === idx && showChapterDrawer
                  ? '1px solid #38bdf8'
                  : '1px solid rgba(255,255,255,0.1)',
                color: activeChapterIndex === idx && showChapterDrawer ? '#38bdf8' : 'rgba(255,255,255,0.7)',
                fontSize: 11,
                fontFamily: '"Space Grotesk", sans-serif',
                fontWeight: 600,
                cursor: 'pointer',
                transition: 'all 0.2s',
              }}
            >
              <ch.icon size={12} />
              {ch.title}
            </button>
          ))}
        </div>
      </div>

      {/* Chapter Drawer */}
      <AnimatePresence>
        {showChapterDrawer && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            style={{
              background: 'rgba(10, 15, 30, 0.95)',
              border: '1px solid rgba(56, 189, 248, 0.35)',
              borderRadius: 14,
              padding: '14px 18px',
              backdropFilter: 'blur(24px)',
              overflow: 'hidden',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
                <span style={{ color: '#38bdf8', fontWeight: 700, fontSize: 13, fontFamily: '"Space Grotesk", sans-serif' }}>
                  {activeChapter.title}
                </span>
                <span
                  style={{
                    padding: '2px 7px',
                    borderRadius: 12,
                    background: 'rgba(56, 189, 248, 0.15)',
                    color: '#38bdf8',
                    fontSize: 9.5,
                    fontWeight: 700,
                  }}
                >
                  {activeChapter.badge}
                </span>
              </div>
              <button
                onClick={() => setShowChapterDrawer(false)}
                style={{
                  background: 'none',
                  border: 'none',
                  color: 'rgba(255,255,255,0.5)',
                  cursor: 'pointer',
                  fontSize: 12,
                }}
              >
                ✕ Close
              </button>
            </div>

            <p style={{ fontSize: 12, color: 'rgba(255,255,255,0.8)', margin: '0 0 10px', lineHeight: 1.45, fontFamily: '"Space Grotesk", sans-serif' }}>
              {activeChapter.summary}
            </p>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
              {activeChapter.details.map((d, i) => (
                <div key={i} style={{ fontSize: 11.5, color: '#cbd5e1', display: 'flex', gap: 6, lineHeight: 1.4 }}>
                  <span style={{ color: '#38bdf8' }}>✓</span>
                  <span>{d}</span>
                </div>
              ))}
            </div>

            {onExploreFullPortfolio && (
              <button
                onClick={onExploreFullPortfolio}
                style={{
                  marginTop: 10,
                  width: '100%',
                  padding: '7px 12px',
                  borderRadius: 8,
                  border: '1px solid rgba(56, 189, 248, 0.35)',
                  background: 'rgba(56, 189, 248, 0.1)',
                  color: '#38bdf8',
                  fontSize: 11,
                  fontWeight: 600,
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 6,
                }}
              >
                <span>Open Full Portfolio</span>
                <span>→</span>
              </button>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
