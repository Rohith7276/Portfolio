import { useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import type { JourneyPhase } from './types'

interface CameraControllerProps {
  phase: JourneyPhase
  mountingProgress: number // 0 to 1
  bikePosition: [number, number, number]
  steerAngle: number
  leanAngle: number
  speed: number
  cinematicMode?: 'normal' | 'bridge' | 'trophy' | 'arrival'
}

export default function CameraController({
  phase,
  mountingProgress,
  bikePosition,
  steerAngle,
  leanAngle,
  speed,
  cinematicMode = 'normal',
}: CameraControllerProps) {
  const { camera } = useThree()
  const currentLookAt = useRef(new THREE.Vector3(0, 1.0, -10))
  const firstFrame = useRef(true)
  const arrivalTimeRef = useRef(0)
  const arrivalLockedRef = useRef(false)

  useFrame((state, delta) => {
    const time = state.clock.elapsedTime
    const [bx, by, bz] = bikePosition

    const targetPos = new THREE.Vector3()
    const targetLookAt = new THREE.Vector3()

    if (phase !== 'arrived' && cinematicMode !== 'arrival') {
      arrivalTimeRef.current = 0
      arrivalLockedRef.current = false
    }

    if ((phase === 'arrived' || cinematicMode === 'arrival') && arrivalLockedRef.current) {
      return
    }

    if (phase === 'opening') {
      // Cinematic opening: frame character standing beside her scooter
      const orbitX = Math.sin(time * 0.1) * 0.25
      const orbitY = Math.cos(time * 0.08) * 0.06

      targetPos.set(1.4 + orbitX, 1.35 + orbitY, 3.4)
      targetLookAt.set(-0.25, 0.85, -0.4)

      if (firstFrame.current) {
        camera.position.set(1.4, 1.35, 3.4)
        currentLookAt.current.set(-0.25, 0.85, -0.4)
        camera.lookAt(currentLookAt.current)
        firstFrame.current = false
      }
    } else if (phase === 'mounting') {
      // Smooth cinematic sweep from opening side view into riding chase view
      const t = THREE.MathUtils.smoothstep(THREE.MathUtils.clamp(mountingProgress, 0, 1), 0, 1)

      const startCam = new THREE.Vector3(1.4, 1.35, 3.4)
      const endCam = new THREE.Vector3(bx * 0.5, by + 1.45, bz + 4.2)
      targetPos.lerpVectors(startCam, endCam, t)

      const startLook = new THREE.Vector3(-0.25, 0.85, -0.4)
      const endLook = new THREE.Vector3(bx * 0.65, by + 0.85, bz - 16)
      targetLookAt.lerpVectors(startLook, endLook, t)
    } else if (phase === 'arrived' || cinematicMode === 'arrival') {
      // Drift sweep into a locked, upright low-angle front three-quarter hero shot
      arrivalTimeRef.current += delta
      const sweepT = THREE.MathUtils.clamp(arrivalTimeRef.current / 1.4, 0, 1)
      const ease = 1 - Math.pow(1 - sweepT, 3)

      const startOffset = new THREE.Vector3(2.8, 1.25, 2.4)
      const heroOffset = new THREE.Vector3(2.35, 0.56, -2.55)
      const currentOffset = new THREE.Vector3().lerpVectors(startOffset, heroOffset, ease)

      targetPos.set(bx + currentOffset.x, by + currentOffset.y, bz + currentOffset.z)
      targetLookAt.set(bx - 0.1, by + 0.72, bz + 0.1)

      camera.up.set(0, 1, 0)

      if (sweepT >= 1) {
        camera.position.copy(targetPos)
        currentLookAt.current.copy(targetLookAt)
        camera.lookAt(targetLookAt)
        arrivalLockedRef.current = true
        return
      }
    } else if (cinematicMode === 'bridge') {
      // Achievement Bridge cinematic view: higher and wider to capture the cloud gorge and bridge arches
      const camHeight = 2.2
      const camDist = 5.2
      targetPos.set(bx * 0.4, by + camHeight, bz + camDist)
      targetLookAt.set(bx * 0.5, by + 1.2, bz - 24)
    } else if (cinematicMode === 'trophy') {
      // Hackathons Pass: heroic slightly offset camera revealing the holographic trophies
      const camHeight = 1.4
      const camDist = 4.2
      targetPos.set(bx * 0.4 - 1.2, by + camHeight, bz + camDist)
      targetLookAt.set(bx * 0.5 + 0.8, by + 1.1, bz - 18)
    } else {
      // Normal third-person chase camera
      const camHeight = 1.28 + (speed / 100) * 0.12
      const camDist = 3.8 + (speed / 100) * 0.50
      const latLag = bx * 0.5 - steerAngle * 0.22

      targetPos.set(latLag, by + camHeight, bz + camDist)
      const lookAhead = 18 + (speed / 100) * 10
      targetLookAt.set(bx * 0.65, by + 0.92, bz - lookAhead)
    }

    // Smooth camera interpolation
    const damp = phase === 'mounting' ? 3.0 : 5.0
    camera.position.lerp(targetPos, delta * damp)
    currentLookAt.current.lerp(targetLookAt, delta * damp)
    camera.up.set(0, 1, 0)
    camera.lookAt(currentLookAt.current)

    // Motorcycle banking into turns only while actively riding facing -Z
    if (phase === 'riding') {
      camera.rotation.z = THREE.MathUtils.lerp(camera.rotation.z, -leanAngle * 0.12, delta * 4)
    } else if (phase !== 'arrived' && cinematicMode !== 'arrival') {
      camera.rotation.z = THREE.MathUtils.lerp(camera.rotation.z, 0, delta * 3)
    }
  })

  return null
}
