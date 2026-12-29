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
  isReversing: boolean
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

/**
 * High-frequency mutable simulation state read directly inside R3F `useFrame`
 * loops to keep 60 FPS motion completely free of React re-renders.
 */
export interface LiveSimState {
  phase: JourneyPhase
  progress: number
  distance: number
  speed: number
  x: number
  y: number
  z: number
  steerAngle: number
  leanAngle: number
  mountingProgress: number
  isBraking: boolean
  isAccelerating: boolean
  isReversing: boolean
  mobileDrive: boolean
  mobileReverse: boolean
  isPointerLocked: boolean
  cinematicCameraMode: 'normal' | 'bridge' | 'trophy' | 'arrival'
  byteMood: 'idle' | 'wave' | 'celebrate' | 'talking'
  jumpVersion: number
}

export const liveSim: LiveSimState = {
  phase: 'opening',
  progress: 0,
  distance: 0,
  speed: 0,
  x: 0,
  y: 0,
  z: 0,
  steerAngle: 0,
  leanAngle: 0,
  mountingProgress: 0,
  isBraking: false,
  isAccelerating: false,
  isReversing: false,
  mobileDrive: false,
  mobileReverse: false,
  isPointerLocked: false,
  cinematicCameraMode: 'normal',
  byteMood: 'idle',
  jumpVersion: 0,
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
  isReversing: false,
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
    let changed = false
    for (const key in partial) {
      if (
        Object.prototype.hasOwnProperty.call(partial, key) &&
        this.state[key as keyof JourneyState] !== partial[key as keyof JourneyState]
      ) {
        changed = true
        break
      }
    }
    if (!changed) return

    this.state = { ...this.state, ...partial }
    if (partial.phase !== undefined) liveSim.phase = partial.phase
    if (partial.cinematicCameraMode !== undefined) liveSim.cinematicCameraMode = partial.cinematicCameraMode
    if (partial.byteMood !== undefined) liveSim.byteMood = partial.byteMood
    if (partial.isAccelerating !== undefined) liveSim.isAccelerating = partial.isAccelerating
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
    liveSim.phase = 'mounting'
    liveSim.mountingProgress = 0
    liveSim.byteMood = 'wave'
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
    liveSim.phase = 'riding'
    liveSim.mountingProgress = 1
    liveSim.byteMood = 'idle'
    this.setState({ phase: 'riding', mountingProgress: 1, byteMood: 'idle' })
  }

  private computeDerivedFromProgress(progress: number) {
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

    return {
      clamped,
      distance,
      activeWorld,
      weather,
      camMode,
      mood,
      collected,
      phase: isArrived
        ? ('arrived' as JourneyPhase)
        : this.state.phase === 'opening'
          ? ('opening' as JourneyPhase)
          : ('riding' as JourneyPhase),
    }
  }

  /**
   * Single atomic HUD telemetry update from the 3D physics loop.
   * Avoids double notifications and skips array allocations when sparks unchanged.
   */
  public syncTelemetry(
    progress: number,
    roundedDistance: number,
    speedKmH: number,
    lateralOffset: number,
    steerAngle: number,
    leanAngle: number,
    isBraking: boolean,
    isAccelerating: boolean,
    isReversing: boolean = false
  ) {
    const derived = this.computeDerivedFromProgress(progress)
    const prevSparks = this.state.collectedSparks
    const sparksChanged =
      derived.collected.length !== prevSparks.length ||
      derived.collected.some((id, idx) => id !== prevSparks[idx])

    const nextPhase: JourneyPhase =
      derived.phase === 'arrived' && isReversing ? 'riding' : derived.phase

    liveSim.cinematicCameraMode = derived.camMode
    liveSim.byteMood = derived.mood
    if (nextPhase !== this.state.phase) {
      liveSim.phase = nextPhase
    }

    const nextProgress = Math.round(derived.clamped * 1000) / 1000
    const hudChanged =
      this.state.speed !== speedKmH ||
      this.state.distance !== roundedDistance ||
      this.state.activeWorldIndex !== derived.activeWorld ||
      this.state.weatherState !== derived.weather ||
      this.state.phase !== nextPhase ||
      this.state.cinematicCameraMode !== derived.camMode ||
      this.state.byteMood !== derived.mood ||
      this.state.isReversing !== isReversing ||
      sparksChanged ||
      Math.abs(this.state.progress - nextProgress) >= 0.005

    if (!hudChanged) return

    this.state = {
      ...this.state,
      progress: nextProgress,
      distance: roundedDistance,
      speed: speedKmH,
      lateralOffset,
      steerAngle,
      leanAngle,
      activeWorldIndex: derived.activeWorld,
      weatherState: derived.weather,
      cinematicCameraMode: derived.camMode,
      collectedSparks: sparksChanged ? derived.collected : prevSparks,
      byteMood: derived.mood,
      phase: nextPhase,
      isBraking,
      isAccelerating,
      isReversing,
    }
    this.notify()
  }

  public setProgress(progress: number) {
    const derived = this.computeDerivedFromProgress(progress)
    liveSim.progress = derived.clamped
    liveSim.distance = derived.distance
    liveSim.z = -derived.distance
    liveSim.phase = derived.phase
    liveSim.cinematicCameraMode = derived.camMode
    liveSim.byteMood = derived.mood
    liveSim.jumpVersion += 1

    this.setState({
      progress: derived.clamped,
      distance: Math.round(derived.distance),
      activeWorldIndex: derived.activeWorld,
      weatherState: derived.weather,
      cinematicCameraMode: derived.camMode,
      collectedSparks: derived.collected,
      byteMood: derived.mood,
      phase: derived.phase,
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
      liveSim.phase = 'riding'
      liveSim.mountingProgress = 1
      this.setState({ phase: 'riding', mountingProgress: 1 })
    }
    this.setProgress(world.startProgress)
    this.setState({ isMenuOpen: false })
  }

  public restartJourney() {
    liveSim.phase = 'opening'
    liveSim.progress = 0
    liveSim.distance = 0
    liveSim.speed = 0
    liveSim.x = 0
    liveSim.y = 0
    liveSim.z = 0
    liveSim.steerAngle = 0
    liveSim.leanAngle = 0
    liveSim.mountingProgress = 0
    liveSim.isBraking = false
    liveSim.isAccelerating = false
    liveSim.isReversing = false
    liveSim.mobileDrive = false
    liveSim.mobileReverse = false
    liveSim.cinematicCameraMode = 'normal'
    liveSim.byteMood = 'idle'
    liveSim.jumpVersion += 1

    this.state = { ...initialState }
    this.notify()
  }

  public setAccelerating(isAccelerating: boolean) {
    liveSim.mobileDrive = isAccelerating
    if (isAccelerating) {
      liveSim.mobileReverse = false
    }
    liveSim.isAccelerating = isAccelerating
    this.setState({ isAccelerating })
  }

  public setReversing(isReversing: boolean) {
    liveSim.mobileReverse = isReversing
    if (isReversing) {
      liveSim.mobileDrive = false
      if (this.state.phase === 'arrived') {
        liveSim.phase = 'riding'
        this.setState({ phase: 'riding', isReversing: true })
        return
      }
    }
    liveSim.isReversing = isReversing
    this.setState({ isReversing })
  }

  public nudgeForward(amount: number = 0.03) {
    if (this.state.phase === 'opening') {
      liveSim.phase = 'riding'
      liveSim.mountingProgress = 1
      this.setState({ phase: 'riding', mountingProgress: 1 })
    }
    const newProg = Math.min(1, liveSim.progress + amount)
    this.setProgress(newProg)
  }

  public nudgeBackward(amount: number = 0.03) {
    if (this.state.phase === 'opening') return
    if (this.state.phase === 'arrived') {
      liveSim.phase = 'riding'
      this.setState({ phase: 'riding' })
    }
    const newProg = Math.max(0, liveSim.progress - amount)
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
