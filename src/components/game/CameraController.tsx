import { useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { liveSim } from './journeyStore'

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

export default function CameraController() {
  const { camera } = useThree()
  const currentLookAt = useRef(new THREE.Vector3(0, 1.0, -10))
  const firstFrame = useRef(true)
  const arrivalTimeRef = useRef(0)
  const arrivalLockedRef = useRef(false)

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
    } else if (cinematicMode === 'bridge') {
      _targetPos.set(bx * 0.4, by + 2.2, bz + 5.2)
      _targetLookAt.set(bx * 0.5, by + 1.2, bz - 24)
    } else if (cinematicMode === 'trophy') {
      _targetPos.set(bx * 0.4 - 1.2, by + 1.4, bz + 4.2)
      _targetLookAt.set(bx * 0.5 + 0.8, by + 1.1, bz - 18)
    } else {
      const camHeight = 1.28 + (speed / 100) * 0.12
      const camDist = liveSim.isReversing ? 4.35 : 3.8 + (speed / 100) * 0.50
      const latLag = bx * 0.5 - steerAngle * 0.22

      _targetPos.set(latLag, by + camHeight, bz + camDist)
      const lookAhead = 18 + (speed / 100) * 10
      _targetLookAt.set(bx * 0.65, by + 0.92, bz - lookAhead)
    }

    const damp = phase === 'mounting' ? 3.0 : 5.0
    camera.position.lerp(_targetPos, delta * damp)
    currentLookAt.current.lerp(_targetLookAt, delta * damp)
    camera.up.set(0, 1, 0)
    camera.lookAt(currentLookAt.current)

    if (phase === 'riding') {
      camera.rotation.z = THREE.MathUtils.lerp(camera.rotation.z, -leanAngle * 0.12, delta * 4)
    } else if (phase !== 'arrived' && cinematicMode !== 'arrival') {
      camera.rotation.z = THREE.MathUtils.lerp(camera.rotation.z, 0, delta * 3)
    }
  })

  return null
}
