import { useRef, useEffect, useMemo } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'

interface EnvironmentProps {
  progress: number
  bikePosition: [number, number, number]
}

// Cool ice-blue & lavender fireflies floating along the night boulevard
function AtmosphereDust({ bikeZ }: { bikeZ: number }) {
  const count = 180
  const pointsRef = useRef<THREE.Points>(null)

  const [positions, phases] = useMemo(() => {
    const pos = new Float32Array(count * 3)
    const ph = new Float32Array(count)
    for (let i = 0; i < count; i++) {
      pos[i * 3 + 0] = (Math.random() - 0.5) * 28
      pos[i * 3 + 1] = 0.8 + Math.random() * 6.5
      pos[i * 3 + 2] = (Math.random() - 0.5) * 80
      ph[i] = Math.random() * Math.PI * 2
    }
    return [pos, ph]
  }, [])

  useFrame((state) => {
    if (!pointsRef.current) return
    const time = state.clock.elapsedTime
    pointsRef.current.position.z = bikeZ

    const posAttr = pointsRef.current.geometry.attributes.position as THREE.BufferAttribute
    const array = posAttr.array as Float32Array

    for (let i = 0; i < count; i++) {
      array[i * 3 + 1] += Math.sin(time * 1.5 + phases[i]) * 0.003
      array[i * 3 + 0] += Math.cos(time * 0.8 + phases[i]) * 0.002
    }
    posAttr.needsUpdate = true
  })

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          args={[positions, 3]}
        />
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
function SkyDome({ bikeZ, progress }: { bikeZ: number; progress: number }) {
  const skyMatRef = useRef<THREE.MeshBasicMaterial>(null)
  const horizonMatRef = useRef<THREE.MeshBasicMaterial>(null)
  const starsRef = useRef<THREE.Points>(null)

  const starPositions = useMemo(() => {
    const count = 520
    const pos = new Float32Array(count * 3)
    for (let i = 0; i < count; i++) {
      const theta = Math.random() * Math.PI * 2
      const phi = Math.acos(Math.random() * 0.82 + 0.18)
      const r = 900
      pos[i * 3 + 0] = r * Math.sin(phi) * Math.cos(theta)
      pos[i * 3 + 1] = r * Math.cos(phi)
      pos[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta)
    }
    return pos
  }, [])

  useFrame(() => {
    const deepNightBlue = new THREE.Color('#090e21')
    const royalPurple = new THREE.Color('#140d2b')
    const obsidianNight = new THREE.Color('#04060f')

    const horizonBlue = new THREE.Color('#1e3a8a')
    const horizonPurple = new THREE.Color('#5b21b6')
    const horizonIndigo = new THREE.Color('#1e1b4b')

    const currentSky = new THREE.Color()
    const currentHorizon = new THREE.Color()

    if (progress < 0.5) {
      const t = progress / 0.5
      currentSky.lerpColors(deepNightBlue, royalPurple, t)
      currentHorizon.lerpColors(horizonBlue, horizonPurple, t)
    } else {
      const t = (progress - 0.5) / 0.5
      currentSky.lerpColors(royalPurple, obsidianNight, t)
      currentHorizon.lerpColors(horizonPurple, horizonIndigo, t)
    }

    if (skyMatRef.current) {
      skyMatRef.current.color.copy(currentSky)
    }
    if (horizonMatRef.current) {
      horizonMatRef.current.color.copy(currentHorizon)
    }

    if (starsRef.current) {
      ;(starsRef.current.material as THREE.PointsMaterial).opacity = 0.72 + progress * 0.25
    }
  })

  return (
    <group>
      {/* Main Night Sky Dome */}
      <mesh position={[0, -50, bikeZ]}>
        <sphereGeometry args={[1100, 32, 16]} />
        <meshBasicMaterial ref={skyMatRef} color="#090e21" side={THREE.BackSide} depthWrite={false} fog={false} />
      </mesh>

      {/* Blue-Purple Horizon Aura */}
      <mesh position={[0, -40, bikeZ]}>
        <cylinderGeometry args={[1050, 1050, 150, 32, 1, true]} />
        <meshBasicMaterial ref={horizonMatRef} color="#1e3a8a" side={THREE.BackSide} depthWrite={false} fog={false} transparent opacity={0.55} />
      </mesh>

      {/* Glowing Silver-Blue & Violet Moon */}
      <group position={[-110, 88, bikeZ - 280]}>
        <mesh>
          <sphereGeometry args={[13, 24, 24]} />
          <meshBasicMaterial color="#e0f2fe" depthWrite={false} fog={false} />
        </mesh>
        <mesh>
          <sphereGeometry args={[21, 18, 18]} />
          <meshBasicMaterial color="#818cf8" depthWrite={false} fog={false} transparent opacity={0.28} />
        </mesh>
        <mesh>
          <sphereGeometry args={[36, 14, 14]} />
          <meshBasicMaterial color="#4f46e5" depthWrite={false} fog={false} transparent opacity={0.12} />
        </mesh>
      </group>

      {/* Starlit Night Sky */}
      <points ref={starsRef} position={[0, 0, bikeZ]}>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            args={[starPositions, 3]}
          />
        </bufferGeometry>
        <pointsMaterial
          size={1.8}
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
        <mesh key={i} position={[cloud.pos[0], cloud.pos[1], bikeZ + cloud.pos[2]]} scale={[2.4, 0.7, 1.0]}>
          <sphereGeometry args={[cloud.r, 12, 8]} />
          <meshBasicMaterial color="#1e1b4b" depthWrite={false} fog={false} transparent opacity={cloud.o} />
        </mesh>
      ))}
    </group>
  )
}

export default function Environment3D({ progress, bikePosition }: EnvironmentProps) {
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
    const startFog = new THREE.Color('#090e21')
    const midFog = new THREE.Color('#181035')
    const endFog = new THREE.Color('#050814')

    const currentFog = new THREE.Color()
    if (progress < 0.5) {
      currentFog.lerpColors(startFog, midFog, progress / 0.5)
    } else {
      currentFog.lerpColors(midFog, endFog, (progress - 0.5) / 0.5)
    }

    if (scene.fog) {
      scene.fog.color.copy(currentFog)
    }
    if (scene.background instanceof THREE.Color) {
      scene.background.copy(currentFog)
    }

    if (dirLightRef.current) {
      dirLightRef.current.position.set(bikePosition[0] - 40, 55, bikePosition[2] + 65)
      dirLightRef.current.target.position.set(bikePosition[0], 0, bikePosition[2])
      dirLightRef.current.target.updateMatrixWorld()
      dirLightRef.current.intensity = 1.65
    }

    if (ambLightRef.current) {
      const startAmb = new THREE.Color('#312e81')
      const endAmb = new THREE.Color('#1e293b')
      const currentAmb = new THREE.Color().lerpColors(startAmb, endAmb, progress)
      ambLightRef.current.color.copy(currentAmb)
      ambLightRef.current.intensity = 1.15
    }
  })

  const bikeZ = bikePosition[2]

  return (
    <group>
      <SkyDome bikeZ={bikeZ} progress={progress} />
      <AtmosphereDust bikeZ={bikeZ} />

      <ambientLight ref={ambLightRef} intensity={1.15} color="#312e81" />

      {/* Cool Silver-Blue Moonlight */}
      <directionalLight
        ref={dirLightRef}
        intensity={1.65}
        color="#cbd5e1"
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-camera-near={1}
        shadow-camera-far={220}
        shadow-camera-left={-40}
        shadow-camera-right={40}
        shadow-camera-top={40}
        shadow-camera-bottom={-40}
        shadow-bias={-0.0004}
      />

      {/* Indigo-Blue Sky Fill */}
      <hemisphereLight
        color="#6366f1"
        groundColor="#090d16"
        intensity={0.75}
      />
    </group>
  )
}
