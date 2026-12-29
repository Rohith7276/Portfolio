import { useLayoutEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { Text } from './GameText'
import { createParisMaterials } from './parisMaterials'
import { liveSim } from './journeyStore'
import { ROAD_TOTAL_LENGTH } from './types'

const isSnowZoneZ = (z: number) =>
  (z <= -280 && z >= -500) || (z <= -990 && z >= -1520)

interface StaticInstancesProps {
  geometry: THREE.BufferGeometry
  material: THREE.Material
  matrices: THREE.Matrix4[]
}

function StaticInstances({ geometry, material, matrices }: StaticInstancesProps) {
  const meshRef = useRef<THREE.InstancedMesh>(null)

  useLayoutEffect(() => {
    const mesh = meshRef.current
    if (!mesh || matrices.length === 0) return
    for (let i = 0; i < matrices.length; i++) {
      mesh.setMatrixAt(i, matrices[i])
    }
    mesh.instanceMatrix.needsUpdate = true
  }, [matrices])

  if (matrices.length === 0) return null

  return (
    <instancedMesh
      ref={meshRef}
      args={[geometry, material, matrices.length]}
      frustumCulled={false}
    />
  )
}

function composeMat(
  px: number,
  py: number,
  pz: number,
  rx = 0,
  ry = 0,
  rz = 0,
  sx = 1,
  sy = 1,
  sz = 1
): THREE.Matrix4 {
  const m = new THREE.Matrix4()
  const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz))
  const v = new THREE.Vector3(px, py, pz)
  const s = new THREE.Vector3(sx, sy, sz)
  m.compose(v, q, s)
  return m
}

const LANDMARKS = [
  {
    title: 'Rohith',
    subtitle: 'Software Developer · Full-Stack & AI Engineer',
    tag: 'PORTFOLIO JOURNEY BEGINS',
    z: -75,
    color: '#60a5fa',
  },
  {
    title: 'REVA University · Dev Track',
    subtitle: 'Team Lead · 2nd Rank in Track · Mentorship',
    tag: 'LEADERSHIP & FOUNDATIONS · 2024',
    z: -340,
    color: '#818cf8',
  },
  {
    title: 'Professional Experience',
    subtitle: 'Zyvora Innovations · Specular Graphics · Dev Track',
    tag: 'FULL-STACK & BACKEND ENGINEERING',
    z: -590,
    color: '#a78bfa',
  },
  {
    title: 'Featured Projects',
    subtitle: 'Rapid Chat (RAG + WebRTC) · Tour De India (AI Travel)',
    tag: 'AI, REAL-TIME & FULL-STACK',
    z: -850,
    color: '#c084fc',
  },
  {
    title: 'Impact & Competitions',
    subtitle: '35% Faster APIs · 40% Faster UI · 12+ Fixes · Algo Rhythm',
    tag: 'MEASURABLE PRODUCTION OUTCOMES',
    z: -1110,
    color: '#818cf8',
  },
  {
    title: 'Technical Arsenal',
    subtitle: 'React · Next.js · Node.js · MongoDB · Redis · Docker · AWS',
    tag: 'FULL-STACK & CLOUD DEVOPS',
    z: -1310,
    color: '#38bdf8',
  },
  {
    title: 'Certifications & Awards',
    subtitle: 'AWS S3 Basics · MongoDB · Full-Stack Internship · REVA & GCEM',
    tag: 'VERIFIED CREDENTIALS & HONORS',
    z: -1460,
    color: '#a78bfa',
  },
  {
    title: 'Get in Touch',
    subtitle: 'rohith82005@gmail.com · Bangalore, India · LinkedIn · GitHub',
    tag: "LET'S BUILD SOMETHING EXTRAORDINARY",
    z: -1600,
    color: '#60a5fa',
  },
]

function StoryLandmark({
  title,
  subtitle,
  tag,
  color = '#60a5fa',
  materials,
}: {
  title: string
  subtitle: string
  tag: string
  color?: string
  materials: ReturnType<typeof createParisMaterials>
}) {
  return (
    <group>
      <mesh position={[-7.2, 3.8, 0]} material={materials.bridgeStone}>
        <boxGeometry args={[1.2, 7.6, 1.2]} />
      </mesh>
      <mesh position={[-7.2, 7.5, 0]} material={materials.curbStone}>
        <boxGeometry args={[1.4, 0.4, 1.4]} />
      </mesh>
      <mesh position={[-7.2, 8.0, 0]} material={materials.lampGlow}>
        <sphereGeometry args={[0.35, 12, 12]} />
      </mesh>

      <mesh position={[7.2, 3.8, 0]} material={materials.bridgeStone}>
        <boxGeometry args={[1.2, 7.6, 1.2]} />
      </mesh>
      <mesh position={[7.2, 7.5, 0]} material={materials.curbStone}>
        <boxGeometry args={[1.4, 0.4, 1.4]} />
      </mesh>
      <mesh position={[7.2, 8.0, 0]} material={materials.lampGlow}>
        <sphereGeometry args={[0.35, 12, 12]} />
      </mesh>

      <mesh position={[0, 7.2, 0]} material={materials.bridgeStone}>
        <boxGeometry args={[15.6, 1.6, 1.3]} />
      </mesh>

      <mesh position={[0, 7.2, 0.68]}>
        <boxGeometry args={[13.2, 1.9, 0.08]} />
        <meshBasicMaterial color="#050814" />
      </mesh>
      <mesh position={[0, 7.2, 0.7]} material={materials.scooterChrome}>
        <boxGeometry args={[13.3, 0.04, 0.04]} />
      </mesh>
      <mesh position={[0, 8.12, 0.7]} material={materials.scooterChrome}>
        <boxGeometry args={[13.3, 0.04, 0.04]} />
      </mesh>
      <mesh position={[0, 6.28, 0.7]} material={materials.scooterChrome}>
        <boxGeometry args={[13.3, 0.04, 0.04]} />
      </mesh>

      <Text
        position={[0, 7.72, 0.75]}
        fontSize={0.28}
        letterSpacing={0.18}
        color={color}
        anchorX="center"
        anchorY="middle"
      >
        {tag.toUpperCase()}
      </Text>

      <Text
        position={[0, 7.18, 0.75]}
        fontSize={0.88}
        letterSpacing={0.08}
        color="#ffffff"
        anchorX="center"
        anchorY="middle"
        outlineWidth={0.03}
        outlineColor="#020617"
      >
        {title.toUpperCase()}
      </Text>

      <Text
        position={[0, 6.64, 0.75]}
        fontSize={0.42}
        letterSpacing={0.05}
        color="#c4b5fd"
        anchorX="center"
        anchorY="middle"
      >
        {subtitle}
      </Text>
    </group>
  )
}

export default function ParisCity3D() {
  const materials = useMemo(() => createParisMaterials(), [])
  const landmarkRefs = useRef<(THREE.Group | null)[]>([])
  const boulevardWidth = 12

  // Shared unit geometries for instanced rendering (reduces ~2,200 draw calls to ~28!)
  const geos = useMemo(() => {
    return {
      dash: new THREE.PlaneGeometry(0.24, 4.6),
      lampBase: new THREE.CylinderGeometry(0.16, 0.24, 0.6, 10),
      lampPole: new THREE.CylinderGeometry(0.06, 0.11, 3.8, 10),
      lampArm: new THREE.BoxGeometry(1.05, 0.08, 0.1),
      lampHead: new THREE.BoxGeometry(0.48, 0.1, 0.28),
      lampDiffuser: new THREE.BoxGeometry(0.42, 0.07, 0.24),
      benchLeg: new THREE.BoxGeometry(0.08, 0.6, 0.45),
      benchSeat: new THREE.BoxGeometry(1.6, 0.06, 0.42),
      benchBack: new THREE.BoxGeometry(1.6, 0.32, 0.05),
      planter: new THREE.CylinderGeometry(0.72, 0.78, 0.16, 12),
      curbTrunk: new THREE.CylinderGeometry(0.11, 0.18, 3.1, 8),
      tallTrunk: new THREE.CylinderGeometry(0.22, 0.45, 8.4, 8),
      tallFlare: new THREE.CylinderGeometry(0.42, 0.72, 1.0, 8),
      unitSphere: new THREE.SphereGeometry(1, 14, 10),
      unitCone: new THREE.ConeGeometry(1, 1, 14),
    }
  }, [])

  // Precompute all instance transformation matrices once on mount
  const instances = useMemo(() => {
    const dash: THREE.Matrix4[] = []

    const lampBase: THREE.Matrix4[] = []
    const lampPole: THREE.Matrix4[] = []
    const lampArm: THREE.Matrix4[] = []
    const lampHead: THREE.Matrix4[] = []
    const lampDiffuser: THREE.Matrix4[] = []

    const benchLeg: THREE.Matrix4[] = []
    const benchSeat: THREE.Matrix4[] = []
    const benchBack: THREE.Matrix4[] = []

    const planter: THREE.Matrix4[] = []
    const curbTrunk: THREE.Matrix4[] = []
    const tallTrunk: THREE.Matrix4[] = []
    const tallFlare: THREE.Matrix4[] = []

    const canopyPineDark: THREE.Matrix4[] = []
    const canopyPineBlend: THREE.Matrix4[] = []
    const canopyPineWinter: THREE.Matrix4[] = []
    const canopyTreeFoliage: THREE.Matrix4[] = []
    const canopyTreeAutumn: THREE.Matrix4[] = []
    const canopyTreeTop: THREE.Matrix4[] = []
    const canopySnow: THREE.Matrix4[] = []

    const conePineDark: THREE.Matrix4[] = []
    const conePineBlend: THREE.Matrix4[] = []
    const conePineWinter: THREE.Matrix4[] = []
    const coneTreeTop: THREE.Matrix4[] = []
    const coneSnow: THREE.Matrix4[] = []

    // Center road dashes
    const dashCount = Math.ceil((ROAD_TOTAL_LENGTH + 200) / 10)
    for (let i = 0; i < dashCount; i++) {
      const dz = 40 - i * 10
      dash.push(composeMat(0, 0.052, dz, -Math.PI / 2, 0, 0))
    }

    const addPineTree = (px: number, pz: number, scale: number, isSnowy: boolean) => {
      tallTrunk.push(composeMat(px, 4.2 * scale, pz, 0, 0, 0, scale, scale, scale))
      tallFlare.push(composeMat(px, 0.5 * scale, pz, 0, 0, 0, scale, scale, scale))
      if (isSnowy) {
        canopySnow.push(composeMat(px, 0.25 * scale, pz, 0, 0, 0, 2.2 * 1.25 * scale, 2.2 * 0.34 * scale, 2.2 * 1.25 * scale))
      }
      const tiers = [
        { y: 5.2, r: 3.5, h: 4.8, bucket: isSnowy ? conePineWinter : conePineDark },
        { y: 8.0, r: 2.95, h: 4.4, bucket: isSnowy ? conePineWinter : conePineDark },
        { y: 10.6, r: 2.4, h: 4.0, bucket: conePineBlend },
        { y: 13.0, r: 1.85, h: 3.6, bucket: isSnowy ? conePineBlend : coneTreeTop },
        { y: 15.1, r: 1.25, h: 3.0, bucket: isSnowy ? conePineBlend : coneTreeTop },
      ]
      for (const tier of tiers) {
        tier.bucket.push(
          composeMat(px, tier.y * scale, pz, 0, 0, 0, tier.r * scale, tier.h * scale, tier.r * scale)
        )
        if (isSnowy) {
          coneSnow.push(
            composeMat(
              px,
              (tier.y + tier.h * 0.16) * scale,
              pz,
              0,
              0,
              0,
              tier.r * 0.88 * scale,
              tier.h * 0.74 * scale,
              tier.r * 0.88 * scale
            )
          )
        }
      }
    }

    const addForestTree = (px: number, pz: number, scale: number, variant: number, isSnowy: boolean) => {
      tallTrunk.push(composeMat(px, 4.6 * scale, pz, 0, 0, 0, scale, scale, scale))
      tallFlare.push(composeMat(px, 0.55 * scale, pz, 0, 0, 0, scale, scale, scale))
      if (isSnowy) {
        canopySnow.push(composeMat(px, 0.22 * scale, pz, 0, 0, 0, 2.1 * 1.2 * scale, 2.1 * 0.32 * scale, 2.1 * 1.2 * scale))
      }

      const lowerBucket = isSnowy
        ? canopyPineWinter
        : variant % 2 === 0
          ? canopyPineDark
          : canopyTreeFoliage
      const midBucket = isSnowy ? canopyPineBlend : canopyTreeAutumn
      const topBucket = isSnowy ? canopyPineBlend : canopyTreeTop

      lowerBucket.push(composeMat(px, 9.8 * scale, pz, 0, 0, 0, 3.45 * 1.08 * scale, 3.45 * 0.92 * scale, 3.45 * 1.08 * scale))
      midBucket.push(composeMat(px - 1.7 * scale, 9.1 * scale, pz + 1.15 * scale, 0, 0, 0, 2.45 * 1.02 * scale, 2.45 * 0.9 * scale, 2.45 * 1.02 * scale))
      midBucket.push(composeMat(px + 1.65 * scale, 9.3 * scale, pz - 1.05 * scale, 0, 0, 0, 2.55 * 1.02 * scale, 2.55 * 0.9 * scale, 2.55 * 1.02 * scale))
      topBucket.push(composeMat(px + 0.2 * scale, 12.2 * scale, pz + 0.1 * scale, 0, 0, 0, 2.45 * 1.05 * scale, 2.45 * 0.88 * scale, 2.45 * 1.05 * scale))

      if (isSnowy) {
        canopySnow.push(composeMat(px, 11.2 * scale, pz, 0, 0, 0, 3.25 * 1.06 * scale, 3.25 * 0.44 * scale, 3.25 * 1.06 * scale))
        canopySnow.push(composeMat(px - 1.7 * scale, 10.15 * scale, pz + 1.15 * scale, 0, 0, 0, 2.25 * 1.04 * scale, 2.25 * 0.42 * scale, 2.25 * 1.04 * scale))
        canopySnow.push(composeMat(px + 1.65 * scale, 10.35 * scale, pz - 1.05 * scale, 0, 0, 0, 2.35 * 1.04 * scale, 2.35 * 0.42 * scale, 2.35 * 1.04 * scale))
        canopySnow.push(composeMat(px + 0.2 * scale, 13.25 * scale, pz + 0.1 * scale, 0, 0, 0, 2.22 * 1.04 * scale, 2.22 * 0.44 * scale, 2.22 * 1.04 * scale))
      }
    }

    const addCurbTree = (px: number, py: number, pz: number, variant: number, isSnowy: boolean) => {
      planter.push(composeMat(px, py + 0.08, pz))
      curbTrunk.push(composeMat(px, py + 1.55, pz))
      if (isSnowy) {
        canopySnow.push(composeMat(px, py + 0.2, pz, 0, 0, 0, 0.78, 0.78 * 0.35, 0.78))
      }
      const baseBucket = isSnowy
        ? canopyPineWinter
        : variant % 2 === 0
          ? canopyTreeFoliage
          : canopyTreeAutumn
      const topBucket = isSnowy ? canopyPineBlend : canopyTreeTop

      baseBucket.push(composeMat(px, py + 3.55, pz, 0, 0, 0, 1.55 * 1.05, 1.55 * 0.92, 1.55 * 1.05))
      topBucket.push(composeMat(px - 0.45, py + 3.95, pz + 0.35, 0, 0, 0, 1.15 * 0.95, 1.15 * 0.88, 1.15 * 0.95))
      topBucket.push(composeMat(px + 0.45, py + 4.25, pz - 0.25, 0, 0, 0, 1.1 * 0.95, 1.1 * 0.85, 1.1 * 0.95))

      if (isSnowy) {
        canopySnow.push(composeMat(px, py + 4.18, pz, 0, 0, 0, 1.45 * 1.04, 1.45 * 0.45, 1.45 * 1.04))
        canopySnow.push(composeMat(px + 0.45, py + 4.72, pz - 0.25, 0, 0, 0, 1.02 * 1.02, 1.02 * 0.42, 1.02 * 1.02))
      }
    }

    const addLamp = (px: number, py: number, pz: number, armDir: number) => {
      lampBase.push(composeMat(px, py + 0.3, pz))
      lampPole.push(composeMat(px, py + 2.35, pz))
      lampArm.push(composeMat(px + armDir * 0.45, py + 4.18, pz, 0, 0, armDir * -0.25))
      lampHead.push(composeMat(px + armDir * 0.88, py + 4.3, pz))
      lampDiffuser.push(composeMat(px + armDir * 0.88, py + 4.22, pz))
    }

    const addBench = (px: number, py: number, pz: number, rotY: number) => {
      const cos = Math.cos(rotY)
      const sin = Math.sin(rotY)
      const worldPt = (lx: number, ly: number, lz: number): [number, number, number] => [
        px + lx * cos + lz * sin,
        py + ly,
        pz - lx * sin + lz * cos,
      ]
      const [l1x, l1y, l1z] = worldPt(-0.7, 0.3, 0)
      const [l2x, l2y, l2z] = worldPt(0.7, 0.3, 0)
      benchLeg.push(composeMat(l1x, l1y, l1z, 0, rotY, 0))
      benchLeg.push(composeMat(l2x, l2y, l2z, 0, rotY, 0))

      const [sx, sy, sz] = worldPt(0, 0.42, 0)
      benchSeat.push(composeMat(sx, sy, sz, 0, rotY, 0))

      // Combine bench rotation Y with backrest tilt X=0.2
      const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(0.2, rotY, 0, 'YXZ'))
      const [bx, by, bz] = worldPt(0, 0.7, -0.18)
      const bm = new THREE.Matrix4().compose(
        new THREE.Vector3(bx, by, bz),
        q,
        new THREE.Vector3(1, 1, 1)
      )
      benchBack.push(bm)
    }

    for (let i = 0; i < 118; i++) {
      const z = -i * 15 - 6
      const isSnowy = isSnowZoneZ(z)
      const nearOffset = boulevardWidth * 0.5 + 12 + (i % 3) * 3.2
      const midOffset = boulevardWidth * 0.5 + 22 + ((i * 2) % 5) * 2.4
      const farOffset = boulevardWidth * 0.5 + 34 + ((i * 3) % 4) * 3.0
      const scale1 = 0.95 + (i % 4) * 0.16
      const scale2 = 1.05 + ((i + 2) % 4) * 0.18
      const scale3 = 1.15 + ((i + 1) % 3) * 0.2

      // Right side tall trees
      if (i % 3 === 0) addForestTree(nearOffset, z, scale1, i, isSnowy)
      else addPineTree(nearOffset, z, scale1, isSnowy)

      addPineTree(midOffset, z - 6, scale2, isSnowy)

      if (i % 2 === 0) addPineTree(farOffset, z + 4, scale3, isSnowy)
      else addForestTree(farOffset, z + 4, scale3, i + 1, isSnowy)

      // Left side tall trees
      if (i % 3 === 1) addForestTree(-nearOffset, z - 3, scale1, i + 1, isSnowy)
      else addPineTree(-nearOffset, z - 3, scale1, isSnowy)

      addPineTree(-midOffset, z + 5, scale2, isSnowy)

      if (i % 2 === 1) addPineTree(-farOffset, z - 5, scale3, isSnowy)
      else addForestTree(-farOffset, z - 5, scale3, i, isSnowy)

      // Curbside boulevard trees
      addCurbTree(boulevardWidth * 0.5 + 2.4, 0.35, z - 5, i, isSnowy)
      addCurbTree(-boulevardWidth * 0.5 - 2.4, 0.35, z - 5, i + 1, isSnowy)

      // White LED street lamps
      if (i % 2 === 0) {
        addLamp(boulevardWidth * 0.5 + 1.8, 0.35, z, -1)
        addLamp(-boulevardWidth * 0.5 - 1.8, 0.35, z, 1)
      }

      // Park benches
      if (i % 4 === 0) {
        addBench(boulevardWidth * 0.5 + 3.8, 0.35, z - 2, -Math.PI / 2)
        addBench(-boulevardWidth * 0.5 - 3.8, 0.35, z - 2, Math.PI / 2)
      }
    }

    return {
      dash,
      lampBase,
      lampPole,
      lampArm,
      lampHead,
      lampDiffuser,
      benchLeg,
      benchSeat,
      benchBack,
      planter,
      curbTrunk,
      tallTrunk,
      tallFlare,
      canopyPineDark,
      canopyPineBlend,
      canopyPineWinter,
      canopyTreeFoliage,
      canopyTreeAutumn,
      canopyTreeTop,
      canopySnow,
      conePineDark,
      conePineBlend,
      conePineWinter,
      coneTreeTop,
      coneSnow,
    }
  }, [])

  const snowZones = useMemo(
    () => [
      { id: 'snow-zone-1', startZ: -280, endZ: -500 },
      { id: 'snow-zone-2', startZ: -990, endZ: -1520 },
    ],
    []
  )

  // Toggle landmark arch visibility by distance with zero React re-renders
  useFrame(() => {
    const cz = liveSim.z
    for (let i = 0; i < LANDMARKS.length; i++) {
      const grp = landmarkRefs.current[i]
      if (grp) {
        grp.visible = Math.abs(LANDMARKS[i].z - cz) < 320
      }
    }
  })

  return (
    <group>
      {/* 0. DEEP MIDNIGHT GROUND TERRAIN */}
      <mesh position={[0, -0.02, -ROAD_TOTAL_LENGTH * 0.5]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[320, ROAD_TOTAL_LENGTH + 600]} />
        <meshStandardMaterial color="#080c16" roughness={0.92} metalness={0.05} />
      </mesh>

      {/* 1. BLACK ASPHALT ROAD WITH WHITE STRIPES & SYMMETRIC SIDEWALKS */}
      <mesh
        position={[0, 0.04, -ROAD_TOTAL_LENGTH * 0.5]}
        rotation={[-Math.PI / 2, 0, 0]}
        material={materials.roadAsphalt}
        receiveShadow
      >
        <planeGeometry args={[boulevardWidth, ROAD_TOTAL_LENGTH + 600]} />
      </mesh>

      <mesh
        position={[-boulevardWidth * 0.46, 0.05, -ROAD_TOTAL_LENGTH * 0.5]}
        rotation={[-Math.PI / 2, 0, 0]}
        material={materials.roadLine}
      >
        <planeGeometry args={[0.16, ROAD_TOTAL_LENGTH + 600]} />
      </mesh>
      <mesh
        position={[boulevardWidth * 0.46, 0.05, -ROAD_TOTAL_LENGTH * 0.5]}
        rotation={[-Math.PI / 2, 0, 0]}
        material={materials.roadLine}
      >
        <planeGeometry args={[0.16, ROAD_TOTAL_LENGTH + 600]} />
      </mesh>

      {/* Instanced Dashed Center Stripes */}
      <StaticInstances geometry={geos.dash} material={materials.roadLine} matrices={instances.dash} />

      {/* Left & Right Stone Curbs */}
      <mesh position={[-boulevardWidth * 0.5, 0.12, -ROAD_TOTAL_LENGTH * 0.5]} material={materials.curbStone}>
        <boxGeometry args={[0.35, 0.22, ROAD_TOTAL_LENGTH + 600]} />
      </mesh>
      <mesh position={[boulevardWidth * 0.5, 0.12, -ROAD_TOTAL_LENGTH * 0.5]} material={materials.curbStone}>
        <boxGeometry args={[0.35, 0.22, ROAD_TOTAL_LENGTH + 600]} />
      </mesh>

      {/* Symmetrical Left & Right Pedestrian Sidewalks */}
      <mesh position={[-boulevardWidth * 0.5 - 5, 0.16, -ROAD_TOTAL_LENGTH * 0.5]} material={materials.pavement} receiveShadow>
        <boxGeometry args={[10, 0.32, ROAD_TOTAL_LENGTH + 600]} />
      </mesh>
      <mesh position={[boulevardWidth * 0.5 + 5, 0.16, -ROAD_TOTAL_LENGTH * 0.5]} material={materials.pavement} receiveShadow>
        <boxGeometry args={[10, 0.32, ROAD_TOTAL_LENGTH + 600]} />
      </mesh>

      {/* 2. MILESTONE LANDMARK ARCHES */}
      {LANDMARKS.map((lm, idx) => (
        <group
          key={lm.title}
          ref={(el) => {
            landmarkRefs.current[idx] = el
          }}
          position={[0, 0, lm.z]}
        >
          <StoryLandmark
            title={lm.title}
            subtitle={lm.subtitle}
            tag={lm.tag}
            color={lm.color}
            materials={materials}
          />
        </group>
      ))}

      {/* 3. SYMMETRIC SNOWY TERRAIN & SIDEWALKS IN SNOW WORLDS */}
      {snowZones.map((zone) => {
        const len = Math.abs(zone.endZ - zone.startZ)
        const centerZ = (zone.startZ + zone.endZ) * 0.5
        return (
          <group key={zone.id}>
            <mesh position={[55, 0.03, centerZ]} rotation={[-Math.PI / 2, 0, 0]} material={materials.snowGroundMat} receiveShadow>
              <planeGeometry args={[120, len]} />
            </mesh>
            <mesh position={[-55, 0.03, centerZ]} rotation={[-Math.PI / 2, 0, 0]} material={materials.snowGroundMat} receiveShadow>
              <planeGeometry args={[120, len]} />
            </mesh>
            <mesh position={[boulevardWidth * 0.5 + 5, 0.33, centerZ]} material={materials.snowMat} receiveShadow>
              <boxGeometry args={[10, 0.05, len]} />
            </mesh>
            <mesh position={[-boulevardWidth * 0.5 - 5, 0.33, centerZ]} material={materials.snowMat} receiveShadow>
              <boxGeometry args={[10, 0.05, len]} />
            </mesh>
            <mesh position={[boulevardWidth * 0.5 + 1.2, 0.38, centerZ]} material={materials.snowMat}>
              <boxGeometry args={[1.4, 0.18, len]} />
            </mesh>
            <mesh position={[-boulevardWidth * 0.5 - 1.2, 0.38, centerZ]} material={materials.snowMat}>
              <boxGeometry args={[1.4, 0.18, len]} />
            </mesh>
          </group>
        )
      })}

      {/* 4. INSTANCED FOREST TREES, BOULEVARD TREES, STREET LAMPS & BENCHES */}
      <StaticInstances geometry={geos.lampBase} material={materials.lampPost} matrices={instances.lampBase} />
      <StaticInstances geometry={geos.lampPole} material={materials.lampPost} matrices={instances.lampPole} />
      <StaticInstances geometry={geos.lampArm} material={materials.lampPost} matrices={instances.lampArm} />
      <StaticInstances geometry={geos.lampHead} material={materials.lampPost} matrices={instances.lampHead} />
      <StaticInstances geometry={geos.lampDiffuser} material={materials.lampGlow} matrices={instances.lampDiffuser} />

      <StaticInstances geometry={geos.benchLeg} material={materials.lampPost} matrices={instances.benchLeg} />
      <StaticInstances geometry={geos.benchSeat} material={materials.treeTrunk} matrices={instances.benchSeat} />
      <StaticInstances geometry={geos.benchBack} material={materials.treeTrunk} matrices={instances.benchBack} />

      <StaticInstances geometry={geos.planter} material={materials.lampPost} matrices={instances.planter} />
      <StaticInstances geometry={geos.curbTrunk} material={materials.treeTrunk} matrices={instances.curbTrunk} />
      <StaticInstances geometry={geos.tallTrunk} material={materials.treeTrunk} matrices={instances.tallTrunk} />
      <StaticInstances geometry={geos.tallFlare} material={materials.treeTrunk} matrices={instances.tallFlare} />

      <StaticInstances geometry={geos.unitSphere} material={materials.pineDark} matrices={instances.canopyPineDark} />
      <StaticInstances geometry={geos.unitSphere} material={materials.pineBlend} matrices={instances.canopyPineBlend} />
      <StaticInstances geometry={geos.unitSphere} material={materials.pineWinter} matrices={instances.canopyPineWinter} />
      <StaticInstances geometry={geos.unitSphere} material={materials.treeFoliage} matrices={instances.canopyTreeFoliage} />
      <StaticInstances geometry={geos.unitSphere} material={materials.treeFoliageAutumn} matrices={instances.canopyTreeAutumn} />
      <StaticInstances geometry={geos.unitSphere} material={materials.treeFoliageTop} matrices={instances.canopyTreeTop} />
      <StaticInstances geometry={geos.unitSphere} material={materials.snowMat} matrices={instances.canopySnow} />

      <StaticInstances geometry={geos.unitCone} material={materials.pineDark} matrices={instances.conePineDark} />
      <StaticInstances geometry={geos.unitCone} material={materials.pineBlend} matrices={instances.conePineBlend} />
      <StaticInstances geometry={geos.unitCone} material={materials.pineWinter} matrices={instances.conePineWinter} />
      <StaticInstances geometry={geos.unitCone} material={materials.treeFoliageTop} matrices={instances.coneTreeTop} />
      <StaticInstances geometry={geos.unitCone} material={materials.snowMat} matrices={instances.coneSnow} />
    </group>
  )
}
