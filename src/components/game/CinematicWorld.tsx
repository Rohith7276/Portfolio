import { useEffect, useMemo, useRef, useState } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { journeyStore, liveSim } from './journeyStore'
import { ROAD_TOTAL_LENGTH, type JourneyPhase } from './types'
import Character3D from './Character3D'
import Motorcycle3D from './Motorcycle3D'
import ParisCity3D from './ParisCity3D'
import Environment3D from './Environment3D'
import CameraController from './CameraController'
import CinematicEventsManager from './CinematicEventsManager'
import ByteRobot3D from './ByteRobot3D'
import RoadsideCharacters3D from './RoadsideCharacters3D'
import { audioEngine } from '../../utils/audio'

export default function CinematicWorld() {
  const [phase, setPhase] = useState<JourneyPhase>(() => journeyStore.getState().phase)

  // Direct 3D transform reference to avoid React re-renders during 60 FPS animation
  const bikeGroupRef = useRef<THREE.Group>(null)

  // Physical simulation variables (all in refs for silky smooth 60fps loop)
  const initialState = useMemo(() => journeyStore.getState(), [])
  const zPosRef = useRef(-initialState.progress * ROAD_TOTAL_LENGTH)
  const progressRef = useRef(initialState.progress)
  const lateralRef = useRef(initialState.lateralOffset)
  const velocityRef = useRef(0) // meters per second forward along -Z (North)
  const steerRef = useRef(0)
  const leanRef = useRef(0)
  const distanceRef = useRef(initialState.distance)
  const phaseRef = useRef<JourneyPhase>(initialState.phase)
  const mountingRef = useRef(initialState.mountingProgress)
  const driftTimeRef = useRef(0)
  const smokeGroupRef = useRef<THREE.Group>(null)
  const lastJumpVersionRef = useRef(liveSim.jumpVersion)

  const smokePuffs = useMemo(
    () =>
      Array.from({ length: 10 }).map((_, i) => ({
        offsetX: ((i % 3) - 1) * 0.14,
        offsetZ: 0.72 + i * 0.14,
        delay: i * 0.08,
        scale: 0.18 + (i % 4) * 0.08,
      })),
    []
  )

  // Throttled store update timer (~8-10 Hz for React HUD, leaving WebGL at 60+ FPS)
  const lastStoreUpdate = useRef(0)

  // Keys currently held down
  const keysDown = useRef<{ [key: string]: boolean }>({})

  // Subscribe only to phase transitions & explicit jumps (e.g. menu jump, restart)
  useEffect(() => {
    return journeyStore.subscribe((state) => {
      phaseRef.current = state.phase
      setPhase((prev) => (prev === state.phase ? prev : state.phase))

      if (liveSim.jumpVersion !== lastJumpVersionRef.current) {
        lastJumpVersionRef.current = liveSim.jumpVersion
        progressRef.current = state.progress
        zPosRef.current = -state.progress * ROAD_TOTAL_LENGTH
        distanceRef.current = state.distance
        mountingRef.current = state.mountingProgress
        if (state.phase === 'opening') {
          velocityRef.current = 0
          lateralRef.current = 0
          steerRef.current = 0
          leanRef.current = 0
        }
        if (bikeGroupRef.current) {
          bikeGroupRef.current.position.set(lateralRef.current, 0, zPosRef.current)
          bikeGroupRef.current.rotation.y = 0
        }
      }
    })
  }, [])

  // Input Event Listeners
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (['INPUT', 'TEXTAREA'].includes((e.target as HTMLElement)?.tagName)) return
      const key = e.key.toLowerCase()

      if (e.key === 'Escape') {
        journeyStore.toggleMenu()
        return
      }

      keysDown.current[key] = true

      if (e.code === 'Space') {
        e.preventDefault()
      }

      if (phaseRef.current === 'arrived' && (key === 's' || key === 'arrowdown')) {
        phaseRef.current = 'riding'
        velocityRef.current = -2.5
        journeyStore.setState({ phase: 'riding', isReversing: true })
      }
    }

    const handleKeyUp = (e: KeyboardEvent) => {
      const key = e.key.toLowerCase()
      keysDown.current[key] = false
    }

    const handleWheel = (e: WheelEvent) => {
      if (phaseRef.current === 'opening') {
        journeyStore.startMounting()
        return
      }
      if (phaseRef.current === 'mounting') {
        return
      }
      if (phaseRef.current === 'arrived') {
        if (e.deltaY < 0) {
          phaseRef.current = 'riding'
          journeyStore.setState({ phase: 'riding', isReversing: true })
        } else {
          return
        }
      }

      const scrollImpulse = (e.deltaY / 100) * 1.25
      velocityRef.current = THREE.MathUtils.clamp(
        velocityRef.current + scrollImpulse,
        -7.5,
        16.5
      )
    }

    let touchStartY = 0
    const handleTouchStart = (e: TouchEvent) => {
      if (e.touches.length > 0) {
        touchStartY = e.touches[0].clientY
      }
    }

    const handleTouchMove = (e: TouchEvent) => {
      if (e.touches.length > 0) {
        const touchCurrentY = e.touches[0].clientY
        const diff = touchStartY - touchCurrentY
        touchStartY = touchCurrentY

        if (phaseRef.current === 'opening') {
          journeyStore.startMounting()
          return
        }
        if (phaseRef.current === 'mounting') return
        if (phaseRef.current === 'arrived') {
          if (diff < -6) {
            phaseRef.current = 'riding'
            journeyStore.setState({ phase: 'riding', isReversing: true })
          } else {
            return
          }
        }

        const touchImpulse = (diff / 10) * 2.2
        velocityRef.current = THREE.MathUtils.clamp(velocityRef.current + touchImpulse, -7.5, 17.5)
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    window.addEventListener('keyup', handleKeyUp)
    window.addEventListener('wheel', handleWheel, { passive: true })
    window.addEventListener('touchstart', handleTouchStart, { passive: true })
    window.addEventListener('touchmove', handleTouchMove, { passive: true })

    return () => {
      window.removeEventListener('keydown', handleKeyDown)
      window.removeEventListener('keyup', handleKeyUp)
      window.removeEventListener('wheel', handleWheel)
      window.removeEventListener('touchstart', handleTouchStart)
      window.removeEventListener('touchmove', handleTouchMove)
    }
  }, [])

  // Continuous 60 FPS Physics & Animation Loop (zero React re-renders!)
  useFrame((state, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05)
    const time = state.clock.elapsedTime

    // 1. Handle Mounting Sequence Phase
    if (phaseRef.current === 'mounting') {
      const currentMount = mountingRef.current + delta * 0.7
      mountingRef.current = currentMount
      liveSim.mountingProgress = currentMount
      liveSim.phase = 'mounting'

      if (currentMount >= 1.0) {
        journeyStore.finishMounting()
      }
      return
    }

    // 2. Handle Riding Movement & Authentic Motorcycle Physics
    if (phaseRef.current === 'riding') {
      driftTimeRef.current = 0
      if (bikeGroupRef.current) {
        bikeGroupRef.current.rotation.y = THREE.MathUtils.lerp(bikeGroupRef.current.rotation.y, 0, delta * 8)
      }
      const keys = keysDown.current
      const isUp = keys['w'] || keys['arrowup']
      const isDown = keys['s'] || keys['arrowdown']
      const isLeft = keys['a'] || keys['arrowleft']
      const isRight = keys['d'] || keys['arrowright']
      const isSpaceBrake = keys[' ']
      const isMobileDrive = liveSim.mobileDrive
      const isMobileReverse = liveSim.mobileReverse
      const wantsForward = isUp || isMobileDrive
      const wantsReverse = isDown || isMobileReverse

      if (wantsForward) {
        const targetV = 14.5
        const rate = velocityRef.current < 0 ? 6.5 : 3.2
        velocityRef.current = THREE.MathUtils.lerp(velocityRef.current, targetV, delta * rate)
      } else if (isSpaceBrake) {
        velocityRef.current = THREE.MathUtils.lerp(velocityRef.current, 0, delta * 8.0)
      } else if (wantsReverse) {
        if (velocityRef.current > 0.4) {
          velocityRef.current = THREE.MathUtils.lerp(velocityRef.current, 0, delta * 7.5)
        } else {
          velocityRef.current = THREE.MathUtils.lerp(velocityRef.current, -7.5, delta * 3.0)
        }
      } else {
        velocityRef.current = THREE.MathUtils.lerp(velocityRef.current, 0, delta * 1.1)
      }

      if (!wantsForward && !wantsReverse && Math.abs(velocityRef.current) < 0.05) {
        velocityRef.current = 0
      }

      const distanceStep = velocityRef.current * delta
      zPosRef.current = THREE.MathUtils.clamp(
        zPosRef.current - distanceStep,
        -ROAD_TOTAL_LENGTH,
        0
      )
      distanceRef.current = -zPosRef.current
      progressRef.current = -zPosRef.current / ROAD_TOTAL_LENGTH

      let targetSteer = 0
      if (isLeft) targetSteer = 0.32
      if (isRight) targetSteer = -0.32
      steerRef.current = THREE.MathUtils.lerp(steerRef.current, targetSteer, delta * 6.5)

      lateralRef.current = THREE.MathUtils.clamp(
        lateralRef.current - steerRef.current * delta * 7.0,
        -3.6,
        3.6
      )

      const targetLean = steerRef.current * 0.9
      leanRef.current = THREE.MathUtils.lerp(leanRef.current, targetLean, delta * 6.0)

      if (bikeGroupRef.current) {
        bikeGroupRef.current.position.set(lateralRef.current, 0, zPosRef.current)
      }

      const isReversing = velocityRef.current < -0.15
      const isBraking = !!(isSpaceBrake || (wantsReverse && velocityRef.current > 0.4))
      const speedKmH = THREE.MathUtils.clamp(Math.round(Math.abs(velocityRef.current) * 3.6), 0, 100)
      const accelActive = !!(wantsForward || velocityRef.current > 2)

      // Update liveSim for all 60fps 3D child components
      liveSim.phase = 'riding'
      liveSim.x = lateralRef.current
      liveSim.y = 0
      liveSim.z = zPosRef.current
      liveSim.progress = progressRef.current
      liveSim.distance = distanceRef.current
      liveSim.speed = speedKmH
      liveSim.steerAngle = steerRef.current
      liveSim.leanAngle = leanRef.current
      liveSim.isBraking = isBraking
      liveSim.isAccelerating = accelActive
      liveSim.isReversing = isReversing

      audioEngine.setEngineSpeed(speedKmH, accelActive || isReversing)

      if (!isReversing && !wantsReverse && progressRef.current >= 0.995) {
        journeyStore.setState({ phase: 'arrived' })
      }

      // Throttled UI store update (~8 Hz) for HUD speedometer & progress bar
      if (time - lastStoreUpdate.current > 0.12) {
        lastStoreUpdate.current = time

        const currentZ = zPosRef.current
        let audioZone: 'clear' | 'mist' | 'rain' | 'sunrise' | 'tunnel' | 'bridge' = 'clear'
        if (currentZ <= -485 && currentZ >= -545) {
          audioZone = 'tunnel'
        } else if (currentZ <= -1010 && currentZ >= -1090) {
          audioZone = 'bridge'
        } else if (currentZ < -1200 && currentZ >= -1450) {
          audioZone = 'rain'
        } else if (currentZ < -1090 && currentZ >= -1200) {
          audioZone = 'mist'
        } else if (currentZ < -1450) {
          audioZone = 'clear'
        }
        audioEngine.setZone(audioZone)

        journeyStore.syncTelemetry(
          progressRef.current,
          Math.round(distanceRef.current),
          speedKmH,
          lateralRef.current,
          steerRef.current,
          leanRef.current,
          isBraking,
          !!(wantsForward || velocityRef.current > 5),
          isReversing
        )
      }
    } else if (phaseRef.current === 'arrived') {
      driftTimeRef.current += delta
      const driftDur = 1.35
      const t = THREE.MathUtils.clamp(driftTimeRef.current / driftDur, 0, 1)
      const easeOut = 1 - Math.pow(1 - t, 3)

      if (t >= 1) {
        velocityRef.current = 0
      } else {
        velocityRef.current = THREE.MathUtils.lerp(velocityRef.current, 0, delta * 4.5)
        if (velocityRef.current > 0.08) {
          const slideStep = velocityRef.current * delta * 0.5
          distanceRef.current += slideStep
          zPosRef.current = THREE.MathUtils.clamp(
            zPosRef.current - slideStep,
            -ROAD_TOTAL_LENGTH,
            0
          )
        }
      }

      const targetYaw = easeOut * 0.72
      steerRef.current = -0.38 * Math.sin(t * Math.PI * 0.85) - 0.24 * easeOut
      leanRef.current = 0.26 * Math.sin(t * Math.PI) + 0.11 * easeOut

      if (bikeGroupRef.current) {
        bikeGroupRef.current.position.set(lateralRef.current, 0, zPosRef.current)
        bikeGroupRef.current.rotation.y = targetYaw
      }

      const speedKmH = THREE.MathUtils.clamp(Math.round(velocityRef.current * 3.6), 0, 100)
      liveSim.phase = 'arrived'
      liveSim.x = lateralRef.current
      liveSim.y = 0
      liveSim.z = zPosRef.current
      liveSim.progress = -zPosRef.current / ROAD_TOTAL_LENGTH
      liveSim.distance = distanceRef.current
      liveSim.speed = speedKmH
      liveSim.steerAngle = steerRef.current
      liveSim.leanAngle = leanRef.current
      liveSim.isBraking = true
      liveSim.isAccelerating = false

      if (smokeGroupRef.current) {
        const smokeActive = driftTimeRef.current > 0.04 && driftTimeRef.current < 1.8
        smokeGroupRef.current.visible = smokeActive
        if (smokeActive) {
          smokeGroupRef.current.children.forEach((child, idx) => {
            const puff = smokePuffs[idx]
            const age = Math.max(0, driftTimeRef.current - puff.delay)
            const life = THREE.MathUtils.clamp(age / 0.9, 0, 1)
            const s = puff.scale + life * 0.65
            child.scale.setScalar(s)
            child.position.set(
              puff.offsetX - life * 0.35,
              0.12 + life * 0.48,
              puff.offsetZ + life * 0.65
            )
            const mat = (child as THREE.Mesh).material as THREE.MeshBasicMaterial
            if (mat) {
              mat.opacity = (1 - life) * 0.42
            }
          })
        }
      }

      audioEngine.setEngineSpeed(0, false)

      if (driftTimeRef.current <= 1.6 && time - lastStoreUpdate.current > 0.1) {
        lastStoreUpdate.current = time
        journeyStore.syncTelemetry(
          liveSim.progress,
          Math.round(distanceRef.current),
          speedKmH,
          lateralRef.current,
          steerRef.current,
          leanRef.current,
          true,
          false
        )
      }
    } else {
      driftTimeRef.current = 0
      liveSim.phase = 'opening'
      liveSim.x = lateralRef.current
      liveSim.y = 0
      liveSim.z = zPosRef.current
      if (bikeGroupRef.current) {
        bikeGroupRef.current.rotation.y = 0
      }
      if (smokeGroupRef.current) {
        smokeGroupRef.current.visible = false
      }
    }
  })

  return (
    <group>
      <CameraController />
      <Environment3D />
      <ParisCity3D />
      <CinematicEventsManager />
      <RoadsideCharacters3D />

      {phase !== 'opening' && <ByteRobot3D />}

      <group ref={bikeGroupRef} position={[lateralRef.current, 0, zPosRef.current]}>
        <Motorcycle3D />
        <Character3D />

        <group ref={smokeGroupRef} visible={false}>
          {smokePuffs.map((puff, idx) => (
            <mesh key={idx} position={[puff.offsetX, 0.14, puff.offsetZ]}>
              <sphereGeometry args={[0.32, 10, 8]} />
              <meshBasicMaterial color="#cbd5e1" transparent opacity={0.35} depthWrite={false} />
            </mesh>
          ))}
        </group>
      </group>
    </group>
  )
}
