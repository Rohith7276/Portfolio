import { useMemo } from 'react'
import { Text } from './GameText'
import { createParisMaterials } from './parisMaterials'
import { ROAD_TOTAL_LENGTH } from './types'

interface ParisCityProps {
  currentZ: number
}

// Sleek White LED Street Lamp
function ParisStreetLamp({
  position,
  armDir = 1,
  withLight = false,
}: {
  position: [number, number, number]
  armDir?: number
  withLight?: boolean
}) {
  const materials = useMemo(() => createParisMaterials(), [])
  return (
    <group position={position}>
      {/* Base */}
      <mesh position={[0, 0.3, 0]} material={materials.lampPost}>
        <cylinderGeometry args={[0.16, 0.24, 0.6, 14]} />
      </mesh>
      {/* Tapered Column */}
      <mesh position={[0, 2.35, 0]} material={materials.lampPost}>
        <cylinderGeometry args={[0.06, 0.11, 3.8, 12]} />
      </mesh>
      {/* Angled Arm reaching slightly over sidewalk/road */}
      <mesh
        position={[armDir * 0.45, 4.18, 0]}
        rotation={[0, 0, armDir * -0.25]}
        material={materials.lampPost}
      >
        <boxGeometry args={[1.05, 0.08, 0.1]} />
      </mesh>
      {/* Crisp White LED Head Housing */}
      <mesh position={[armDir * 0.88, 4.3, 0]} material={materials.lampPost}>
        <boxGeometry args={[0.48, 0.1, 0.28]} />
      </mesh>
      {/* Pure White Glowing Diffuser */}
      <mesh position={[armDir * 0.88, 4.22, 0]} material={materials.lampGlow}>
        <boxGeometry args={[0.42, 0.07, 0.24]} />
      </mesh>
      {withLight && (
        <pointLight
          position={[armDir * 0.88, 3.9, 0]}
          color="#ffffff"
          intensity={2.4}
          distance={20}
          decay={1.6}
        />
      )}
    </group>
  )
}

// Smooth Blended Boulevard Tree (with optional snow cap)
function ParisBoulevardTree({
  position,
  variant = 0,
  isSnowy = false,
}: {
  position: [number, number, number]
  variant?: number
  isSnowy?: boolean
}) {
  const materials = useMemo(() => createParisMaterials(), [])
  const baseMat = isSnowy
    ? materials.pineWinter
    : variant % 2 === 0
      ? materials.treeFoliage
      : materials.treeFoliageAutumn
  const topMat = isSnowy ? materials.pineBlend : materials.treeFoliageTop

  return (
    <group position={position}>
      <mesh position={[0, 0.08, 0]} material={materials.lampPost}>
        <cylinderGeometry args={[0.72, 0.78, 0.16, 18]} />
      </mesh>
      {isSnowy && (
        <mesh position={[0, 0.2, 0]} scale={[1, 0.35, 1]} material={materials.snowMat}>
          <sphereGeometry args={[0.78, 16, 12]} />
        </mesh>
      )}
      <mesh position={[0, 1.55, 0]} material={materials.treeTrunk} castShadow>
        <cylinderGeometry args={[0.11, 0.18, 3.1, 12]} />
      </mesh>

      {/* Smooth layered overlapping foliage spheres */}
      <mesh position={[0, 3.55, 0]} scale={[1.05, 0.92, 1.05]} material={baseMat} castShadow>
        <sphereGeometry args={[1.55, 22, 16]} />
      </mesh>
      <mesh position={[-0.45, 3.95, 0.35]} scale={[0.95, 0.88, 0.95]} material={topMat} castShadow>
        <sphereGeometry args={[1.15, 20, 14]} />
      </mesh>
      <mesh position={[0.45, 4.25, -0.25]} scale={[0.95, 0.85, 0.95]} material={topMat} castShadow>
        <sphereGeometry args={[1.1, 20, 14]} />
      </mesh>

      {isSnowy && (
        <>
          <mesh position={[0, 4.18, 0]} scale={[1.04, 0.45, 1.04]} material={materials.snowMat}>
            <sphereGeometry args={[1.45, 20, 14]} />
          </mesh>
          <mesh position={[0.45, 4.72, -0.25]} scale={[1.02, 0.42, 1.02]} material={materials.snowMat}>
            <sphereGeometry args={[1.02, 18, 12]} />
          </mesh>
        </>
      )}
    </group>
  )
}

// Park Bench
function StreetBench({
  position,
  rotation = [0, 0, 0],
}: {
  position: [number, number, number]
  rotation?: [number, number, number]
}) {
  const materials = useMemo(() => createParisMaterials(), [])
  return (
    <group position={position} rotation={rotation}>
      <mesh position={[-0.7, 0.3, 0]} material={materials.lampPost}>
        <boxGeometry args={[0.08, 0.6, 0.45]} />
      </mesh>
      <mesh position={[0.7, 0.3, 0]} material={materials.lampPost}>
        <boxGeometry args={[0.08, 0.6, 0.45]} />
      </mesh>
      <mesh position={[0, 0.42, 0]} material={materials.treeTrunk}>
        <boxGeometry args={[1.6, 0.06, 0.42]} />
      </mesh>
      <mesh position={[0, 0.7, -0.18]} rotation={[0.2, 0, 0]} material={materials.treeTrunk}>
        <boxGeometry args={[1.6, 0.32, 0.05]} />
      </mesh>
    </group>
  )
}

// Smooth Multi-Tiered Tall Evergreen Pine (blended shades + smooth 28-segment cones + smooth snow caps)
function TallPineTree({
  position,
  scale = 1,
  isSnowy = false,
}: {
  position: [number, number, number]
  scale?: number
  isSnowy?: boolean
}) {
  const materials = useMemo(() => createParisMaterials(), [])

  const tiers = [
    { y: 5.2, r: 3.5, h: 4.8, mat: isSnowy ? materials.pineWinter : materials.pineDark },
    { y: 8.0, r: 2.95, h: 4.4, mat: isSnowy ? materials.pineWinter : materials.pineDark },
    { y: 10.6, r: 2.4, h: 4.0, mat: isSnowy ? materials.pineBlend : materials.pineBlend },
    { y: 13.0, r: 1.85, h: 3.6, mat: isSnowy ? materials.pineBlend : materials.treeFoliageTop },
    { y: 15.1, r: 1.25, h: 3.0, mat: isSnowy ? materials.pineBlend : materials.treeFoliageTop },
  ]

  return (
    <group position={position} scale={scale}>
      {/* Smooth Tapered Trunk + Root Flare */}
      <mesh position={[0, 4.2, 0]} material={materials.treeTrunk} castShadow>
        <cylinderGeometry args={[0.22, 0.45, 8.4, 14]} />
      </mesh>
      <mesh position={[0, 0.5, 0]} material={materials.treeTrunk}>
        <cylinderGeometry args={[0.42, 0.72, 1.0, 14]} />
      </mesh>

      {isSnowy && (
        <mesh position={[0, 0.25, 0]} scale={[1.25, 0.34, 1.25]} material={materials.snowMat}>
          <sphereGeometry args={[2.2, 18, 12]} />
        </mesh>
      )}

      {tiers.map((tier, idx) => (
        <group key={idx} position={[0, tier.y, 0]}>
          <mesh material={tier.mat} castShadow receiveShadow>
            <coneGeometry args={[tier.r, tier.h, 28]} />
          </mesh>
          {isSnowy && (
            <mesh position={[0, tier.h * 0.16, 0]} material={materials.snowMat}>
              <coneGeometry args={[tier.r * 0.88, tier.h * 0.74, 28]} />
            </mesh>
          )}
        </group>
      ))}
    </group>
  )
}

// Smooth Blended Organic Broadleaf Forest Tree (high-segment spheres + color gradient blend)
function TallForestTree({
  position,
  scale = 1,
  variant = 0,
  isSnowy = false,
}: {
  position: [number, number, number]
  scale?: number
  variant?: number
  isSnowy?: boolean
}) {
  const materials = useMemo(() => createParisMaterials(), [])
  const lowerMat = isSnowy
    ? materials.pineWinter
    : variant % 2 === 0
      ? materials.pineDark
      : materials.treeFoliage
  const midMat = isSnowy ? materials.pineBlend : materials.treeFoliageAutumn
  const topMat = isSnowy ? materials.pineBlend : materials.treeFoliageTop

  return (
    <group position={position} scale={scale}>
      {/* Smooth Trunk & Flare */}
      <mesh position={[0, 4.6, 0]} material={materials.treeTrunk} castShadow>
        <cylinderGeometry args={[0.24, 0.48, 9.2, 14]} />
      </mesh>
      <mesh position={[0, 0.55, 0]} material={materials.treeTrunk}>
        <cylinderGeometry args={[0.45, 0.78, 1.1, 14]} />
      </mesh>

      {isSnowy && (
        <mesh position={[0, 0.22, 0]} scale={[1.2, 0.32, 1.2]} material={materials.snowMat}>
          <sphereGeometry args={[2.1, 18, 12]} />
        </mesh>
      )}

      {/* Smoothly Blended Multi-Crown Canopy */}
      <mesh position={[0, 9.8, 0]} scale={[1.08, 0.92, 1.08]} material={lowerMat} castShadow>
        <sphereGeometry args={[3.45, 24, 18]} />
      </mesh>
      <mesh position={[-1.7, 9.1, 1.15]} scale={[1.02, 0.9, 1.02]} material={midMat} castShadow>
        <sphereGeometry args={[2.45, 22, 16]} />
      </mesh>
      <mesh position={[1.65, 9.3, -1.05]} scale={[1.02, 0.9, 1.02]} material={midMat} castShadow>
        <sphereGeometry args={[2.55, 22, 16]} />
      </mesh>
      <mesh position={[0.2, 12.2, 0.1]} scale={[1.05, 0.88, 1.05]} material={topMat} castShadow>
        <sphereGeometry args={[2.45, 22, 16]} />
      </mesh>

      {/* Smooth Rounded Snow Caps */}
      {isSnowy && (
        <>
          <mesh position={[0, 11.2, 0]} scale={[1.06, 0.44, 1.06]} material={materials.snowMat}>
            <sphereGeometry args={[3.25, 22, 14]} />
          </mesh>
          <mesh position={[-1.7, 10.15, 1.15]} scale={[1.04, 0.42, 1.04]} material={materials.snowMat}>
            <sphereGeometry args={[2.25, 20, 12]} />
          </mesh>
          <mesh position={[1.65, 10.35, -1.05]} scale={[1.04, 0.42, 1.04]} material={materials.snowMat}>
            <sphereGeometry args={[2.35, 20, 12]} />
          </mesh>
          <mesh position={[0.2, 13.25, 0.1]} scale={[1.04, 0.44, 1.04]} material={materials.snowMat}>
            <sphereGeometry args={[2.22, 20, 12]} />
          </mesh>
        </>
      )}
    </group>
  )
}

// Overhead Milestone Gantry Arch (Dark Indigo/Slate & Blue-Purple Night Accent)
function StoryLandmark({
  title,
  subtitle,
  tag,
  position,
  color = '#60a5fa',
}: {
  title: string
  subtitle: string
  tag: string
  position: [number, number, number]
  color?: string
}) {
  const materials = useMemo(() => createParisMaterials(), [])
  return (
    <group position={position}>
      <mesh position={[-7.2, 3.8, 0]} material={materials.bridgeStone}>
        <boxGeometry args={[1.2, 7.6, 1.2]} />
      </mesh>
      <mesh position={[-7.2, 7.5, 0]} material={materials.curbStone}>
        <boxGeometry args={[1.4, 0.4, 1.4]} />
      </mesh>
      <mesh position={[-7.2, 8.0, 0]} material={materials.lampGlow}>
        <sphereGeometry args={[0.35, 16, 16]} />
      </mesh>

      <mesh position={[7.2, 3.8, 0]} material={materials.bridgeStone}>
        <boxGeometry args={[1.2, 7.6, 1.2]} />
      </mesh>
      <mesh position={[7.2, 7.5, 0]} material={materials.curbStone}>
        <boxGeometry args={[1.4, 0.4, 1.4]} />
      </mesh>
      <mesh position={[7.2, 8.0, 0]} material={materials.lampGlow}>
        <sphereGeometry args={[0.35, 16, 16]} />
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

const isSnowZoneZ = (z: number) =>
  (z <= -280 && z >= -500) || (z <= -990 && z >= -1520)

export default function ParisCity3D({ currentZ }: ParisCityProps) {
  const materials = useMemo(() => createParisMaterials(), [])
  const boulevardWidth = 12
  const cullDist = 280

  // Symmetric forest clusters for BOTH right side and left side across 1600m
  const forestRows = useMemo(() => {
    return Array.from({ length: 118 }).map((_, i) => {
      const z = -i * 15 - 6
      return {
        id: i,
        z,
        isSnowy: isSnowZoneZ(z),
        nearOffset: boulevardWidth * 0.5 + 12 + (i % 3) * 3.2,
        midOffset: boulevardWidth * 0.5 + 22 + ((i * 2) % 5) * 2.4,
        farOffset: boulevardWidth * 0.5 + 34 + ((i * 3) % 4) * 3.0,
        scale1: 0.95 + (i % 4) * 0.16,
        scale2: 1.05 + ((i + 2) % 4) * 0.18,
        scale3: 1.15 + ((i + 1) % 3) * 0.2,
      }
    })
  }, [])

  // White dashed center road stripes every 10 meters
  const centerDashes = useMemo(() => {
    const count = Math.ceil((ROAD_TOTAL_LENGTH + 200) / 10)
    return Array.from({ length: count }).map((_, i) => 40 - i * 10)
  }, [])

  const snowZones = useMemo(
    () => [
      { id: 'snow-zone-1', startZ: -280, endZ: -500 },
      { id: 'snow-zone-2', startZ: -990, endZ: -1520 },
    ],
    []
  )

  return (
    <group>
      {/* ========================================================
          0. DEEP MIDNIGHT GROUND TERRAIN (Symmetric Left & Right)
      ======================================================== */}
      <mesh position={[0, -0.02, -ROAD_TOTAL_LENGTH * 0.5]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[320, ROAD_TOTAL_LENGTH + 600]} />
        <meshStandardMaterial color="#080c16" roughness={0.92} metalness={0.05} />
      </mesh>

      {/* ========================================================
          1. BLACK ASPHALT ROAD WITH WHITE STRIPES & SYMMETRIC SIDEWALKS
      ======================================================== */}
      {/* Pitch-Black Roadway */}
      <mesh
        position={[0, 0.04, -ROAD_TOTAL_LENGTH * 0.5]}
        rotation={[-Math.PI / 2, 0, 0]}
        material={materials.roadAsphalt}
        receiveShadow
      >
        <planeGeometry args={[boulevardWidth, ROAD_TOTAL_LENGTH + 600]} />
      </mesh>

      {/* Solid White Edge Stripes */}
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

      {/* Dashed White Center Stripes */}
      {centerDashes.map((dz, idx) => {
        if (Math.abs(dz - currentZ) > cullDist) return null
        return (
          <mesh
            key={`dash-${idx}`}
            position={[0, 0.052, dz]}
            rotation={[-Math.PI / 2, 0, 0]}
            material={materials.roadLine}
          >
            <planeGeometry args={[0.24, 4.6]} />
          </mesh>
        )
      })}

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

      {/* ========================================================
          2. MILESTONE LANDMARK ARCHES (Blue-Black-Purple Night Theme)
      ======================================================== */}
      <StoryLandmark
        title="Rohith"
        subtitle="Software Developer · Full-Stack & AI Engineer"
        tag="PORTFOLIO JOURNEY BEGINS"
        position={[0, 0, -75]}
        color="#60a5fa"
      />
      <StoryLandmark
        title="REVA University · Dev Track"
        subtitle="Team Lead · 2nd Rank in Track · Mentorship"
        tag="LEADERSHIP & FOUNDATIONS · 2024"
        position={[0, 0, -340]}
        color="#818cf8"
      />
      <StoryLandmark
        title="Professional Experience"
        subtitle="Zyvora Innovations · Specular Graphics · Dev Track"
        tag="FULL-STACK & BACKEND ENGINEERING"
        position={[0, 0, -590]}
        color="#a78bfa"
      />
      <StoryLandmark
        title="Featured Projects"
        subtitle="Rapid Chat (RAG + WebRTC) · Tour De India (AI Travel)"
        tag="AI, REAL-TIME & FULL-STACK"
        position={[0, 0, -850]}
        color="#c084fc"
      />
      <StoryLandmark
        title="Impact & Competitions"
        subtitle="35% Faster APIs · 40% Faster UI · 12+ Fixes · Algo Rhythm"
        tag="MEASURABLE PRODUCTION OUTCOMES"
        position={[0, 0, -1110]}
        color="#818cf8"
      />
      <StoryLandmark
        title="Technical Arsenal"
        subtitle="React · Next.js · Node.js · MongoDB · Redis · Docker · AWS"
        tag="FULL-STACK & CLOUD DEVOPS"
        position={[0, 0, -1310]}
        color="#38bdf8"
      />
      <StoryLandmark
        title="Certifications & Awards"
        subtitle="AWS S3 Basics · MongoDB · Full-Stack Internship · REVA & GCEM"
        tag="VERIFIED CREDENTIALS & HONORS"
        position={[0, 0, -1460]}
        color="#a78bfa"
      />
      <StoryLandmark
        title="Get in Touch"
        subtitle="rohith82005@gmail.com · Bangalore, India · LinkedIn · GitHub"
        tag="LET'S BUILD SOMETHING EXTRAORDINARY"
        position={[0, 0, -1600]}
        color="#60a5fa"
      />

      {/* ========================================================
          3. SYMMETRIC SNOWY TERRAIN & SIDEWALKS IN SNOW WORLDS
      ======================================================== */}
      {snowZones.map((zone) => {
        const len = Math.abs(zone.endZ - zone.startZ)
        const centerZ = (zone.startZ + zone.endZ) * 0.5
        return (
          <group key={zone.id}>
            {/* Snow-covered ground on BOTH right & left */}
            <mesh position={[55, 0.03, centerZ]} rotation={[-Math.PI / 2, 0, 0]} material={materials.snowGroundMat} receiveShadow>
              <planeGeometry args={[120, len]} />
            </mesh>
            <mesh position={[-55, 0.03, centerZ]} rotation={[-Math.PI / 2, 0, 0]} material={materials.snowGroundMat} receiveShadow>
              <planeGeometry args={[120, len]} />
            </mesh>
            {/* Snow-dusted sidewalks & snowbanks on BOTH sides */}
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

      {/* ========================================================
          4. SMOOTH TALL TREES & WHITE STREET LAMPS ON BOTH SIDES
      ======================================================== */}
      {forestRows.map((t) => {
        if (Math.abs(t.z - currentZ) > cullDist) return null
        return (
          <group key={t.id}>
            {/* RIGHT SIDE TALL TREES */}
            {t.id % 3 === 0 ? (
              <TallForestTree
                position={[t.nearOffset, 0, t.z]}
                scale={t.scale1}
                variant={t.id}
                isSnowy={t.isSnowy}
              />
            ) : (
              <TallPineTree
                position={[t.nearOffset, 0, t.z]}
                scale={t.scale1}
                isSnowy={t.isSnowy}
              />
            )}
            <TallPineTree
              position={[t.midOffset, 0, t.z - 6]}
              scale={t.scale2}
              isSnowy={t.isSnowy}
            />
            {t.id % 2 === 0 ? (
              <TallPineTree
                position={[t.farOffset, 0, t.z + 4]}
                scale={t.scale3}
                isSnowy={t.isSnowy}
              />
            ) : (
              <TallForestTree
                position={[t.farOffset, 0, t.z + 4]}
                scale={t.scale3}
                variant={t.id + 1}
                isSnowy={t.isSnowy}
              />
            )}

            {/* LEFT SIDE TALL TREES (Mirrored Symmetry, No Compound Wall) */}
            {t.id % 3 === 1 ? (
              <TallForestTree
                position={[-t.nearOffset, 0, t.z - 3]}
                scale={t.scale1}
                variant={t.id + 1}
                isSnowy={t.isSnowy}
              />
            ) : (
              <TallPineTree
                position={[-t.nearOffset, 0, t.z - 3]}
                scale={t.scale1}
                isSnowy={t.isSnowy}
              />
            )}
            <TallPineTree
              position={[-t.midOffset, 0, t.z + 5]}
              scale={t.scale2}
              isSnowy={t.isSnowy}
            />
            {t.id % 2 === 1 ? (
              <TallPineTree
                position={[-t.farOffset, 0, t.z - 5]}
                scale={t.scale3}
                isSnowy={t.isSnowy}
              />
            ) : (
              <TallForestTree
                position={[-t.farOffset, 0, t.z - 5]}
                scale={t.scale3}
                variant={t.id}
                isSnowy={t.isSnowy}
              />
            )}

            {/* CURBSIDE TREES (Both Left & Right) */}
            <ParisBoulevardTree
              position={[boulevardWidth * 0.5 + 2.4, 0.35, t.z - 5]}
              variant={t.id}
              isSnowy={t.isSnowy}
            />
            <ParisBoulevardTree
              position={[-boulevardWidth * 0.5 - 2.4, 0.35, t.z - 5]}
              variant={t.id + 1}
              isSnowy={t.isSnowy}
            />

            {/* WHITE STREET LAMPS (Both Left & Right) */}
            {t.id % 2 === 0 && (
              <>
                <ParisStreetLamp
                  position={[boulevardWidth * 0.5 + 1.8, 0.35, t.z]}
                  armDir={-1}
                  withLight={t.id % 4 === 0}
                />
                <ParisStreetLamp
                  position={[-boulevardWidth * 0.5 - 1.8, 0.35, t.z]}
                  armDir={1}
                  withLight={t.id % 4 === 2}
                />
              </>
            )}

            {/* PARK BENCHES (Both Left & Right) */}
            {t.id % 4 === 0 && (
              <>
                <StreetBench position={[boulevardWidth * 0.5 + 3.8, 0.35, t.z - 2]} rotation={[0, -Math.PI / 2, 0]} />
                <StreetBench position={[-boulevardWidth * 0.5 - 3.8, 0.35, t.z - 2]} rotation={[0, Math.PI / 2, 0]} />
              </>
            )}
          </group>
        )
      })}
    </group>
  )
}
