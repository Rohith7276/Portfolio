import { useRef, useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import { Text } from './GameText'
import * as THREE from 'three'
import { journeyStore, liveSim } from './journeyStore'
import { audioEngine } from '../../utils/audio'

interface CharacterDefinition {
  id: string
  name: string
  role: string
  dialogue: string
  position: [number, number, number]
  accentColor: string
  clothingColor: string
  icon: string
  accessoryType: 'tablet' | 'laptop' | 'trophy' | 'scroll'
}

const CHARACTERS: CharacterDefinition[] = [
  {
    id: 'char-edu',
    name: 'Prof. Miller',
    role: 'Engineering & Leadership Guide',
    dialogue: 'Welcome! Rohith led a team at REVA University Dev Track Club to 2nd rank in the track while mentoring junior developers in modern React & Git workflows.',
    position: [-5.8, 0, -360],
    accentColor: '#38bdf8',
    clothingColor: '#1e3a8a',
    icon: '🎓',
    accessoryType: 'scroll',
  },
  {
    id: 'char-work',
    name: 'Devon Vance',
    role: 'Lead Systems Architect',
    dialogue: 'Impressive engineering! At Zyvora Innovations Rohith builds Node.js/Express coordination backends, and at Specular Graphics he cut API latency by 35% & sped up UI loads by 40%!',
    position: [5.8, 0, -610],
    accentColor: '#818cf8',
    clothingColor: '#312e81',
    icon: '💻',
    accessoryType: 'laptop',
  },
  {
    id: 'char-proj',
    name: 'Maya Lin',
    role: 'AI & Real-Time Systems Guide',
    dialogue: 'Explore Rapid Chat and Tour De India! Rohith combines RAG, vector embeddings, WebRTC (20+ users), and Redis caching to cut API response time by 45%!',
    position: [-5.8, 0, -870],
    accentColor: '#c084fc',
    clothingColor: '#581c87',
    icon: '🚀',
    accessoryType: 'tablet',
  },
  {
    id: 'char-award',
    name: 'Coach Marcus',
    role: 'Engineering Impact Host',
    dialogue: 'What a track record! 12+ production issues resolved, 95%+ stakeholder approval, plus awards across REVA University, GCEM Algo Rhythm, and Gopalan Technical Symposium!',
    position: [5.8, 0, -1130],
    accentColor: '#fbbf24',
    clothingColor: '#78350f',
    icon: '🏆',
    accessoryType: 'trophy',
  },
]

export default function RoadsideCharacters3D() {
  const armRefs = useRef<{ [key: string]: THREE.Group | null }>({})
  const groupRefs = useRef<{ [key: string]: THREE.Group | null }>({})
  const lastSpokenChar = useRef<string | null>(null)

  const sharedMats = useMemo(() => {
    return {
      skin: new THREE.MeshStandardMaterial({ color: '#f3c59a', roughness: 0.6 }),
      hair: new THREE.MeshStandardMaterial({ color: '#1e1b18', roughness: 0.8 }),
      pants: new THREE.MeshStandardMaterial({ color: '#1f2937', roughness: 0.7 }),
      gold: new THREE.MeshStandardMaterial({ color: '#fbbf24', emissive: '#d97706', emissiveIntensity: 2 }),
      glowCyan: new THREE.MeshStandardMaterial({ color: '#38bdf8', emissive: '#0284c7', emissiveIntensity: 1.8 }),
    }
  }, [])

  useFrame((state) => {
    const time = state.clock.elapsedTime
    const { x: bx, z: bz } = liveSim

    for (const char of CHARACTERS) {
      const dz = Math.abs(bz - char.position[2])
      const grp = groupRefs.current[char.id]
      if (grp) {
        grp.visible = dz < 260
      }
      if (dz >= 260) continue

      const dist = Math.hypot(bx - char.position[0], bz - char.position[2])
      const arm = armRefs.current[char.id]

      if (arm) {
        arm.rotation.z = Math.sin(time * 5) * 0.35 + 0.5
      }

      if (dist < 8.5 && dz < 5.0) {
        if (lastSpokenChar.current !== char.id) {
          lastSpokenChar.current = char.id
          audioEngine.playCharacterMeet()
          journeyStore.triggerDialogue({
            id: char.id,
            speaker: char.name,
            role: char.role,
            text: char.dialogue,
            icon: char.icon,
          })
        }
      }
    }

    if (lastSpokenChar.current) {
      const cur = CHARACTERS.find((c) => c.id === lastSpokenChar.current)
      if (cur && Math.abs(bz - cur.position[2]) > 20) {
        lastSpokenChar.current = null
      }
    }
  })

  const handleCharacterClick = (char: CharacterDefinition) => {
    audioEngine.playCharacterMeet()
    journeyStore.triggerDialogue({
      id: char.id,
      speaker: char.name,
      role: char.role,
      text: char.dialogue,
      icon: char.icon,
    })
  }

  return (
    <group>
      {CHARACTERS.map((char) => {
        const isLeft = char.position[0] < 0
        return (
          <group
            key={char.id}
            ref={(el) => {
              groupRefs.current[char.id] = el
            }}
            position={char.position}
            rotation={[0, isLeft ? Math.PI / 4 : -Math.PI / 4, 0]}
            onClick={(e) => {
              e.stopPropagation()
              handleCharacterClick(char)
            }}
          >
            <mesh position={[0, 0.1, 0]}>
              <cylinderGeometry args={[1.2, 1.4, 0.2, 16]} />
              <meshStandardMaterial color="#111827" metalness={0.5} roughness={0.4} />
            </mesh>
            <mesh position={[0, 0.21, 0]}>
              <ringGeometry args={[0.9, 1.15, 18]} />
              <meshStandardMaterial
                color={char.accentColor}
                emissive={char.accentColor}
                emissiveIntensity={1.8}
                side={THREE.DoubleSide}
              />
            </mesh>

            <mesh position={[-0.18, 0.65, 0]} material={sharedMats.pants}>
              <capsuleGeometry args={[0.1, 0.6, 6, 8]} />
            </mesh>
            <mesh position={[0.18, 0.65, 0]} material={sharedMats.pants}>
              <capsuleGeometry args={[0.1, 0.6, 6, 8]} />
            </mesh>

            <mesh position={[0, 1.35, 0]}>
              <capsuleGeometry args={[0.22, 0.55, 6, 10]} />
              <meshStandardMaterial color={char.clothingColor} roughness={0.5} />
            </mesh>

            <mesh position={[0, 1.9, 0]} material={sharedMats.skin}>
              <sphereGeometry args={[0.19, 14, 12]} />
            </mesh>
            <mesh position={[0, 1.98, -0.02]} material={sharedMats.hair}>
              <sphereGeometry args={[0.2, 14, 12, 0, Math.PI * 2, 0, Math.PI * 0.6]} />
            </mesh>

            <mesh position={[-0.3, 1.3, 0.12]} rotation={[0.4, 0, 0.2]} material={sharedMats.skin}>
              <capsuleGeometry args={[0.07, 0.45, 6, 8]} />
            </mesh>
            <group
              ref={(el) => {
                armRefs.current[char.id] = el
              }}
              position={[0.3, 1.55, 0]}
            >
              <mesh position={[0, 0.22, 0]} material={sharedMats.skin}>
                <capsuleGeometry args={[0.07, 0.45, 6, 8]} />
              </mesh>
            </group>

            {char.accessoryType === 'trophy' && (
              <mesh position={[-0.35, 1.25, 0.3]} material={sharedMats.gold}>
                <octahedronGeometry args={[0.14]} />
              </mesh>
            )}
            {(char.accessoryType === 'laptop' || char.accessoryType === 'tablet') && (
              <mesh position={[-0.3, 1.25, 0.35]} rotation={[-0.3, 0, 0]} material={sharedMats.glowCyan}>
                <boxGeometry args={[0.28, 0.18, 0.03]} />
              </mesh>
            )}

            <Text
              position={[0, 2.55, 0]}
              fontSize={0.22}
              color="#ffffff"
              anchorX="center"
              anchorY="middle"
            >
              {`${char.icon} ${char.name}`}
            </Text>
            <Text
              position={[0, 2.32, 0]}
              fontSize={0.13}
              color={char.accentColor}
              anchorX="center"
              anchorY="middle"
            >
              {char.role}
            </Text>
          </group>
        )
      })}
    </group>
  )
}
