import { useEffect, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { journeyStore, liveSim } from './journeyStore'

// Pre-allocated scratch vectors to eliminate per-frame GC allocations
const _targetPos = new THREE.Vector3()
const _targetLookAt = new THREE.Vector3()
const _startCam = new THREE.Vector3(1.4, 1.35, 3.4)
const _endCam = new THREE.Vector3()
const _startLook = new THREE.Vector3(-0.25, 0.85, -0.4)
const _endLook = new THREE.Vector3()
const _startOffset = new THREE.Vector3(2.8, 1.25, 2.4)
const _heroOffset = new THREE.Vector3(2.35, 0.56, -2.55)
const _currentOffset = new THREE.Vector3()

const DEFAULT_PITCH = 0.14

export default function CameraController() {
  const { camera } = useThree()
  const currentLookAt = useRef(new THREE.Vector3(0, 1.0, -10))
  const firstFrame = useRef(true)
  const arrivalTimeRef = useRef(0)
  const arrivalLockedRef = useRef(false)

  // Open-world free-look orbit state (yaw = 0 behind bike, pitch = angle above ground)
  const yawTargetRef = useRef(0)
  const pitchTargetRef = useRef(DEFAULT_PITCH)
  const yawCurrentRef = useRef(0)
  const pitchCurrentRef = useRef(DEFAULT_PITCH)

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      const state = journeyStore.getState()
      if (state.isMenuOpen || state.journalOpen) return
      if (liveSim.phase !== 'riding' && liveSim.phase !== 'mounting') return

      if (document.pointerLockElement) {
        // Unlimited 360-degree open-world mouse look while pointer-locked
        yawTargetRef.current -= e.movementX * 0.0028
        pitchTargetRef.current = THREE.MathUtils.clamp(
          pitchTargetRef.current + e.movementY * 0.0022,
          -0.14,
          0.78
        )
      } else {
        // Immediate open-world camera pan from cursor position even before clicking to lock
        const nx = e.clientX / Math.max(window.innerWidth, 1) - 0.5
        const ny = e.clientY / Math.max(window.innerHeight, 1) - 0.5
        yawTargetRef.current = -nx * 2.1
        pitchTargetRef.current = THREE.MathUtils.clamp(DEFAULT_PITCH + ny * 0.65, -0.12, 0.72)
      }
    }

    const handleResetKey = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() === 'c' && !['INPUT', 'TEXTAREA'].includes((e.target as HTMLElement)?.tagName)) {
        yawTargetRef.current = 0
        pitchTargetRef.current = DEFAULT_PITCH
      }
    }

    window.addEventListener('mousemove', handleMouseMove, { passive: true })
    window.addEventListener('keydown', handleResetKey)
    return () => {
      window.removeEventListener('mousemove', handleMouseMove)
      window.removeEventListener('keydown', handleResetKey)
    }
  }, [])

  useFrame((state, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05)
    const time = state.clock.elapsedTime
    const {
      phase,
      mountingProgress,
      x: bx,
      y: by,
      z: bz,
      steerAngle,
      leanAngle,
      speed,
      isReversing,
      cinematicCameraMode: cinematicMode,
    } = liveSim

    if (phase !== 'arrived' && cinematicMode !== 'arrival') {
      arrivalTimeRef.current = 0
      arrivalLockedRef.current = false
    }

    if ((phase === 'arrived' || cinematicMode === 'arrival') && arrivalLockedRef.current) {
      return
    }

    if (phase === 'opening') {
      yawTargetRef.current = 0
      pitchTargetRef.current = DEFAULT_PITCH
      yawCurrentRef.current = 0
      pitchCurrentRef.current = DEFAULT_PITCH

      const orbitX = Math.sin(time * 0.1) * 0.25
      const orbitY = Math.cos(time * 0.08) * 0.06

      _targetPos.set(1.4 + orbitX, 1.35 + orbitY, 3.4)
      _targetLookAt.set(-0.25, 0.85, -0.4)

      if (firstFrame.current) {
        camera.position.set(1.4, 1.35, 3.4)
        currentLookAt.current.set(-0.25, 0.85, -0.4)
        camera.lookAt(currentLookAt.current)
        firstFrame.current = false
      }
    } else if (phase === 'mounting') {
      const t = THREE.MathUtils.smoothstep(THREE.MathUtils.clamp(mountingProgress, 0, 1), 0, 1)
      _endCam.set(bx * 0.5, by + 1.45, bz + 4.2)
      _targetPos.lerpVectors(_startCam, _endCam, t)

      _endLook.set(bx * 0.65, by + 0.85, bz - 16)
      _targetLookAt.lerpVectors(_startLook, _endLook, t)
    } else if (phase === 'arrived' || cinematicMode === 'arrival') {
      arrivalTimeRef.current += delta
      const sweepT = THREE.MathUtils.clamp(arrivalTimeRef.current / 1.4, 0, 1)
      const ease = 1 - Math.pow(1 - sweepT, 3)

      _currentOffset.lerpVectors(_startOffset, _heroOffset, ease)
      _targetPos.set(bx + _currentOffset.x, by + _currentOffset.y, bz + _currentOffset.z)
      _targetLookAt.set(bx - 0.1, by + 0.72, bz + 0.1)

      camera.up.set(0, 1, 0)

      if (sweepT >= 1) {
        camera.position.copy(_targetPos)
        currentLookAt.current.copy(_targetLookAt)
        camera.lookAt(_targetLookAt)
        arrivalLockedRef.current = true
        return
      }
    } else {
      // Smoothly damp open-world yaw & pitch
      yawCurrentRef.current = THREE.MathUtils.lerp(yawCurrentRef.current, yawTargetRef.current, delta * 10)
      pitchCurrentRef.current = THREE.MathUtils.lerp(
        pitchCurrentRef.current,
        pitchTargetRef.current,
        delta * 10
      )

      const yaw = yawCurrentRef.current
      const pitch = pitchCurrentRef.current
      const baseDist =
        cinematicMode === 'bridge'
          ? 5.2
          : cinematicMode === 'trophy'
            ? 4.4
            : isReversing
              ? 4.35
              : 3.85 + (speed / 100) * 0.5

      const pivotX = bx * 0.78 - steerAngle * 0.12
      const pivotY = by + (cinematicMode === 'bridge' ? 1.35 : 0.95)
      const pivotZ = bz

      const cosPitch = Math.cos(pitch)
      const sinPitch = Math.sin(pitch)
      const sinYaw = Math.sin(yaw)
      const cosYaw = Math.cos(yaw)

      const offsetX = sinYaw * cosPitch * baseDist
      const offsetY = sinPitch * baseDist
      const offsetZ = cosYaw * cosPitch * baseDist

      _targetPos.set(
        pivotX + offsetX,
        Math.max(by + 0.45, pivotY + offsetY),
        pivotZ + offsetZ
      )

      // Look through the rider/bike toward the open-world view direction
      const forwardLead = 12 + (speed / 100) * 8
      _targetLookAt.set(
        pivotX - sinYaw * forwardLead,
        pivotY - sinPitch * 4.5,
        pivotZ - cosYaw * forwardLead
      )
    }

    const damp = phase === 'mounting' ? 3.0 : phase === 'riding' ? 10.0 : 5.0
    camera.position.lerp(_targetPos, delta * damp)
    currentLookAt.current.lerp(_targetLookAt, delta * damp)
    camera.up.set(0, 1, 0)
    camera.lookAt(currentLookAt.current)

    // Subtle motorcycle banking only when looking mostly forward along the road
    if (phase === 'riding') {
      const bankWeight = Math.max(0, 1 - Math.abs(yawCurrentRef.current) * 1.4)
      if (bankWeight > 0.01) {
        camera.rotateZ(-leanAngle * 0.09 * bankWeight)
      }
    } else if (phase !== 'arrived' && cinematicMode !== 'arrival') {
      camera.rotation.z = THREE.MathUtils.lerp(camera.rotation.z, 0, delta * 3)
    }
  })

  return null
}
