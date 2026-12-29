import { useRef, useEffect, useMemo } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { liveSim } from './journeyStore'

// Pre-allocated color constants & scratch instances (zero per-frame allocations)
const DEEP_NIGHT_BLUE = new THREE.Color('#090e21')
const ROYAL_PURPLE = new THREE.Color('#140d2b')
const OBSIDIAN_NIGHT = new THREE.Color('#04060f')
const HORIZON_BLUE = new THREE.Color('#1e3a8a')
const HORIZON_PURPLE = new THREE.Color('#5b21b6')
const HORIZON_INDIGO = new THREE.Color('#1e1b4b')

const START_FOG = new THREE.Color('#090e21')
const MID_FOG = new THREE.Color('#181035')
const END_FOG = new THREE.Color('#050814')

const START_AMB = new THREE.Color('#312e81')
const END_AMB = new THREE.Color('#1e293b')

const _scratchSky = new THREE.Color()
const _scratchHorizon = new THREE.Color()
const _scratchFog = new THREE.Color()
const _scratchAmb = new THREE.Color()

// Cool ice-blue & lavender fireflies floating along the night boulevard
function AtmosphereDust() {
  const count = 120
  const pointsRef = useRef<THREE.Points>(null)

  const [positions, baseOffsets, phases] = useMemo(() => {
    const pos = new Float32Array(count * 3)
    const base = new Float32Array(count * 2)
    const ph = new Float32Array(count)
    for (let i = 0; i < count; i++) {
      const x = (Math.random() - 0.5) * 28
      const y = 0.8 + Math.random() * 6.5
      pos[i * 3 + 0] = x
      pos[i * 3 + 1] = y
      pos[i * 3 + 2] = (Math.random() - 0.5) * 80
      base[i * 2 + 0] = x
      base[i * 2 + 1] = y
      ph[i] = Math.random() * Math.PI * 2
    }
    return [pos, base, ph]
  }, [])

  useFrame((state) => {
    if (!pointsRef.current) return
    const time = state.clock.elapsedTime
    pointsRef.current.position.z = liveSim.z

    const posAttr = pointsRef.current.geometry.attributes.position as THREE.BufferAttribute
    const array = posAttr.array as Float32Array

    for (let i = 0; i < count; i++) {
      array[i * 3 + 0] = baseOffsets[i * 2 + 0] + Math.cos(time * 0.6 + phases[i]) * 0.35
      array[i * 3 + 1] = baseOffsets[i * 2 + 1] + Math.sin(time * 1.2 + phases[i]) * 0.35
    }
    posAttr.needsUpdate = true
  })

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial
        size={0.14}
        color="#a5b4fc"
        transparent
        opacity={0.6}
        blending={THREE.AdditiveBlending}
        depthWrite={false}
      />
    </points>
  )
}

// Blue-Black & Royal Purple Night Sky Dome with Moon & Stars
function SkyDome() {
  const skyGroupRef = useRef<THREE.Group>(null)
  const skyMatRef = useRef<THREE.MeshBasicMaterial>(null)
  const horizonMatRef = useRef<THREE.MeshBasicMaterial>(null)
  const starsMatRef = useRef<THREE.PointsMaterial>(null)

  const starPositions = useMemo(() => {
    const count = 400
    const pos = new Float32Array(count * 3)
    for (let i = 0; i < count; i++) {
      const theta = Math.random() * Math.PI * 2
      const phi = Math.acos(Math.random() * 0.82 + 0.18)
      const r = 680
      pos[i * 3 + 0] = r * Math.sin(phi) * Math.cos(theta)
      pos[i * 3 + 1] = r * Math.cos(phi)
      pos[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta)
    }
    return pos
  }, [])

  useFrame(() => {
    const { progress, z } = liveSim
    if (skyGroupRef.current) {
      skyGroupRef.current.position.z = z
    }

    if (progress < 0.5) {
      const t = progress / 0.5
      _scratchSky.lerpColors(DEEP_NIGHT_BLUE, ROYAL_PURPLE, t)
      _scratchHorizon.lerpColors(HORIZON_BLUE, HORIZON_PURPLE, t)
    } else {
      const t = (progress - 0.5) / 0.5
      _scratchSky.lerpColors(ROYAL_PURPLE, OBSIDIAN_NIGHT, t)
      _scratchHorizon.lerpColors(HORIZON_PURPLE, HORIZON_INDIGO, t)
    }

    if (skyMatRef.current) skyMatRef.current.color.copy(_scratchSky)
    if (horizonMatRef.current) horizonMatRef.current.color.copy(_scratchHorizon)
    if (starsMatRef.current) starsMatRef.current.opacity = 0.72 + progress * 0.25
  })

  return (
    <group ref={skyGroupRef}>
      {/* Main Night Sky Dome */}
      <mesh position={[0, -50, 0]}>
        <sphereGeometry args={[760, 24, 14]} />
        <meshBasicMaterial ref={skyMatRef} color="#090e21" side={THREE.BackSide} depthWrite={false} fog={false} />
      </mesh>

      {/* Blue-Purple Horizon Aura */}
      <mesh position={[0, -40, 0]}>
        <cylinderGeometry args={[730, 730, 140, 24, 1, true]} />
        <meshBasicMaterial ref={horizonMatRef} color="#1e3a8a" side={THREE.BackSide} depthWrite={false} fog={false} transparent opacity={0.55} />
      </mesh>

      {/* Glowing Silver-Blue & Violet Moon */}
      <group position={[-110, 88, -280]}>
        <mesh>
          <sphereGeometry args={[13, 20, 20]} />
          <meshBasicMaterial color="#e0f2fe" depthWrite={false} fog={false} />
        </mesh>
        <mesh>
          <sphereGeometry args={[21, 16, 16]} />
          <meshBasicMaterial color="#818cf8" depthWrite={false} fog={false} transparent opacity={0.28} />
        </mesh>
        <mesh>
          <sphereGeometry args={[36, 12, 12]} />
          <meshBasicMaterial color="#4f46e5" depthWrite={false} fog={false} transparent opacity={0.12} />
        </mesh>
      </group>

      {/* Starlit Night Sky */}
      <points>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[starPositions, 3]} />
        </bufferGeometry>
        <pointsMaterial
          ref={starsMatRef}
          size={1.6}
          color="#e0f2fe"
          transparent
          opacity={0.85}
          depthWrite={false}
          fog={false}
        />
      </points>

      {/* Midnight Violet-Blue Clouds */}
      {[
        { pos: [-220, 68, -140] as [number, number, number], r: 24, o: 0.22 },
        { pos: [-80, 74, -180] as [number, number, number], r: 18, o: 0.18 },
        { pos: [110, 60, -160] as [number, number, number], r: 26, o: 0.18 },
        { pos: [240, 70, -280] as [number, number, number], r: 20, o: 0.20 },
      ].map((cloud, i) => (
        <mesh key={i} position={cloud.pos} scale={[2.4, 0.7, 1.0]}>
          <sphereGeometry args={[cloud.r, 10, 8]} />
          <meshBasicMaterial color="#1e1b4b" depthWrite={false} fog={false} transparent opacity={cloud.o} />
        </mesh>
      ))}
    </group>
  )
}

export default function Environment3D() {
  const dirLightRef = useRef<THREE.DirectionalLight>(null)
  const ambLightRef = useRef<THREE.AmbientLight>(null)
  const { scene } = useThree()

  useEffect(() => {
    scene.background = new THREE.Color('#070b18')
    scene.fog = new THREE.Fog('#090e21', 55, 290)
    return () => {
      scene.fog = null
    }
  }, [scene])

  useFrame(() => {
    const { progress, x: bx, z: bz } = liveSim

    if (progress < 0.5) {
      _scratchFog.lerpColors(START_FOG, MID_FOG, progress / 0.5)
    } else {
      _scratchFog.lerpColors(MID_FOG, END_FOG, (progress - 0.5) / 0.5)
    }

    if (scene.fog) {
      scene.fog.color.copy(_scratchFog)
    }
    if (scene.background instanceof THREE.Color) {
      scene.background.copy(_scratchFog)
    }

    if (dirLightRef.current) {
      dirLightRef.current.position.set(bx - 20, 32, bz + 28)
      dirLightRef.current.target.position.set(bx, 0, bz)
      dirLightRef.current.target.updateMatrixWorld()
    }

    if (ambLightRef.current) {
      _scratchAmb.lerpColors(START_AMB, END_AMB, progress)
      ambLightRef.current.color.copy(_scratchAmb)
    }
  })

  return (
    <group>
      <SkyDome />
      <AtmosphereDust />

      <ambientLight ref={ambLightRef} intensity={1.15} color="#312e81" />

      {/* Cool Silver-Blue Moonlight with tight shadow frustum around hero bike */}
      <directionalLight
        ref={dirLightRef}
        intensity={1.65}
        color="#cbd5e1"
        castShadow
        shadow-mapSize={[512, 512]}
        shadow-camera-near={1}
        shadow-camera-far={90}
        shadow-camera-left={-12}
        shadow-camera-right={12}
        shadow-camera-top={12}
        shadow-camera-bottom={-12}
        shadow-bias={-0.0004}
      />

      {/* Indigo-Blue Sky Fill */}
      <hemisphereLight color="#6366f1" groundColor="#090d16" intensity={0.75} />
    </group>
  )
}
