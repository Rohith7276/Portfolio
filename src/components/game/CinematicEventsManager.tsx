import { useRef, useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import { Text } from './GameText'
import * as THREE from 'three'
import { journeyStore, INNOVATION_SPARKS, liveSim } from './journeyStore'
import { audioEngine } from '../../utils/audio'
import { getRoadIconTexture, type RoadIconKey } from './techIconTextures'

function createRadialGlowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas')
  canvas.width = 64
  canvas.height = 64
  const ctx = canvas.getContext('2d')!
  const grad = ctx.createRadialGradient(32, 32, 2, 32, 32, 32)
  grad.addColorStop(0, 'rgba(255,255,255,0.9)')
  grad.addColorStop(0.35, 'rgba(255,255,255,0.35)')
  grad.addColorStop(1, 'rgba(255,255,255,0)')
  ctx.fillStyle = grad
  ctx.fillRect(0, 0, 64, 64)
  return new THREE.CanvasTexture(canvas)
}

export default function CinematicEventsManager() {
  // Pooled burst particles (zero React re-renders)
  const burstParticlesRef = useRef<THREE.Points>(null)
  const burstMatRef = useRef<THREE.PointsMaterial>(null)
  const burstActive = useRef(false)
  const burstProgress = useRef(0)

  // Last collected spark tracking to prevent double audio
  const lastTriggeredSpark = useRef<string | null>(null)

  // Snow particles & group refs
  const snowGroupRef = useRef<THREE.Group>(null)
  const snowGeoRef = useRef<THREE.BufferGeometry>(null)

  // Distance-culled section groups
  const tunnelGroupRef = useRef<THREE.Group>(null)
  const bridgeGroupRef = useRef<THREE.Group>(null)
  const portalsGroupRef = useRef<THREE.Group>(null)
  const skillsGroupRef = useRef<THREE.Group>(null)

  // Refs for per-frame material / visibility updates without React re-renders
  const tunnelArchNeonMats = useRef<(THREE.MeshStandardMaterial | null)[]>([])
  const bridgeSegMats = useRef<(THREE.MeshStandardMaterial | null)[]>([])
  const sparkOrbMats = useRef<(THREE.MeshStandardMaterial | null)[]>([])
  const sparkRingMats = useRef<(THREE.MeshBasicMaterial | null)[]>([])
  const sparkIconMats = useRef<(THREE.SpriteMaterial | null)[]>([])
  const sparkGroupRefs = useRef<(THREE.Group | null)[]>([])

  const glowTex = useMemo(() => createRadialGlowTexture(), [])

  // Shared reusable materials
  const mats = useMemo(() => {
    return {
      neonCyan: new THREE.MeshStandardMaterial({
        color: '#38bdf8',
        emissive: '#0284c7',
        emissiveIntensity: 2.5,
      }),
      neonGold: new THREE.MeshStandardMaterial({
        color: '#a855f7',
        emissive: '#7e22ce',
        emissiveIntensity: 2.8,
      }),
      neonPurple: new THREE.MeshStandardMaterial({
        color: '#c084fc',
        emissive: '#7e22ce',
        emissiveIntensity: 2.4,
      }),
      neonEmerald: new THREE.MeshStandardMaterial({
        color: '#34d399',
        emissive: '#059669',
        emissiveIntensity: 2.2,
      }),
      darkMetal: new THREE.MeshStandardMaterial({
        color: '#111827',
        roughness: 0.4,
        metalness: 0.8,
      }),
      wireframeAccent: new THREE.MeshBasicMaterial({
        color: '#38bdf8',
        wireframe: true,
        transparent: true,
        opacity: 0.4,
      }),
    }
  }, [])

  const iconTextures = useMemo(() => {
    const keys: RoadIconKey[] = [
      'spark-1', 'spark-2', 'spark-3', 'spark-4',
      'spark-5', 'spark-6', 'spark-7', 'spark-8',
      'typescript', 'react', 'nodejs', 'docker',
      'javascript', 'cpp', 'python', 'nextjs', 'tailwind',
      'gsap', 'threejs', 'express', 'mongodb', 'redis',
      'aws', 'webrtc', 'socketio', 'linux',
    ]
    const map = {} as Record<RoadIconKey, THREE.CanvasTexture>
    for (const k of keys) {
      map[k] = getRoadIconTexture(k)
    }
    return map
  }, [])

  // 700 swirling snowflakes (half the vertex upload cost with full coverage)
  const snowPositions = useMemo(() => {
    const count = 700
    const positions = new Float32Array(count * 3)
    for (let i = 0; i < count; i++) {
      positions[i * 3 + 0] = (Math.random() - 0.5) * 44
      positions[i * 3 + 1] = Math.random() * 20
      positions[i * 3 + 2] = (Math.random() - 0.5) * 60
    }
    return positions
  }, [])

  const bridgeZ = -1050

  // 60fps simulation & visual state updates (zero React re-renders!)
  useFrame((state, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05)
    const { x: bx, y: by, z: bz } = liveSim

    // Coarse frustum/distance culling on heavy multi-mesh sections
    if (tunnelGroupRef.current) tunnelGroupRef.current.visible = Math.abs(bz + 515) < 320
    if (bridgeGroupRef.current) bridgeGroupRef.current.visible = Math.abs(bz + 1050) < 340
    if (portalsGroupRef.current) portalsGroupRef.current.visible = Math.abs(bz + 890) < 320
    if (skillsGroupRef.current) skillsGroupRef.current.visible = Math.abs(bz + 1330) < 320

    // 1. Sparks collision & visual state
    for (let i = 0; i < INNOVATION_SPARKS.length; i++) {
      const spark = INNOVATION_SPARKS[i]
      const dz = Math.abs(bz - spark.zPos)
      const grp = sparkGroupRefs.current[i]
      if (grp) grp.visible = dz < 260

      if (dz < 260) {
        const isCollected = bz <= spark.zPos
        const orbMat = sparkOrbMats.current[i]
        const ringMat = sparkRingMats.current[i]
        const iconMat = sparkIconMats.current[i]
        if (orbMat) orbMat.emissiveIntensity = isCollected ? 0.8 : 3.0
        if (ringMat) ringMat.opacity = isCollected ? 0.3 : 0.9
        if (iconMat) iconMat.opacity = isCollected ? 0.38 : 1
      }

      const dist = Math.hypot(bx, bz - spark.zPos)
      if (dist < 2.6 && Math.abs(by - 0.7) < 2.0) {
        if (lastTriggeredSpark.current !== spark.id) {
          lastTriggeredSpark.current = spark.id
          journeyStore.triggerSparkNotification(spark.name, spark.category)
          audioEngine.playSparkCollect()
          if (burstParticlesRef.current && burstMatRef.current) {
            burstParticlesRef.current.position.set(0, 1.2, spark.zPos)
            burstParticlesRef.current.scale.setScalar(1)
            burstParticlesRef.current.visible = true
            burstMatRef.current.color.set(spark.color)
            burstMatRef.current.opacity = 0.85
            burstActive.current = true
            burstProgress.current = 0
          }
        }
      }
    }

    if (lastTriggeredSpark.current) {
      const curSpark = INNOVATION_SPARKS.find((s) => s.id === lastTriggeredSpark.current)
      if (curSpark && Math.abs(bz - curSpark.zPos) > 6) {
        lastTriggeredSpark.current = null
      }
    }

    // 2. Pooled burst animation
    if (burstActive.current && burstParticlesRef.current && burstMatRef.current) {
      burstProgress.current += delta * 2.5
      burstParticlesRef.current.scale.setScalar(1 + burstProgress.current * 2)
      burstMatRef.current.opacity = Math.max(0, 0.85 * (1 - burstProgress.current / 1.2))
      if (burstProgress.current > 1.2) {
        burstActive.current = false
        burstParticlesRef.current.visible = false
      }
    }

    // 3. Tunnel arch proximity glow
    if (tunnelGroupRef.current?.visible) {
      for (let i = 0; i < 6; i++) {
        const zOffset = 22 - i * 9
        const isNear = Math.abs(bz - (-515 + zOffset)) < 14
        const mat = tunnelArchNeonMats.current[i]
        if (mat) mat.emissiveIntensity = isNear ? 4.5 : 1.2
      }
    }

    // 4. Bridge segment illumination
    if (bridgeGroupRef.current?.visible) {
      for (let idx = 0; idx < 7; idx++) {
        const segZ = 30 - idx * 10
        const hasCrossed = bz <= bridgeZ + segZ
        const mat = bridgeSegMats.current[idx]
        if (mat) {
          mat.emissive.set(hasCrossed ? '#818cf8' : '#374151')
          mat.emissiveIntensity = hasCrossed ? 2.5 : 0.3
        }
      }
    }

    // 5. Gentle swirling snow only when inside snow zones
    const inSnowZone = (bz <= -270 && bz >= -510) || (bz <= -980 && bz >= -1530)
    if (snowGroupRef.current) {
      snowGroupRef.current.visible = inSnowZone
      if (inSnowZone) {
        snowGroupRef.current.position.set(bx, 0, bz)
        if (snowGeoRef.current) {
          const posAttr = snowGeoRef.current.attributes.position as THREE.BufferAttribute
          const arr = posAttr.array as Float32Array
          const time = state.clock.elapsedTime
          for (let i = 0; i < arr.length; i += 3) {
            arr[i + 1] -= delta * 4.5
            arr[i + 0] += Math.sin(time * 1.4 + i) * delta * 0.8
            if (arr[i + 1] < 0) {
              arr[i + 1] = 20
            }
          }
          posAttr.needsUpdate = true
        }
      }
    }
  })

  return (
    <group>
      {/* EVENT 1: GLOWING PORTAL TUNNEL (-490 to -540) */}
      <group ref={tunnelGroupRef} position={[0, 0, -515]}>
        <mesh position={[0, 4.5, 28]} material={mats.darkMetal}>
          <torusGeometry args={[5.2, 0.4, 8, 20, Math.PI]} />
        </mesh>
        <mesh position={[0, 4.5, 28]} material={mats.neonCyan}>
          <torusGeometry args={[5.2, 0.1, 8, 20, Math.PI]} />
        </mesh>

        {Array.from({ length: 6 }).map((_, i) => {
          const zOffset = 22 - i * 9
          return (
            <group key={i} position={[0, 0, zOffset]}>
              <mesh position={[-4.8, 2.5, 0]} material={mats.darkMetal}>
                <boxGeometry args={[0.3, 5, 0.3]} />
              </mesh>
              <mesh position={[4.8, 2.5, 0]} material={mats.darkMetal}>
                <boxGeometry args={[0.3, 5, 0.3]} />
              </mesh>
              <mesh position={[0, 5, 0]} material={mats.darkMetal}>
                <boxGeometry args={[9.9, 0.3, 0.3]} />
              </mesh>
              <mesh position={[0, 5.08, 0]}>
                <boxGeometry args={[9.6, 0.08, 0.08]} />
                <meshStandardMaterial
                  ref={(el) => {
                    tunnelArchNeonMats.current[i] = el
                  }}
                  color="#38bdf8"
                  emissive="#0284c7"
                  emissiveIntensity={1.2}
                />
              </mesh>
              <mesh position={[-4.72, 2.5, 0]} material={mats.neonCyan}>
                <boxGeometry args={[0.08, 4.8, 0.08]} />
              </mesh>
              <mesh position={[4.72, 2.5, 0]} material={mats.neonCyan}>
                <boxGeometry args={[0.08, 4.8, 0.08]} />
              </mesh>
            </group>
          )
        })}

        <group position={[-2.8, 3.2, 16]}>
          <sprite scale={[1.55, 1.55, 1]}>
            <spriteMaterial map={iconTextures.typescript} transparent depthWrite={false} />
          </sprite>
        </group>
        <group position={[2.8, 3.2, 4]}>
          <sprite scale={[1.55, 1.55, 1]}>
            <spriteMaterial map={iconTextures.react} transparent depthWrite={false} />
          </sprite>
        </group>
        <group position={[-2.8, 3.2, -8]}>
          <sprite scale={[1.55, 1.55, 1]}>
            <spriteMaterial map={iconTextures.nodejs} transparent depthWrite={false} />
          </sprite>
        </group>
        <group position={[2.8, 3.2, -18]}>
          <sprite scale={[1.55, 1.55, 1]}>
            <spriteMaterial map={iconTextures.docker} transparent depthWrite={false} />
          </sprite>
        </group>

        <mesh position={[0, 5.6, -26]} material={mats.darkMetal}>
          <boxGeometry args={[11, 0.8, 0.3]} />
        </mesh>
        <Text position={[0, 5.6, -26.2]} rotation={[0, Math.PI, 0]} fontSize={0.34} color="#ffffff" anchorX="center">
          ENTERING PROFESSIONAL DISTRICT · ZYVORA · SPECULAR · DEV TRACK
        </Text>
      </group>

      {/* EVENT 2: COLLECTIBLE INNOVATION SPARKS (8 ORBS) */}
      {INNOVATION_SPARKS.map((spark, idx) => (
        <group
          key={spark.id}
          ref={(el) => {
            sparkGroupRefs.current[idx] = el
          }}
          position={[0, 1.2, spark.zPos]}
        >
          {/* Glowing Orb */}
          <mesh>
            <sphereGeometry args={[0.35, 14, 12]} />
            <meshStandardMaterial
              ref={(el) => {
                sparkOrbMats.current[idx] = el
              }}
              color={spark.color}
              emissive={spark.color}
              emissiveIntensity={3.0}
              roughness={0.1}
              metalness={0.2}
            />
          </mesh>

          {/* Soft Additive Glow Halo (replaces expensive pointLight) */}
          <sprite scale={[2.6, 2.6, 1]}>
            <spriteMaterial
              map={glowTex}
              color={spark.color}
              transparent
              opacity={0.45}
              blending={THREE.AdditiveBlending}
              depthWrite={false}
            />
          </sprite>

          {/* Orbiting Halo Ring */}
          <mesh rotation={[Math.PI / 4, 0, 0]}>
            <torusGeometry args={[0.55, 0.04, 8, 20]} />
            <meshBasicMaterial
              ref={(el) => {
                sparkRingMats.current[idx] = el
              }}
              color={spark.color}
              transparent
              opacity={0.9}
            />
          </mesh>

          {/* Floating Tech Icon Badge */}
          <sprite position={[0, 0.9, 0]} scale={[1.15, 1.15, 1]}>
            <spriteMaterial
              ref={(el) => {
                sparkIconMats.current[idx] = el
              }}
              map={iconTextures[spark.id as RoadIconKey]}
              transparent
              opacity={1}
              depthWrite={false}
            />
          </sprite>
        </group>
      ))}

      {/* Pooled Burst Particle effect upon collection */}
      <points ref={burstParticlesRef} visible={false}>
        <sphereGeometry args={[0.8, 8, 8]} />
        <pointsMaterial ref={burstMatRef} size={0.15} color="#38bdf8" transparent opacity={0.85} />
      </points>

      {/* EVENT 3: ACHIEVEMENT BRIDGE (-1010 to -1090) */}
      <group ref={bridgeGroupRef} position={[0, 0, bridgeZ]}>
        {[-32, 32].map((towerZ, tidx) => (
          <group key={tidx} position={[0, 0, towerZ]}>
            <mesh position={[-5.5, 9, 0]} material={mats.darkMetal}>
              <boxGeometry args={[0.8, 18, 0.8]} />
            </mesh>
            <mesh position={[-5.5, 9, 0]} material={mats.neonGold}>
              <boxGeometry args={[0.85, 0.2, 0.85]} />
            </mesh>
            <mesh position={[5.5, 9, 0]} material={mats.darkMetal}>
              <boxGeometry args={[0.8, 18, 0.8]} />
            </mesh>
            <mesh position={[5.5, 9, 0]} material={mats.neonGold}>
              <boxGeometry args={[0.85, 0.2, 0.85]} />
            </mesh>
            <mesh position={[0, 16, 0]} material={mats.darkMetal}>
              <boxGeometry args={[11.8, 0.8, 0.8]} />
            </mesh>
            <mesh position={[0, 16.5, 0]} material={mats.neonGold}>
              <boxGeometry args={[11.8, 0.1, 0.1]} />
            </mesh>
          </group>
        ))}

        {Array.from({ length: 7 }).map((_, idx) => {
          const segZ = 30 - idx * 10
          return (
            <group key={idx} position={[0, 0, segZ]}>
              <mesh position={[-4.5, 0.15, 0]}>
                <boxGeometry args={[0.4, 0.3, 9.6]} />
                <meshStandardMaterial
                  ref={(el) => {
                    bridgeSegMats.current[idx] = el
                  }}
                  color="#1f2937"
                  emissive="#374151"
                  emissiveIntensity={0.3}
                />
              </mesh>
              <mesh position={[4.5, 0.15, 0]}>
                <boxGeometry args={[0.4, 0.3, 9.6]} />
                <meshStandardMaterial
                  color="#1f2937"
                  emissive="#818cf8"
                  emissiveIntensity={1.2}
                />
              </mesh>
              <mesh position={[-5.2, 5, 0]} material={mats.wireframeAccent}>
                <cylinderGeometry args={[0.02, 0.02, 10]} />
              </mesh>
              <mesh position={[5.2, 5, 0]} material={mats.wireframeAccent}>
                <cylinderGeometry args={[0.02, 0.02, 10]} />
              </mesh>
            </group>
          )
        })}

        <group position={[-5.8, 3.5, 20]}>
          <mesh material={mats.neonGold}>
            <octahedronGeometry args={[0.5]} />
          </mesh>
          <Text position={[0, 1.0, 0]} fontSize={0.34} color="#f59e0b" anchorX="center">
            ⚡ SPECULAR GRAPHICS IMPACT
          </Text>
          <Text position={[0, 0.65, 0]} fontSize={0.22} color="#ffffff" anchorX="center">
            35% Faster APIs · 40% Faster UI
          </Text>
        </group>

        <group position={[5.8, 3.5, 0]}>
          <mesh material={mats.neonCyan}>
            <octahedronGeometry args={[0.5]} />
          </mesh>
          <Text position={[0, 1.0, 0]} fontSize={0.34} color="#38bdf8" anchorX="center">
            🚀 RAPID CHAT PLATFORM
          </Text>
          <Text position={[0, 0.65, 0]} fontSize={0.22} color="#ffffff" anchorX="center">
            -45% Latency · 20+ WebRTC Users
          </Text>
        </group>

        <group position={[-5.8, 3.5, -20]}>
          <mesh material={mats.neonPurple}>
            <octahedronGeometry args={[0.5]} />
          </mesh>
          <Text position={[0, 1.0, 0]} fontSize={0.34} color="#c084fc" anchorX="center">
            🏆 DEV TRACK CLUB LEAD
          </Text>
          <Text position={[0, 0.65, 0]} fontSize={0.22} color="#ffffff" anchorX="center">
            2nd Rank in Track · REVA University
          </Text>
        </group>

        <mesh position={[0, -4, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[60, 80]} />
          <meshBasicMaterial color="#0284c7" transparent opacity={0.12} />
        </mesh>
      </group>

      {/* EVENT 4: PROJECT PORTALS (-845 to -935) */}
      <group ref={portalsGroupRef}>
        <group position={[0, 0, -845]}>
          <mesh position={[-6.2, 3.5, 0]} material={mats.neonCyan}>
            <torusGeometry args={[2.5, 0.15, 8, 20]} />
          </mesh>
          <sprite position={[-6.2, 3.5, 0]} scale={[6, 6, 1]}>
            <spriteMaterial map={glowTex} color="#38bdf8" transparent opacity={0.22} blending={THREE.AdditiveBlending} depthWrite={false} />
          </sprite>
          <Text position={[-6.2, 4.2, 0]} fontSize={0.4} color="#38bdf8" anchorX="center">
            RAPID CHAT
          </Text>
          <Text position={[-6.2, 3.7, 0]} fontSize={0.22} color="#ffffff" anchorX="center">
            RAG, LLMs &amp; WebRTC (20+ Users)
          </Text>
          {(['react', 'nodejs', 'mongodb', 'redis', 'docker'] as RoadIconKey[]).map((iconKey, idx) => (
            <sprite key={iconKey} position={[-6.2 + (idx - 2) * 0.95, 2.9, 0]} scale={[0.78, 0.78, 1]}>
              <spriteMaterial map={iconTextures[iconKey]} transparent depthWrite={false} />
            </sprite>
          ))}
        </group>

        <group position={[0, 0, -890]}>
          <mesh position={[6.2, 3.5, 0]} material={mats.neonEmerald}>
            <torusGeometry args={[2.5, 0.15, 8, 20]} />
          </mesh>
          <sprite position={[6.2, 3.5, 0]} scale={[6, 6, 1]}>
            <spriteMaterial map={glowTex} color="#34d399" transparent opacity={0.22} blending={THREE.AdditiveBlending} depthWrite={false} />
          </sprite>
          <Text position={[6.2, 4.2, 0]} fontSize={0.4} color="#34d399" anchorX="center">
            TOUR DE INDIA
          </Text>
          <Text position={[6.2, 3.7, 0]} fontSize={0.22} color="#ffffff" anchorX="center">
            AI Cultural Exploration &amp; Chatbot
          </Text>
          {(['nextjs', 'tailwind'] as RoadIconKey[]).map((iconKey, idx) => (
            <sprite key={iconKey} position={[6.2 + (idx - 0.5) * 1.05, 2.9, 0]} scale={[0.78, 0.78, 1]}>
              <spriteMaterial map={iconTextures[iconKey]} transparent depthWrite={false} />
            </sprite>
          ))}
        </group>

        <group position={[0, 0, -935]}>
          <mesh position={[-6.2, 3.5, 0]} material={mats.neonPurple}>
            <torusGeometry args={[2.5, 0.15, 8, 20]} />
          </mesh>
          <sprite position={[-6.2, 3.5, 0]} scale={[6, 6, 1]}>
            <spriteMaterial map={glowTex} color="#c084fc" transparent opacity={0.22} blending={THREE.AdditiveBlending} depthWrite={false} />
          </sprite>
          <Text position={[-6.2, 4.2, 0]} fontSize={0.4} color="#c084fc" anchorX="center">
            HIGH-THROUGHPUT APIS
          </Text>
          <Text position={[-6.2, 3.7, 0]} fontSize={0.22} color="#ffffff" anchorX="center">
            Redis Cache-Aside &amp; Socket.io
          </Text>
          <Text position={[-6.2, 3.2, 0]} fontSize={0.18} color="rgba(255,255,255,0.7)" anchorX="center">
            -45% API Response Latency
          </Text>
        </group>
      </group>

      {/* Swirling Snow Particles */}
      <group ref={snowGroupRef} visible={false}>
        <points>
          <bufferGeometry ref={snowGeoRef}>
            <bufferAttribute attach="attributes-position" args={[snowPositions, 3]} />
          </bufferGeometry>
          <pointsMaterial color="#f8fafc" size={0.22} transparent opacity={0.85} depthWrite={false} />
        </points>
      </group>

      {/* EVENT 6: SKILLS CONSTELLATION (-1290 to -1370) */}
      <group ref={skillsGroupRef} position={[0, 0, -1330]}>
        <group position={[-9, 12, 22]}>
          <Text fontSize={0.65} color="#38bdf8" anchorX="center">
            ★ LANGUAGES
          </Text>
          {(['javascript', 'typescript', 'cpp', 'python'] as RoadIconKey[]).map((iconKey, idx) => (
            <sprite key={iconKey} position={[(idx - 1.5) * 1.45, -1.0, 0]} scale={[1.15, 1.15, 1]}>
              <spriteMaterial map={iconTextures[iconKey]} transparent depthWrite={false} />
            </sprite>
          ))}
        </group>

        <group position={[9, 14, 8]}>
          <Text fontSize={0.65} color="#60a5fa" anchorX="center">
            ★ FRONTEND
          </Text>
          {(['react', 'nextjs', 'tailwind', 'gsap', 'threejs'] as RoadIconKey[]).map((iconKey, idx) => (
            <sprite key={iconKey} position={[(idx - 2) * 1.45, -1.0, 0]} scale={[1.15, 1.15, 1]}>
              <spriteMaterial map={iconTextures[iconKey]} transparent depthWrite={false} />
            </sprite>
          ))}
        </group>

        <group position={[-9, 13, -8]}>
          <Text fontSize={0.65} color="#34d399" anchorX="center">
            ★ BACKEND &amp; AI
          </Text>
          {(['nodejs', 'express', 'mongodb', 'redis'] as RoadIconKey[]).map((iconKey, idx) => (
            <sprite key={iconKey} position={[(idx - 1.5) * 1.45, -1.0, 0]} scale={[1.15, 1.15, 1]}>
              <spriteMaterial map={iconTextures[iconKey]} transparent depthWrite={false} />
            </sprite>
          ))}
        </group>

        <group position={[9, 15, -22]}>
          <Text fontSize={0.65} color="#a78bfa" anchorX="center">
            ★ CLOUD &amp; REAL-TIME
          </Text>
          {(['aws', 'docker', 'webrtc', 'socketio', 'linux'] as RoadIconKey[]).map((iconKey, idx) => (
            <sprite key={iconKey} position={[(idx - 2) * 1.45, -1.0, 0]} scale={[1.15, 1.15, 1]}>
              <spriteMaterial map={iconTextures[iconKey]} transparent depthWrite={false} />
            </sprite>
          ))}
        </group>
      </group>

      {/* Route Junction Signs (-780) */}
      <group position={[0, 4.2, -780]}>
        <mesh material={mats.darkMetal}>
          <boxGeometry args={[10, 1.2, 0.2]} />
        </mesh>
        <Text position={[-2.4, 0.1, -0.15]} fontSize={0.28} color="#f59e0b" anchorX="center">
          ← FAST TRACK: ACHIEVEMENTS PASS
        </Text>
        <Text position={[2.4, 0.1, -0.15]} fontSize={0.28} color="#38bdf8" anchorX="center">
          PROJECT UNIVERSE: SCENIC ROUTE →
        </Text>
      </group>

      {/* Easter Egg 1: Retro Computer (-295, right side) */}
      <group position={[6.5, 1.2, -295]}>
        <mesh material={mats.neonEmerald}>
          <boxGeometry args={[0.6, 0.5, 0.4]} />
        </mesh>
        <Text position={[0, 0.6, 0]} fontSize={0.22} color="#34d399" anchorX="center">
          💾 EASTER EGG #1
        </Text>
        <Text position={[0, 0.35, 0]} fontSize={0.16} color="#ffffff" anchorX="center">
          &quot;Hello World! Built with Three.js &amp; Passion&quot;
        </Text>
      </group>

      {/* Easter Egg 2: Floating Chai (-710, left side) */}
      <group position={[-6.5, 1.2, -710]}>
        <mesh material={mats.neonGold}>
          <cylinderGeometry args={[0.2, 0.15, 0.4, 12]} />
        </mesh>
        <Text position={[0, 0.6, 0]} fontSize={0.22} color="#f59e0b" anchorX="center">
          ☕ EASTER EGG #2
        </Text>
        <Text position={[0, 0.35, 0]} fontSize={0.16} color="#ffffff" anchorX="center">
          &quot;500+ cups of chai fueled these internships&quot;
        </Text>
      </group>

      {/* Easter Egg 3: Holographic Satellite (-1190, overhead) */}
      <group position={[0, 9.5, -1190]}>
        <mesh material={mats.neonCyan}>
          <dodecahedronGeometry args={[0.6]} />
        </mesh>
        <Text position={[0, 0.9, 0]} fontSize={0.28} color="#38bdf8" anchorX="center">
          🛰️ EASTER EGG #3 · ORBITAL DATA
        </Text>
        <Text position={[0, 0.55, 0]} fontSize={0.2} color="#ffffff" anchorX="center">
          &quot;Bangalore, India · AI &amp; Full-Stack Engineer&quot;
        </Text>
      </group>
    </group>
  )
}
