import { useRef, useMemo, useState } from 'react'
import { useFrame } from '@react-three/fiber'
import { Text } from './GameText'
import * as THREE from 'three'
import { journeyStore, INNOVATION_SPARKS } from './journeyStore'
import { audioEngine } from '../../utils/audio'
import { getRoadIconTexture, type RoadIconKey } from './techIconTextures'

interface CinematicEventsManagerProps {
  bikePosition: [number, number, number]
  speed?: number
}

export default function CinematicEventsManager({ bikePosition }: CinematicEventsManagerProps) {
  const [bx, by, bz] = bikePosition

  // Spark burst particles
  const [burstSpark, setBurstSpark] = useState<{ x: number; y: number; z: number; color: string } | null>(null)
  const burstParticlesRef = useRef<THREE.Points>(null)
  const burstProgress = useRef(0)

  // Last collected spark tracking to prevent double audio
  const lastTriggeredSpark = useRef<string | null>(null)

  // Headlight beam ref
  const headlightBeamRef = useRef<THREE.SpotLight>(null)

  // Snow particles ref
  const snowGeoRef = useRef<THREE.BufferGeometry>(null)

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
      neonRose: new THREE.MeshStandardMaterial({
        color: '#f43f5e',
        emissive: '#be123c',
        emissiveIntensity: 2.2,
      }),
      darkMetal: new THREE.MeshStandardMaterial({
        color: '#111827',
        roughness: 0.4,
        metalness: 0.8,
      }),
      cloudMist: new THREE.MeshBasicMaterial({
        color: '#38bdf8',
        transparent: true,
        opacity: 0.15,
        wireframe: false,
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

  // Raindrop -> Snowflake positions (1400 gentle swirling snowflakes)
  const snowPositions = useMemo(() => {
    const count = 1400
    const positions = new Float32Array(count * 3)
    for (let i = 0; i < count; i++) {
      positions[i * 3 + 0] = (Math.random() - 0.5) * 48
      positions[i * 3 + 1] = Math.random() * 22
      positions[i * 3 + 2] = (Math.random() - 0.5) * 70
    }
    return positions
  }, [])

  // Check spark intersections & animate 60fps elements
  useFrame((_state, delta) => {
    // 1. Check Collectible Sparks collision
    for (const spark of INNOVATION_SPARKS) {
      const dist = Math.hypot(bx - 0, bz - spark.zPos)
      if (dist < 2.6 && Math.abs(by - 0.7) < 2.0) {
        if (lastTriggeredSpark.current !== spark.id) {
          lastTriggeredSpark.current = spark.id
          journeyStore.triggerSparkNotification(spark.name, spark.category)
          audioEngine.playSparkCollect()
          setBurstSpark({ x: 0, y: 1.2, z: spark.zPos, color: spark.color })
          burstProgress.current = 0
        }
      }
    }

    // Reset lastTriggeredSpark when far away
    if (lastTriggeredSpark.current) {
      const curSpark = INNOVATION_SPARKS.find((s) => s.id === lastTriggeredSpark.current)
      if (curSpark && Math.abs(bz - curSpark.zPos) > 6) {
        lastTriggeredSpark.current = null
      }
    }

    // 2. Animate burst particles
    if (burstSpark && burstParticlesRef.current) {
      burstProgress.current += delta * 2.5
      burstParticlesRef.current.scale.setScalar(1 + burstProgress.current * 2)
      if (burstProgress.current > 1.2) {
        setBurstSpark(null)
      }
    }

    // 3. Animate gentle swirling snow when in snow worlds (-270..-510 or -980..-1530)
    const inSnowZone = (bz <= -270 && bz >= -510) || (bz <= -980 && bz >= -1530)
    if (snowGeoRef.current && inSnowZone) {
      const posAttr = snowGeoRef.current.attributes.position as THREE.BufferAttribute
      const arr = posAttr.array as Float32Array
      const time = _state.clock.elapsedTime
      for (let i = 0; i < arr.length; i += 3) {
        arr[i + 1] -= delta * 4.5
        arr[i + 0] += Math.sin(time * 1.4 + i) * delta * 0.9
        if (arr[i + 1] < 0) {
          arr[i + 1] = 22
        }
      }
      posAttr.needsUpdate = true
    }

    // 4. Update motorcycle headlight beam target
    if (headlightBeamRef.current) {
      headlightBeamRef.current.position.set(bx, by + 0.65, bz - 0.4)
      headlightBeamRef.current.target.position.set(bx, by + 0.1, bz - 16)
      headlightBeamRef.current.target.updateMatrixWorld()
    }
  })

  // Detect which bridge segments are illuminated based on bike Z (-1010 to -1090)
  const bridgeZ = -1050

  return (
    <group>
      {/* EVENT 1: GLOWING PORTAL TUNNEL (-490 to -540) */}
      <group position={[0, 0, -515]}>
        <mesh position={[0, 4.5, 28]} material={mats.darkMetal}>
          <torusGeometry args={[5.2, 0.4, 8, 24, Math.PI]} />
        </mesh>
        <mesh position={[0, 4.5, 28]} material={mats.neonCyan}>
          <torusGeometry args={[5.2, 0.1, 8, 24, Math.PI]} />
        </mesh>

        {Array.from({ length: 6 }).map((_, i) => {
          const zOffset = 22 - i * 9
          const distToBike = Math.abs(bz - (-515 + zOffset))
          const isNear = distToBike < 14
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
                <meshStandardMaterial color="#38bdf8" emissive="#0284c7" emissiveIntensity={isNear ? 4.5 : 1.2} />
              </mesh>
              <mesh position={[-4.72, 2.5, 0]}>
                <boxGeometry args={[0.08, 4.8, 0.08]} />
                <meshStandardMaterial color="#38bdf8" emissive="#0284c7" emissiveIntensity={isNear ? 4.5 : 1.2} />
              </mesh>
              <mesh position={[4.72, 2.5, 0]}>
                <boxGeometry args={[0.08, 4.8, 0.08]} />
                <meshStandardMaterial color="#38bdf8" emissive="#0284c7" emissiveIntensity={isNear ? 4.5 : 1.2} />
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

      {/* ========================================================
          EVENT 2: COLLECTIBLE INNOVATION SPARKS (8 ORBS)
      ======================================================== */}
      {INNOVATION_SPARKS.map((spark) => {
        const isCollected = bz <= spark.zPos
        return (
          <group key={spark.id} position={[0, 1.2, spark.zPos]}>
            {/* Glowing Orb */}
            <mesh>
              <sphereGeometry args={[0.35, 16, 16]} />
              <meshStandardMaterial
                color={spark.color}
                emissive={spark.color}
                emissiveIntensity={isCollected ? 0.8 : 3.0}
                roughness={0.1}
                metalness={0.2}
              />
            </mesh>

            {/* Orbiting Halo Ring */}
            <mesh rotation={[Math.PI / 4, 0, 0]}>
              <torusGeometry args={[0.55, 0.04, 8, 24]} />
              <meshBasicMaterial color={spark.color} transparent opacity={isCollected ? 0.3 : 0.9} />
            </mesh>

            {/* Floating Tech Icon Badge (No text words on the road) */}
            <sprite position={[0, 0.9, 0]} scale={[1.15, 1.15, 1]}>
              <spriteMaterial
                map={iconTextures[spark.id as RoadIconKey]}
                transparent
                opacity={isCollected ? 0.38 : 1}
                depthWrite={false}
              />
            </sprite>

            {/* Light aura */}
            <pointLight color={spark.color} intensity={isCollected ? 0.5 : 2.5} distance={7} />
          </group>
        )
      })}

      {/* Burst Particle effect upon collection */}
      {burstSpark && (
        <points ref={burstParticlesRef} position={[burstSpark.x, burstSpark.y, burstSpark.z]}>
          <sphereGeometry args={[0.8, 8, 8]} />
          <pointsMaterial size={0.15} color={burstSpark.color} transparent opacity={0.8} />
        </points>
      )}

      {/* EVENT 3: ACHIEVEMENT BRIDGE (-1010 to -1090) */}
      <group position={[0, 0, bridgeZ]}>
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
          const segAbsoluteZ = bridgeZ + segZ
          const hasCrossed = bz <= segAbsoluteZ
          return (
            <group key={idx} position={[0, 0, segZ]}>
              <mesh position={[-4.5, 0.15, 0]}>
                <boxGeometry args={[0.4, 0.3, 9.6]} />
                <meshStandardMaterial
                  color="#1f2937"
                  emissive={hasCrossed ? '#818cf8' : '#374151'}
                  emissiveIntensity={hasCrossed ? 2.5 : 0.3}
                />
              </mesh>
              <mesh position={[4.5, 0.15, 0]}>
                <boxGeometry args={[0.4, 0.3, 9.6]} />
                <meshStandardMaterial
                  color="#1f2937"
                  emissive={hasCrossed ? '#818cf8' : '#374151'}
                  emissiveIntensity={hasCrossed ? 2.5 : 0.3}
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
      <group position={[0, 0, -845]}>
        <mesh position={[-6.2, 3.5, 0]} material={mats.neonCyan}>
          <torusGeometry args={[2.5, 0.15, 8, 24]} />
        </mesh>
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
        <pointLight position={[-6.2, 3.5, 0]} color="#38bdf8" intensity={2} distance={8} />
      </group>

      <group position={[0, 0, -890]}>
        <mesh position={[6.2, 3.5, 0]} material={mats.neonEmerald}>
          <torusGeometry args={[2.5, 0.15, 8, 24]} />
        </mesh>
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
        <pointLight position={[6.2, 3.5, 0]} color="#34d399" intensity={2} distance={8} />
      </group>

      <group position={[0, 0, -935]}>
        <mesh position={[-6.2, 3.5, 0]} material={mats.neonPurple}>
          <torusGeometry args={[2.5, 0.15, 8, 24]} />
        </mesh>
        <Text position={[-6.2, 4.2, 0]} fontSize={0.4} color="#c084fc" anchorX="center">
          HIGH-THROUGHPUT APIS
        </Text>
        <Text position={[-6.2, 3.7, 0]} fontSize={0.22} color="#ffffff" anchorX="center">
          Redis Cache-Aside &amp; Socket.io
        </Text>
        <Text position={[-6.2, 3.2, 0]} fontSize={0.18} color="rgba(255,255,255,0.7)" anchorX="center">
          -45% API Response Latency
        </Text>
        <pointLight position={[-6.2, 3.5, 0]} color="#c084fc" intensity={2} distance={8} />
      </group>

      <spotLight
        ref={headlightBeamRef}
        color="#bae6fd"
        intensity={bz <= -990 ? 5.0 : 2.0}
        angle={0.42}
        penumbra={0.6}
        distance={28}
        castShadow={false}
      />

      {((bz <= -270 && bz >= -510) || (bz <= -980 && bz >= -1530)) && (
        <group position={[bx, 0, bz]}>
          <points>
            <bufferGeometry ref={snowGeoRef}>
              <bufferAttribute
                attach="attributes-position"
                args={[snowPositions, 3]}
              />
            </bufferGeometry>
            <pointsMaterial color="#f8fafc" size={0.22} transparent opacity={0.85} depthWrite={false} />
          </points>
        </group>
      )}

      {/* EVENT 6: SKILLS CONSTELLATION (-1290 to -1370) */}
      <group position={[0, 0, -1330]}>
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
          "Hello World! Built with Three.js & Passion"
        </Text>
      </group>

      {/* Easter Egg 2: Floating Chai (-710, left side) */}
      <group position={[-6.5, 1.2, -710]}>
        <mesh material={mats.neonGold}>
          <cylinderGeometry args={[0.2, 0.15, 0.4, 16]} />
        </mesh>
        <Text position={[0, 0.6, 0]} fontSize={0.22} color="#f59e0b" anchorX="center">
          ☕ EASTER EGG #2
        </Text>
        <Text position={[0, 0.35, 0]} fontSize={0.16} color="#ffffff" anchorX="center">
          "500+ cups of chai fueled these internships"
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
          "Bangalore, India · AI & Full-Stack Engineer"
        </Text>
      </group>
    </group>
  )
}
