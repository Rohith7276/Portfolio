import { WORLDS, ROAD_TOTAL_LENGTH, type JourneyPhase } from './types'

export interface SparkItem {
  id: string
  name: string
  category: string
  zPos: number
  color: string
}

export interface CharacterDialogue {
  id: string
  speaker: string
  role: string
  text: string
  icon: string
}

export const INNOVATION_SPARKS: SparkItem[] = [
  { id: 'spark-1', name: 'React & Next.js', category: 'Frontend Architecture', zPos: -220, color: '#38bdf8' },
  { id: 'spark-2', name: 'TypeScript', category: 'Type Safety & Scale', zPos: -420, color: '#3b82f6' },
  { id: 'spark-3', name: 'Node.js & Express', category: 'Backend Services', zPos: -570, color: '#22c55e' },
  { id: 'spark-4', name: 'Docker & Linux', category: 'Containerization', zPos: -730, color: '#06b6d4' },
  { id: 'spark-5', name: 'RAG & WebRTC', category: 'AI & Real-Time Streaming', zPos: -930, color: '#a855f7' },
  { id: 'spark-6', name: 'AWS S3 & Cloud', category: 'Cloud Infrastructure', zPos: -1080, color: '#818cf8' },
  { id: 'spark-7', name: 'MongoDB & Redis', category: 'Databases & Caching', zPos: -1270, color: '#10b981' },
  { id: 'spark-8', name: 'Socket.io & REST', category: 'Real-Time APIs', zPos: -1460, color: '#ec4899' },
]

export interface JourneyState {
  phase: JourneyPhase
  progress: number
  distance: number
  speed: number
  lateralOffset: number
  steerAngle: number
  leanAngle: number
  mountingProgress: number
  activeWorldIndex: number
  soundEnabled: boolean
  isMenuOpen: boolean
  isBraking: boolean
  isAccelerating: boolean
  collectedSparks: string[]
  activeSparkNotification: { name: string; category: string } | null
  cinematicCameraMode: 'normal' | 'bridge' | 'trophy' | 'arrival'
  weatherState: 'clear' | 'mist' | 'rain' | 'snow' | 'sunrise'
  activeProjectPreview: string | null
  activeConstellation: string | null
  discoveredEasterEggs: string[]
  activeDialogue: CharacterDialogue | null
  journalOpen: boolean
  discoveredCharacters: string[]
  byteMood: 'idle' | 'wave' | 'celebrate' | 'talking'
  sunoPlayerOpen: boolean
}

const initialState: JourneyState = {
  phase: 'opening',
  progress: 0.0,
  distance: 0,
  speed: 0,
  lateralOffset: 0,
  steerAngle: 0,
  leanAngle: 0,
  mountingProgress: 0,
  activeWorldIndex: 0,
  soundEnabled: false,
  isMenuOpen: false,
  isBraking: false,
  isAccelerating: false,
  collectedSparks: [],
  activeSparkNotification: null,
  cinematicCameraMode: 'normal',
  weatherState: 'clear',
  activeProjectPreview: null,
  activeConstellation: null,
  discoveredEasterEggs: [],
  activeDialogue: null,
  journalOpen: false,
  discoveredCharacters: [],
  byteMood: 'idle',
  sunoPlayerOpen: false,
}

class JourneyStore {
  private state: JourneyState = { ...initialState }
  private listeners: Set<(state: JourneyState) => void> = new Set()

  public getState(): JourneyState {
    return this.state
  }

  public setState(partial: Partial<JourneyState>) {
    this.state = { ...this.state, ...partial }
    this.notify()
  }

  public subscribe(listener: (state: JourneyState) => void) {
    this.listeners.add(listener)
    listener(this.state)
    return () => {
      this.listeners.delete(listener)
    }
  }

  private notify() {
    for (const listener of this.listeners) {
      listener(this.state)
    }
  }

  public startMounting() {
    if (this.state.phase !== 'opening') return
    this.setState({
      phase: 'mounting',
      mountingProgress: 0,
      activeDialogue: {
        id: 'byte-welcome',
        speaker: 'Byte',
        role: 'AI Floating Companion',
        text: "Beep boop! 🤖 I'm Byte, your copilot! Scroll or press W to start riding through Rohith's portfolio. I'll guide you through each landmark!",
        icon: '🤖',
      },
      byteMood: 'wave',
    })
  }

  public finishMounting() {
    this.setState({ phase: 'riding', mountingProgress: 1, byteMood: 'idle' })
  }

  public setProgress(progress: number) {
    const clamped = Math.max(0, Math.min(1, progress))
    const distance = clamped * ROAD_TOTAL_LENGTH
    const currentZ = -distance

    let activeWorld = 0
    for (let i = WORLDS.length - 1; i >= 0; i--) {
      if (clamped >= WORLDS[i].startProgress) {
        activeWorld = i
        break
      }
    }

    let weather: 'clear' | 'mist' | 'rain' | 'snow' | 'sunrise' = 'clear'
    if (
      (currentZ <= -280 && currentZ >= -500) ||
      (currentZ <= -990 && currentZ >= -1520)
    ) {
      weather = 'snow'
    } else if (currentZ < -900 && currentZ > -990) {
      weather = 'mist'
    } else if (currentZ < -1520) {
      weather = 'sunrise'
    }

    let camMode: 'normal' | 'bridge' | 'trophy' | 'arrival' = 'normal'
    let mood: 'idle' | 'wave' | 'celebrate' | 'talking' = this.state.byteMood
    if (currentZ <= -1010 && currentZ >= -1090) {
      camMode = 'bridge'
      mood = 'celebrate'
    } else if (currentZ <= -1100 && currentZ >= -1180) {
      camMode = 'trophy'
      mood = 'celebrate'
    } else if (clamped >= 0.985) {
      camMode = 'arrival'
      mood = 'celebrate'
    }

    const collected = INNOVATION_SPARKS.filter((s) => currentZ <= s.zPos).map((s) => s.id)

    const isArrived = clamped >= 0.985
    this.setState({
      progress: clamped,
      distance,
      activeWorldIndex: activeWorld,
      weatherState: weather,
      cinematicCameraMode: camMode,
      collectedSparks: collected,
      byteMood: mood,
      phase: isArrived ? 'arrived' : (this.state.phase === 'opening' ? 'opening' : 'riding'),
    })
  }

  public triggerSparkNotification(name: string, category: string) {
    this.setState({
      activeSparkNotification: { name, category },
    })
  }

  public clearSparkNotification() {
    this.setState({ activeSparkNotification: null })
  }

  public triggerDialogue(dialogue: CharacterDialogue) {
    const discovered = this.state.discoveredCharacters.includes(dialogue.speaker)
      ? this.state.discoveredCharacters
      : [...this.state.discoveredCharacters, dialogue.speaker]

    this.setState({
      activeDialogue: dialogue,
      discoveredCharacters: discovered,
      byteMood: dialogue.speaker === 'Byte' ? 'talking' : 'idle',
    })
  }

  public dismissDialogue() {
    this.setState({ activeDialogue: null, byteMood: 'idle' })
  }

  public toggleJournal() {
    this.setState({ journalOpen: !this.state.journalOpen })
  }

  public openProjectPreview(projectId: string | null) {
    this.setState({ activeProjectPreview: projectId })
  }

  public selectConstellation(category: string | null) {
    this.setState({ activeConstellation: category })
  }

  public discoverEasterEgg(eggId: string) {
    if (!this.state.discoveredEasterEggs.includes(eggId)) {
      this.setState({
        discoveredEasterEggs: [...this.state.discoveredEasterEggs, eggId],
      })
    }
  }

  public jumpToWorld(worldIndex: number) {
    const world = WORLDS[worldIndex]
    if (!world) return
    if (this.state.phase === 'opening') {
      this.setState({ phase: 'riding', mountingProgress: 1 })
    }
    this.setProgress(world.startProgress)
    this.setState({ isMenuOpen: false })
  }

  public restartJourney() {
    this.setState({
      phase: 'opening',
      progress: 0,
      distance: 0,
      speed: 0,
      lateralOffset: 0,
      steerAngle: 0,
      leanAngle: 0,
      mountingProgress: 0,
      activeWorldIndex: 0,
      isMenuOpen: false,
      collectedSparks: [],
      activeSparkNotification: null,
      cinematicCameraMode: 'normal',
      weatherState: 'clear',
      activeProjectPreview: null,
      activeConstellation: null,
      discoveredEasterEggs: [],
      activeDialogue: null,
      journalOpen: false,
      discoveredCharacters: [],
      byteMood: 'idle',
      sunoPlayerOpen: false,
    })
  }

  public setAccelerating(isAccelerating: boolean) {
    this.setState({ isAccelerating })
  }

  public nudgeForward(amount: number = 0.03) {
    if (this.state.phase === 'opening') {
      this.setState({ phase: 'riding', mountingProgress: 1 })
    }
    const newProg = Math.min(1, this.state.progress + amount)
    this.setProgress(newProg)
  }

  public toggleSunoPlayer(open?: boolean) {
    this.setState({
      sunoPlayerOpen: open !== undefined ? open : !this.state.sunoPlayerOpen,
    })
  }

  public toggleMenu() {
    this.setState({ isMenuOpen: !this.state.isMenuOpen })
  }

  public toggleSound() {
    this.setState({ soundEnabled: !this.state.soundEnabled })
  }
}

export const journeyStore = new JourneyStore()
