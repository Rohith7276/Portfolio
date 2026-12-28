export interface ProjectData {
  title: string
  subtitle: string
  period: string
  tech: string[]
  points: string[]
  link: string
  liveLink?: string
  linkText: string
  badge: string
}

export interface InternshipData {
  company: string
  role: string
  period: string
  location: string
  highlights: string[]
  badge: string
}

export interface AchievementData {
  title: string
  subtitle: string
  metric: string
  description: string
}

export const RESUME_DATA = {
  name: 'Rohith',
  fullName: 'Rohith H P',
  role: 'Software Developer · Full-Stack & AI Engineer',
  tagline: 'A glimpse into my professional journey.',
  bio: 'Software Developer experienced in building AI-powered and full-stack applications using React, Node.js, and REST APIs. Developed LLM-integrated solutions with Retrieval-Augmented Generation (RAG), semantic retrieval, and scalable backend systems with Redis, Docker, and Socket.io.',

  education: {
    institution: 'REVA University & Engineering Journey',
    degree: 'Computer Science & Full-Stack Software Engineering',
    period: '2024 – Present',
    highlight: 'Dev Track Club Lead · 2nd Rank in Track',
    location: 'Bengaluru, India',
    focus: 'AI/RAG Systems, Distributed Backends, Data Structures, Cloud & Full-Stack Web Engineering',
  },

  internships: [
    {
      company: 'Zyvora Innovations',
      role: 'Full Stack Developer Intern',
      period: 'Jul 2026 – Present',
      location: 'Bengaluru, Karnataka',
      badge: 'ACTIVE ROLE · FULL-STACK & APIs',
      highlights: [
        'Built and developed a Node.js/Express backend application for team coordination, designing APIs and core server-side workflows.',
        'Owned full-stack feature development across React.js, Node.js, and Express.js, connecting frontend components with REST services.',
        'Delivered production-ready features through API integration, debugging, and cross-functional engineering collaboration.',
      ],
    },
    {
      company: 'Specular Graphics Private Limited',
      role: 'Full Stack Developer Intern',
      period: 'Dec 2025 – Jan 2026',
      location: 'Bengaluru, Karnataka',
      badge: '35% FASTER APIs · 40% FASTER UI',
      highlights: [
        'Optimized backend API performance by reducing average response time by 35% and resolved 12+ production issues in Node.js/Express.',
        'Built a responsive production frontend using React, GSAP, and Tailwind CSS, achieving 40% faster load times and +25% engagement.',
        'Accelerated deployment cycles by 30% for an internal client-facing platform with 95%+ positive stakeholder feedback.',
      ],
    },
    {
      company: 'Dev Track Club, REVA University',
      role: 'Team Lead',
      period: '2024',
      location: 'Bengaluru, Karnataka',
      badge: '2ND RANK IN TRACK · MENTORSHIP',
      highlights: [
        'Led a team of developers to secure 2nd rank in the track and 3rd place among club developers building creative web apps.',
        'Mentored junior members in modern React workflows, component architecture, and Git collaboration.',
        'Orchestrated project roadmaps, code quality reviews, and technical milestones for timely delivery.',
      ],
    },
  ] as InternshipData[],

  projects: [
    {
      title: 'Rapid Chat',
      subtitle: 'Real-Time AI Collaboration, RAG & WebRTC Platform',
      period: 'Featured Flagship',
      badge: 'RAG · WEBRTC · REDIS · DOCKER',
      tech: ['React', 'Node.js', 'Express', 'MongoDB', 'Redis', 'Docker', 'WebRTC'],
      points: [
        'Integrated RAG, LLMs, vector embeddings, and WebRTC supporting 20+ concurrent users in video calls and synchronized streaming.',
        'Architected Redis cache-aside caching with Dockerized Node.js/Express services, reducing API response time by 45% and minimizing redundant LLM inference.',
      ],
      link: 'https://github.com/Rohith7276/RapidChat',
      liveLink: 'https://rapid-chat-five.vercel.app/',
      linkText: 'GitHub Code',
    },
    {
      title: 'Tour De India',
      subtitle: 'AI-Powered Cultural Exploration & Travel Assistant',
      period: 'AI & Web Platform',
      badge: 'NEXT.JS · LAMA AI · BOTPRESS',
      tech: ['Next.js', 'Tailwind CSS', 'Lama AI', 'Botpress', 'Firebase'],
      points: [
        'Built an immersive tourism platform powered by Next.js, Tailwind CSS, Lama AI, Botpress, and Firebase.',
        'Features AI-driven travel recommendations, real-time chatbot assistance, and seamless cultural discovery across India.',
      ],
      link: 'https://github.com/Rohith7276/NomadicInnovators',
      liveLink: 'https://tourdeindia.vercel.app/',
      linkText: 'GitHub Code',
    },
  ] as ProjectData[],

  achievements: [
    {
      title: 'Specular Graphics Production Impact',
      subtitle: 'Backend & Frontend Performance',
      metric: '35% / 40% Faster',
      description: 'Cut Node.js API latency by 35%, sped up React/GSAP frontend loads by 40%, resolved 12+ production issues, and earned 95%+ stakeholder approval.',
    },
    {
      title: 'Rapid Chat Scale & Optimization',
      subtitle: 'AI + WebRTC Engineering',
      metric: '45% Faster API',
      description: 'Supported 20+ concurrent WebRTC users with RAG & vector search while cutting API latency by 45% via Redis cache-aside caching.',
    },
    {
      title: 'Dev Track Club Leadership',
      subtitle: 'REVA University',
      metric: '2nd Rank Track',
      description: 'Led developer team to 2nd rank in track and 3rd place among club developers while mentoring junior engineers.',
    },
    {
      title: 'Competitions & Symposiums',
      subtitle: 'REVA · GCEM · Gopalan',
      metric: '5+ Events',
      description: 'Recognized across Algo Rhythm (GCEM), Coding & Problem Solving Competitions (REVA University), Design Competition, and Technical Symposium.',
    },
  ] as AchievementData[],

  skills: {
    languages: ['JavaScript', 'TypeScript', 'C++', 'Python', 'C'],
    fundamentals: ['REST APIs', 'RAG & LLMs', 'WebRTC', 'Socket.io', 'System Architecture'],
    frontend: ['React', 'Next.js', 'Tailwind CSS', 'GSAP', 'Three.js', 'HTML5', 'CSS3'],
    backend: ['Node.js', 'Express.js', 'REST APIs', 'Socket.io'],
    databases: ['MongoDB', 'PostgreSQL', 'MySQL', 'Redis', 'Firebase'],
    cloudAndTools: ['AWS', 'Docker', 'Git', 'Linux', 'Vercel', 'Vite'],
  },

  certifications: [
    {
      name: 'AWS S3 Basics',
      issuer: 'Coursera',
      tag: 'Cloud Storage & Access Policies',
    },
    {
      name: 'MongoDB Certification',
      issuer: 'MongoDB',
      tag: 'NoSQL Database Architecture',
    },
    {
      name: 'Full Stack Internship Certification',
      issuer: 'Industry Certification',
      tag: 'Full-Stack Web Engineering',
    },
    {
      name: 'Algo Rhythm',
      issuer: 'GCEM',
      tag: 'Algorithms & Competitive Coding',
    },
    {
      name: 'Coding & Problem Solving Competitions',
      issuer: 'REVA University',
      tag: 'Data Structures & Problem Solving',
    },
    {
      name: 'Technical Symposium & Design Competition',
      issuer: 'Gopalan College & Design Track',
      tag: 'Engineering & UI Design',
    },
  ],

  contact: {
    name: 'Rohith',
    email: 'rohith82005@gmail.com',
    linkedin: 'https://www.linkedin.com/in/rohith-h-p-b4ab3a282/',
    github: 'https://github.com/Rohith7276',
    location: 'Bangalore, India',
    closingNote: 'Always open to learning, connecting, and building impactful products together.',
  },
}
