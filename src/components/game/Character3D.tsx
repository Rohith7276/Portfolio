import { useRef, useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import type { JourneyPhase } from './types'
import { createParisMaterials } from './parisMaterials'

interface CharacterProps {
  phase: JourneyPhase
  mountingProgress: number
  steerAngle: number
  leanAngle: number
  speed: number
}

/**
 * Male sportbike rider wearing an armored matte-black & cyan riding jacket,
 * dark denim pants, riding boots, gloves, sleek sunglasses, and short styled hair.
 */
export default function Character3D({
  phase,
  mountingProgress,
  steerAngle,
  leanAngle,
  speed,
}: CharacterProps) {
  const rootGroupRef = useRef<THREE.Group>(null)
  const headRef = useRef<THREE.Group>(null)
  const materials = useMemo(() => createParisMaterials(), [])

  useFrame((state) => {
    if (!rootGroupRef.current) return
    const time = state.clock.elapsedTime

    let mountFactor = 0
    if (phase === 'opening') {
      mountFactor = 0
    } else if (phase === 'mounting') {
      mountFactor = THREE.MathUtils.clamp(mountingProgress, 0, 1)
    } else {
      mountFactor = 1
    }

    const standPos = new THREE.Vector3(-0.76, 0, 0.08)
    const ridePos = new THREE.Vector3(0, 0.68, 0.10)
    const mountArc = Math.sin(mountFactor * Math.PI) * 0.28
    const currentPos = new THREE.Vector3().lerpVectors(standPos, ridePos, mountFactor)
    currentPos.y += mountArc

    rootGroupRef.current.position.copy(currentPos)

    if (phase === 'opening') {
      rootGroupRef.current.position.y += Math.sin(time * 1.6) * 0.005
      rootGroupRef.current.rotation.y = 0.35
      rootGroupRef.current.rotation.z = 0
      rootGroupRef.current.rotation.x = 0

      if (headRef.current) {
        headRef.current.rotation.y = Math.sin(time * 0.5) * 0.12
        headRef.current.rotation.x = Math.sin(time * 0.8) * 0.03
      }
    } else {
      rootGroupRef.current.rotation.y = THREE.MathUtils.lerp(0.35, 0, mountFactor)
      rootGroupRef.current.rotation.z = leanAngle * 0.85
      const forwardLean = 0.20 + (speed / 100) * 0.12
      rootGroupRef.current.rotation.x = THREE.MathUtils.lerp(0, forwardLean, mountFactor)

      if (headRef.current) {
        headRef.current.rotation.y = steerAngle * 0.45
        headRef.current.rotation.x = -0.18
      }
    }
  })

  return (
    <group ref={rootGroupRef}>
      {/* Left Leg */}
      <group position={[-0.14, 0.04, -0.04]} rotation={[0.92, 0.12, 0]}>
        <mesh position={[0, 0, 0]} material={materials.pantsDenim} castShadow>
          <cylinderGeometry args={[0.075, 0.065, 0.34, 10]} />
        </mesh>
        <mesh position={[0, -0.22, 0.08]} rotation={[-1.45, 0, 0]} material={materials.pantsDenim} castShadow>
          <cylinderGeometry args={[0.062, 0.052, 0.32, 10]} />
        </mesh>
        <group position={[0, -0.32, 0.18]} rotation={[-0.92, 0, 0]}>
          <mesh material={materials.whiteShoes}>
            <boxGeometry args={[0.095, 0.075, 0.20]} />
          </mesh>
          <mesh position={[0, -0.038, 0]} material={materials.scooterCowlCream}>
            <boxGeometry args={[0.098, 0.014, 0.205]} />
          </mesh>
        </group>
      </group>

      {/* Right Leg */}
      <group position={[0.14, 0.04, -0.04]} rotation={[0.92, -0.12, 0]}>
        <mesh position={[0, 0, 0]} material={materials.pantsDenim} castShadow>
          <cylinderGeometry args={[0.075, 0.065, 0.34, 10]} />
        </mesh>
        <mesh position={[0, -0.22, 0.08]} rotation={[-1.45, 0, 0]} material={materials.pantsDenim} castShadow>
          <cylinderGeometry args={[0.062, 0.052, 0.32, 10]} />
        </mesh>
        <group position={[0, -0.32, 0.18]} rotation={[-0.92, 0, 0]}>
          <mesh material={materials.whiteShoes}>
            <boxGeometry args={[0.095, 0.075, 0.20]} />
          </mesh>
          <mesh position={[0, -0.038, 0]} material={materials.scooterCowlCream}>
            <boxGeometry args={[0.098, 0.014, 0.205]} />
          </mesh>
        </group>
      </group>

      {/* Hips & Athletic Moto Jacket Torso */}
      <mesh position={[0, 0.10, 0]} material={materials.pantsDenim}>
        <boxGeometry args={[0.30, 0.14, 0.22]} />
      </mesh>
      <mesh position={[0, 0.36, -0.04]} rotation={[0.10, 0, 0]} material={materials.blackTop} castShadow>
        <cylinderGeometry args={[0.185, 0.145, 0.42, 14]} />
      </mesh>
      <mesh position={[0, 0.40, -0.19]} rotation={[0.10, 0, 0]} material={materials.jacketAccent}>
        <boxGeometry args={[0.26, 0.06, 0.03]} />
      </mesh>
      <mesh position={[-0.17, 0.50, -0.05]} material={materials.jacketAccent}>
        <sphereGeometry args={[0.068, 10, 10]} />
      </mesh>
      <mesh position={[0.17, 0.50, -0.05]} material={materials.jacketAccent}>
        <sphereGeometry args={[0.068, 10, 10]} />
      </mesh>
      <mesh position={[0, 0.57, -0.06]} rotation={[0.10, 0, 0]} material={materials.bikeCarbon}>
        <cylinderGeometry args={[0.088, 0.095, 0.05, 14]} />
      </mesh>

      {/* Tech Backpack */}
      <group position={[0, 0.38, 0.14]} rotation={[-0.10, 0, 0]}>
        <mesh material={materials.backpack} castShadow>
          <boxGeometry args={[0.27, 0.32, 0.12]} />
        </mesh>
        <mesh position={[0, -0.04, 0.065]} material={materials.backpack}>
          <boxGeometry args={[0.20, 0.14, 0.04]} />
        </mesh>
        <mesh position={[0, 0.06, 0.065]} material={materials.scooterCowlCream}>
          <boxGeometry args={[0.18, 0.015, 0.012]} />
        </mesh>
      </group>

      {/* Arms & Riding Gloves */}
      <mesh position={[-0.21, 0.44, -0.14]} rotation={[-0.75, -0.12, 0.18]} material={materials.blackTop}>
        <cylinderGeometry args={[0.055, 0.048, 0.28, 8]} />
      </mesh>
      <mesh position={[-0.24, 0.30, -0.32]} rotation={[-0.65, -0.06, 0.12]} material={materials.blackTop}>
        <cylinderGeometry args={[0.046, 0.040, 0.26, 8]} />
      </mesh>
      <mesh position={[-0.25, 0.18, -0.44]} material={materials.whiteShoes}>
        <sphereGeometry args={[0.046, 8, 8]} />
      </mesh>

      <mesh position={[0.21, 0.44, -0.14]} rotation={[-0.75, 0.12, -0.18]} material={materials.blackTop}>
        <cylinderGeometry args={[0.055, 0.048, 0.28, 8]} />
      </mesh>
      <mesh position={[0.24, 0.30, -0.32]} rotation={[-0.65, 0.06, -0.12]} material={materials.blackTop}>
        <cylinderGeometry args={[0.046, 0.040, 0.26, 8]} />
      </mesh>
      <mesh position={[0.25, 0.18, -0.44]} material={materials.whiteShoes}>
        <sphereGeometry args={[0.046, 8, 8]} />
      </mesh>

      {/* Neck & Male Head */}
      <mesh position={[0, 0.60, -0.06]} material={materials.skin}>
        <cylinderGeometry args={[0.058, 0.064, 0.10, 8]} />
      </mesh>

      <group ref={headRef} position={[0, 0.74, -0.08]}>
        <mesh material={materials.skin}>
          <sphereGeometry args={[0.145, 16, 16]} />
        </mesh>
        <mesh position={[0, -0.065, -0.03]} material={materials.skin}>
          <boxGeometry args={[0.15, 0.09, 0.16]} />
        </mesh>
        <mesh position={[0, -0.055, -0.135]} material={materials.hair}>
          <boxGeometry args={[0.042, 0.008, 0.01]} />
        </mesh>

        {/* Sleek Sport Sunglasses */}
        <mesh position={[-0.048, 0.018, -0.146]} material={materials.glasses}>
          <boxGeometry args={[0.062, 0.032, 0.015]} />
        </mesh>
        <mesh position={[0.048, 0.018, -0.146]} material={materials.glasses}>
          <boxGeometry args={[0.062, 0.032, 0.015]} />
        </mesh>
        <mesh position={[0, 0.022, -0.148]} material={materials.glasses}>
          <boxGeometry args={[0.04, 0.010, 0.012]} />
        </mesh>
        <mesh position={[-0.09, 0.020, -0.06]} rotation={[0, 0.45, 0]} material={materials.glasses}>
          <boxGeometry args={[0.010, 0.010, 0.16]} />
        </mesh>
        <mesh position={[0.09, 0.020, -0.06]} rotation={[0, -0.45, 0]} material={materials.glasses}>
          <boxGeometry args={[0.010, 0.010, 0.16]} />
        </mesh>

        <mesh position={[-0.048, 0.050, -0.138]} rotation={[0, 0, 0.06]} material={materials.hair}>
          <boxGeometry args={[0.046, 0.010, 0.01]} />
        </mesh>
        <mesh position={[0.048, 0.050, -0.138]} rotation={[0, 0, -0.06]} material={materials.hair}>
          <boxGeometry args={[0.046, 0.010, 0.01]} />
        </mesh>

        {/* Modern Layered Taper-Fade & Swept Quiff Hairstyle */}
        {/* 1. Smooth fitted crown & tapered sides/back */}
        <mesh position={[0, 0.055, 0.015]} scale={[1.03, 0.96, 1.06]} material={materials.hair} castShadow>
          <sphereGeometry args={[0.15, 22, 16, 0, Math.PI * 2, 0, Math.PI * 0.58]} />
        </mesh>
        {/* Smooth rounded back taper */}
        <mesh position={[0, -0.01, 0.115]} scale={[1.05, 0.95, 0.52]} material={materials.hair}>
          <sphereGeometry args={[0.11, 18, 14]} />
        </mesh>
        {/* Left & Right clean sideburns / temple fade */}
        <mesh position={[-0.132, 0.015, 0.01]} rotation={[0.15, 0, 0.12]} material={materials.hair}>
          <capsuleGeometry args={[0.024, 0.065, 8, 12]} />
        </mesh>
        <mesh position={[0.132, 0.015, 0.01]} rotation={[0.15, 0, -0.12]} material={materials.hair}>
          <capsuleGeometry args={[0.024, 0.065, 8, 12]} />
        </mesh>

        {/* 2. Swept textured volume & layered hair waves on top */}
        <mesh position={[-0.035, 0.138, -0.035]} rotation={[-0.42, 0.18, 0.15]} scale={[1.1, 0.72, 1.45]} material={materials.hair} castShadow>
          <sphereGeometry args={[0.068, 18, 14]} />
        </mesh>
        <mesh position={[0.035, 0.142, -0.025]} rotation={[-0.38, -0.15, -0.12]} scale={[1.05, 0.7, 1.4]} material={materials.hairHighlight} castShadow>
          <sphereGeometry args={[0.064, 18, 14]} />
        </mesh>
        {/* Center sculpted front quiff wave */}
        <mesh position={[-0.01, 0.145, -0.075]} rotation={[-0.55, 0.12, 0.08]} material={materials.hair} castShadow>
          <capsuleGeometry args={[0.042, 0.095, 10, 14]} />
        </mesh>
        {/* Side swept textured crest */}
        <mesh position={[0.048, 0.132, -0.058]} rotation={[-0.48, -0.24, -0.18]} material={materials.hairHighlight}>
          <capsuleGeometry args={[0.034, 0.08, 10, 14]} />
        </mesh>
        <mesh position={[-0.058, 0.126, -0.045]} rotation={[-0.45, 0.22, 0.22]} material={materials.hair}>
          <capsuleGeometry args={[0.034, 0.08, 10, 14]} />
        </mesh>
      </group>
    </group>
  )
}
