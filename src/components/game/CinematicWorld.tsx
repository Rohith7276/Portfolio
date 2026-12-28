import { useEffect, useMemo, useRef, useState } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { journeyStore, type JourneyState } from './journeyStore'
import { ROAD_TOTAL_LENGTH, WORLDS } from './types'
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
  const [jState, setJState] = useState<JourneyState>(() => journeyStore.getState())

  // Direct 3D transform reference to avoid React re-renders during 60 FPS animation
  const bikeGroupRef = useRef<THREE.Group>(null)

  // Physical simulation variables (all in refs for silky smooth 60fps loop)
  const zPosRef = useRef(-jState.progress * ROAD_TOTAL_LENGTH)
  const progressRef = useRef(jState.progress)
  const lateralRef = useRef(jState.lateralOffset)
  const velocityRef = useRef(0) // meters per second forward along -Z (North)
  const steerRef = useRef(0)
  const leanRef = useRef(0)
  const distanceRef = useRef(jState.distance)
  const phaseRef = useRef(jState.phase)
  const mountingRef = useRef(jState.mountingProgress)
  const driftTimeRef = useRef(0)
  const smokeGroupRef = useRef<THREE.Group>(null)

  const smokePuffs = useMemo(
    () =>
      Array.from({ length: 12 }).map((_, i) => ({
        offsetX: (i % 3 - 1) * 0.14,
        offsetZ: 0.72 + i * 0.14,
        delay: i * 0.08,
        scale: 0.18 + (i % 4) * 0.08,
      })),
    []
  )

  // Throttled store update timer (10 Hz for React HUD, leaving WebGL at 60+ FPS)
  const lastStoreUpdate = useRef(0)

  // Keys currently held down
  const keysDown = useRef<{ [key: string]: boolean }>({})

  // Subscribe to store updates (e.g. jumps, menu resets)
  useEffect(() => {
    return journeyStore.subscribe((state) => {
      setJState(state)
      phaseRef.current = state.phase
      mountingRef.current = state.mountingProgress
      // If store progress jumped significantly from menu jump
      if (Math.abs(state.progress - progressRef.current) > 0.05) {
        progressRef.current = state.progress
        zPosRef.current = -state.progress * ROAD_TOTAL_LENGTH
        distanceRef.current = state.distance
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

      // Space initiates brake
      if (e.code === 'Space') {
        e.preventDefault()
      }
    }

    const handleKeyUp = (e: KeyboardEvent) => {
      const key = e.key.toLowerCase()
      keysDown.current[key] = false
    }

    // Smooth Mouse Wheel / Trackpad with momentum
    const handleWheel = (e: WheelEvent) => {
      if (phaseRef.current === 'opening') {
        journeyStore.startMounting()
        return
      }
      if (phaseRef.current === 'mounting' || phaseRef.current === 'arrived') {
        return
      }

      // Scrolling DOWN (e.deltaY > 0) accelerates forward towards North (-Z)
      const scrollImpulse = (e.deltaY / 100) * 1.25
      velocityRef.current = THREE.MathUtils.clamp(
        velocityRef.current + scrollImpulse,
        -4,
        16.5
      )
    }

    // Touch events for mobile dragging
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
        if (phaseRef.current === 'mounting' || phaseRef.current === 'arrived') return

        // Direct velocity impulse from drag
        // Drag up (positive diff) -> accelerate forward
        // Drag down (negative diff) -> brake / reverse
        const touchImpulse = (diff / 10) * 2.2
        velocityRef.current = THREE.MathUtils.clamp(velocityRef.current + touchImpulse, -4, 17.5)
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

  // Continuous 60 FPS Physics & Animation Loop
  useFrame((state, delta) => {
    const time = state.clock.elapsedTime

    // 1. Handle Mounting Sequence Phase
    if (phaseRef.current === 'mounting') {
      const currentMount = mountingRef.current + delta * 0.7 // ~1.4 seconds duration
      mountingRef.current = currentMount

      if (currentMount >= 1.0) {
        journeyStore.finishMounting()
      } else {
        // Throttled store update during mounting
        if (time - lastStoreUpdate.current > 0.08) {
          lastStoreUpdate.current = time
          journeyStore.setState({ mountingProgress: currentMount })
        }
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
      const isBraking = keys[' '] || isDown
      const isMobileDrive = journeyStore.getState().isAccelerating

      // Forward acceleration from 'W' key or mobile drive button (normal exploring pace ~52 km/h)
      if (isUp || isMobileDrive) {
        const targetV = 14.5
        velocityRef.current = THREE.MathUtils.lerp(velocityRef.current, targetV, delta * 3.2)
      }

      // Braking
      if (isBraking) {
        velocityRef.current = THREE.MathUtils.lerp(velocityRef.current, 0, delta * 8.0)
      } else if (!isUp && !isMobileDrive) {
        // Natural rolling resistance and aerodynamic drag (smooth glide)
        velocityRef.current = THREE.MathUtils.lerp(velocityRef.current, 0, delta * 1.0)
      }

      // Cut off near zero to rest
      if (Math.abs(velocityRef.current) < 0.05) {
        velocityRef.current = 0
      }

      // Advance distance traveled and Z position (moving North along -Z)
      const distanceStep = velocityRef.current * delta
      distanceRef.current += Math.abs(distanceStep)
      zPosRef.current = THREE.MathUtils.clamp(
        zPosRef.current - distanceStep,
        -ROAD_TOTAL_LENGTH,
        0
      )
      progressRef.current = -zPosRef.current / ROAD_TOTAL_LENGTH

      // Steering angle
      let targetSteer = 0
      if (isLeft) targetSteer = 0.32  // Steer left
      if (isRight) targetSteer = -0.32 // Steer right
      steerRef.current = THREE.MathUtils.lerp(steerRef.current, targetSteer, delta * 6.5)

      // Lateral position on boulevard (-3.6m to +3.6m)
      lateralRef.current = THREE.MathUtils.clamp(
        lateralRef.current - steerRef.current * delta * 7.0,
        -3.6,
        3.6
      )

      // Lean (banking) into turns (counter-steering roll)
      const targetLean = steerRef.current * 0.9
      leanRef.current = THREE.MathUtils.lerp(leanRef.current, targetLean, delta * 6.0)

      // Apply coordinates directly to 3D bike group (zero React re-render overhead!)
      if (bikeGroupRef.current) {
        bikeGroupRef.current.position.set(lateralRef.current, 0, zPosRef.current)
      }

      // Calculate speed in km/h
      const speedKmH = Math.round(velocityRef.current * 3.6)

      // Synchronize engine audio
      audioEngine.setEngineSpeed(speedKmH, isUp || isMobileDrive || velocityRef.current > 2)

      // Check for arrival at the end of the journey
      if (progressRef.current >= 0.995) {
        journeyStore.setState({ phase: 'arrived' })
      }

      // Throttled UI store update (10 FPS) for HUD speedometer & progress bar
      if (time - lastStoreUpdate.current > 0.09) {
        lastStoreUpdate.current = time

        // Calculate which world is active
        let activeWorld = 0
        for (let i = WORLDS.length - 1; i >= 0; i--) {
          if (progressRef.current >= WORLDS[i].startProgress) {
            activeWorld = i
            break
          }
        }

        // Determine audio & weather zones from Z position
        const currentZ = zPosRef.current
        let audioZone: 'clear' | 'mist' | 'rain' | 'sunrise' | 'tunnel' | 'bridge' = 'clear'
        let weatherState: 'clear' | 'mist' | 'rain' | 'snow' | 'sunrise' = 'clear'

        if ((currentZ <= -280 && currentZ >= -500) || (currentZ <= -990 && currentZ >= -1520)) {
          weatherState = 'snow'
        } else if (currentZ < -900 && currentZ > -990) {
          weatherState = 'mist'
        } else if (currentZ < -1520) {
          weatherState = 'sunrise'
        }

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

        journeyStore.setProgress(progressRef.current)
        journeyStore.setState({
          distance: Math.round(distanceRef.current),
          speed: speedKmH,
          lateralOffset: lateralRef.current,
          steerAngle: steerRef.current,
          leanAngle: leanRef.current,
          activeWorldIndex: activeWorld,
          weatherState,
          isBraking,
          isAccelerating: isUp || velocityRef.current > 5,
        })
      }
    } else if (phaseRef.current === 'arrived') {
      // 3. Superbike Power-Slide Drift & Low-Angle Hero Freeze
      driftTimeRef.current += delta
      const driftDur = 1.35
      const t = THREE.MathUtils.clamp(driftTimeRef.current / driftDur, 0, 1)
      const easeOut = 1 - Math.pow(1 - t, 3)

      // Smoothly scrub off remaining forward speed during the drift, then freeze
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

      // Kick the rear out into a dramatic ~40 deg drift angle and counter-steer
      const targetYaw = easeOut * 0.72
      steerRef.current = -0.38 * Math.sin(t * Math.PI * 0.85) - 0.24 * easeOut
      leanRef.current = 0.26 * Math.sin(t * Math.PI) + 0.11 * easeOut

      if (bikeGroupRef.current) {
        bikeGroupRef.current.position.set(lateralRef.current, 0, zPosRef.current)
        bikeGroupRef.current.rotation.y = targetYaw
      }

      // Animate billowing rear-tire drift smoke during the slide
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

      if (driftTimeRef.current <= 1.6 && time - lastStoreUpdate.current > 0.06) {
        lastStoreUpdate.current = time
        journeyStore.setState({
          speed: Math.round(velocityRef.current * 3.6),
          steerAngle: steerRef.current,
          leanAngle: leanRef.current,
          isAccelerating: false,
          isBraking: true,
        })
      }
    } else {
      driftTimeRef.current = 0
      if (bikeGroupRef.current) {
        bikeGroupRef.current.rotation.y = 0
      }
      if (smokeGroupRef.current) {
        smokeGroupRef.current.visible = false
      }
    }
  })

  const currentSpeed = THREE.MathUtils.clamp(Math.round(velocityRef.current * 3.6), 0, 100)
  const currentBikePos: [number, number, number] = [
    lateralRef.current,
    0,
    zPosRef.current,
  ]

  return (
    <group>
      {/* Cinematic Chase Camera Controller */}
      <CameraController
        phase={jState.phase}
        mountingProgress={mountingRef.current}
        bikePosition={currentBikePos}
        steerAngle={steerRef.current}
        leanAngle={leanRef.current}
        speed={currentSpeed}
        cinematicMode={jState.cinematicCameraMode}
      />

      {/* Parisian Sunset Atmosphere, Lighting & Fog */}
      <Environment3D progress={progressRef.current} bikePosition={currentBikePos} />

      {/* Parisian 3D Architecture with Distance Culling */}
      <ParisCity3D currentZ={zPosRef.current} />

      {/* Cinematic Events & Transitions Between Milestones */}
      <CinematicEventsManager bikePosition={currentBikePos} speed={currentSpeed} />

      {/* Roadside 3D Character Cast */}
      <RoadsideCharacters3D bikePosition={currentBikePos} />

      {/* Floating Robot Companion Byte */}
      {jState.phase !== 'opening' && (
        <ByteRobot3D bikePosition={currentBikePos} mood={jState.byteMood} />
      )}

      {/* Character & Vintage Scooter (Driven smoothly by bikeGroupRef) */}
      <group ref={bikeGroupRef} position={currentBikePos}>
        {/* Vintage Riviera Blue Vespa Scooter (Facing North, -Z) */}
        <Motorcycle3D
          speed={currentSpeed}
          steerAngle={steerRef.current}
          leanAngle={leanRef.current}
          isBraking={jState.isBraking}
          isAccelerating={jState.isAccelerating}
          headlightOn={jState.phase !== 'opening'}
          distanceTraveled={distanceRef.current}
        />

        {/* Rider Character (Facing North, -Z, holding handlebars) */}
        <Character3D
          phase={jState.phase}
          mountingProgress={mountingRef.current}
          steerAngle={steerRef.current}
          leanAngle={leanRef.current}
          speed={currentSpeed}
        />

        {/* Rear Tire Drift Smoke Puffs */}
        <group ref={smokeGroupRef} visible={false}>
          {smokePuffs.map((puff, idx) => (
            <mesh key={idx} position={[puff.offsetX, 0.14, puff.offsetZ]}>
              <sphereGeometry args={[0.32, 12, 10]} />
              <meshBasicMaterial color="#cbd5e1" transparent opacity={0.35} depthWrite={false} />
            </mesh>
          ))}
        </group>
      </group>
    </group>
  )
}
