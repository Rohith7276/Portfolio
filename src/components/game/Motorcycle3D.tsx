import { useRef, useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { createParisMaterials } from './parisMaterials'

interface MotorcycleProps {
  speed: number
  steerAngle: number
  leanAngle: number
  isBraking: boolean
  isAccelerating?: boolean
  headlightOn: boolean
  distanceTraveled: number
}

/**
 * Wide low-profile superbike sport wheel with multi-spoke alloy rim,
 * slotted brake rotor, and gold axle.
 */
function SportWheel({ rotationAngle, isFront = false }: { rotationAngle: number; isFront?: boolean }) {
  const wheelRef = useRef<THREE.Group>(null)
  const materials = useMemo(() => createParisMaterials(), [])

  useFrame(() => {
    if (wheelRef.current) {
      wheelRef.current.rotation.x = -rotationAngle
    }
  })

  const tireTube = isFront ? 0.075 : 0.095
  const tireRadius = 0.25
  const rimSide = isFront ? 0.068 : 0.090

  return (
    <group ref={wheelRef}>
      <mesh rotation={[0, Math.PI / 2, 0]} material={materials.scooterTire} castShadow>
        <torusGeometry args={[tireRadius, tireTube, 18, 36]} />
      </mesh>

      <mesh rotation={[0, 0, Math.PI / 2]} material={materials.frameMetal}>
        <cylinderGeometry args={[0.19, 0.19, isFront ? 0.11 : 0.15, 24]} />
      </mesh>

      {[0, 1, 2, 3, 4].map((idx) => (
        <mesh
          key={idx}
          rotation={[(idx * Math.PI) / 2.5, 0, 0]}
          material={materials.scooterChrome}
        >
          <boxGeometry args={[isFront ? 0.12 : 0.16, 0.36, 0.022]} />
        </mesh>
      ))}

      {/* Outer Blue Neon Rim Rings (visible on BOTH front and rear wheels) */}
      <mesh position={[-rimSide, 0, 0]} rotation={[0, Math.PI / 2, 0]} material={materials.wheelNeonBlue}>
        <torusGeometry args={[0.20, 0.012, 10, 36]} />
      </mesh>
      <mesh position={[rimSide, 0, 0]} rotation={[0, Math.PI / 2, 0]} material={materials.wheelNeonBlue}>
        <torusGeometry args={[0.20, 0.012, 10, 36]} />
      </mesh>

      {/* Inner Hub Blue Neon Rings */}
      <mesh position={[-(rimSide - 0.008), 0, 0]} rotation={[0, Math.PI / 2, 0]} material={materials.wheelNeonBlue}>
        <torusGeometry args={[0.115, 0.008, 8, 28]} />
      </mesh>
      <mesh position={[rimSide - 0.008, 0, 0]} rotation={[0, Math.PI / 2, 0]} material={materials.wheelNeonBlue}>
        <torusGeometry args={[0.115, 0.008, 8, 28]} />
      </mesh>

      <mesh position={[isFront ? -0.07 : 0.085, 0, 0]} rotation={[0, 0, Math.PI / 2]} material={materials.scooterChrome}>
        <cylinderGeometry args={[0.145, 0.145, 0.012, 24]} />
      </mesh>
      {isFront && (
        <mesh position={[0.07, 0, 0]} rotation={[0, 0, Math.PI / 2]} material={materials.scooterChrome}>
          <cylinderGeometry args={[0.145, 0.145, 0.012, 24]} />
        </mesh>
      )}

      <mesh rotation={[0, 0, Math.PI / 2]} material={materials.forkGold}>
        <cylinderGeometry args={[0.032, 0.032, isFront ? 0.18 : 0.22, 12]} />
      </mesh>
    </group>
  )
}

export default function Motorcycle3D({
  speed,
  steerAngle,
  leanAngle,
  isBraking,
  isAccelerating,
  headlightOn,
  distanceTraveled,
}: MotorcycleProps) {
  const chassisRef = useRef<THREE.Group>(null)
  const frontForkRef = useRef<THREE.Group>(null)
  const materials = useMemo(() => createParisMaterials(), [])

  const wheelAngle = distanceTraveled / 0.335

  useFrame((state) => {
    const time = state.clock.elapsedTime
    if (chassisRef.current) {
      const vibration = speed > 2 ? Math.sin(time * 55) * 0.001 : 0
      const pitch = isAccelerating ? -0.024 : isBraking ? 0.034 : 0

      chassisRef.current.rotation.z = THREE.MathUtils.lerp(chassisRef.current.rotation.z, leanAngle + vibration, 0.18)
      chassisRef.current.rotation.x = THREE.MathUtils.lerp(chassisRef.current.rotation.x, pitch, 0.15)
      chassisRef.current.rotation.y = THREE.MathUtils.lerp(chassisRef.current.rotation.y, steerAngle * 0.16, 0.18)
    }

    if (frontForkRef.current) {
      frontForkRef.current.rotation.y = THREE.MathUtils.lerp(frontForkRef.current.rotation.y, steerAngle, 0.22)
    }
  })

  return (
    <group ref={chassisRef} position={[0, 0, 0]}>
      {/* Rear Wheel, Swingarm, Neon Underglow & Carbon Hugger */}
      <group position={[0, 0.335, 0.68]}>
        <SportWheel rotationAngle={wheelAngle} />
        <pointLight position={[0, -0.04, 0]} color="#0ea5e9" intensity={2.2} distance={3.2} />
        <mesh position={[0, 0.26, -0.06]} rotation={[-0.35, 0, 0]} material={materials.bikeCarbon}>
          <boxGeometry args={[0.20, 0.03, 0.32]} />
        </mesh>
      </group>

      <mesh position={[-0.12, 0.35, 0.44]} rotation={[-0.08, 0, 0]} material={materials.frameMetal}>
        <boxGeometry args={[0.045, 0.075, 0.56]} />
      </mesh>
      <mesh position={[0.12, 0.35, 0.44]} rotation={[-0.08, 0, 0]} material={materials.frameMetal}>
        <boxGeometry args={[0.045, 0.075, 0.56]} />
      </mesh>

      <mesh position={[0, 0.47, 0.32]} rotation={[0.55, 0, 0]} material={materials.forkGold}>
        <cylinderGeometry args={[0.032, 0.032, 0.26, 10]} />
      </mesh>

      {/* Inline-4 Engine Core, Belly Pan & Twin-Spar Frame */}
      <mesh position={[0, 0.42, -0.08]} material={materials.frameMetal} castShadow>
        <boxGeometry args={[0.32, 0.30, 0.42]} />
      </mesh>
      <mesh position={[0, 0.24, -0.14]} rotation={[-0.12, 0, 0]} material={materials.bikeCarbon} castShadow>
        <boxGeometry args={[0.28, 0.14, 0.56]} />
      </mesh>
      <mesh position={[-0.16, 0.58, -0.08]} rotation={[0.18, 0, 0]} material={materials.frameMetal}>
        <boxGeometry args={[0.035, 0.07, 0.62]} />
      </mesh>
      <mesh position={[0.16, 0.58, -0.08]} rotation={[0.18, 0, 0]} material={materials.frameMetal}>
        <boxGeometry args={[0.035, 0.07, 0.62]} />
      </mesh>

      {/* Upswept Titanium Race Exhaust */}
      <group position={[0.20, 0.34, 0.34]} rotation={[0.42, 0.08, 0]}>
        <mesh material={materials.scooterChrome}>
          <cylinderGeometry args={[0.024, 0.028, 0.36, 12]} />
        </mesh>
        <mesh position={[0.01, 0.02, 0.26]} rotation={[Math.PI / 2, 0, 0]} material={materials.scooterChrome} castShadow>
          <cylinderGeometry args={[0.048, 0.038, 0.38, 14]} />
        </mesh>
        <mesh position={[0.01, 0.02, 0.46]} rotation={[Math.PI / 2, 0, 0]} material={materials.bikeCarbon}>
          <cylinderGeometry args={[0.042, 0.048, 0.05, 14]} />
        </mesh>
      </group>

      {/* Sculpted Fuel Tank */}
      <group position={[0, 0.72, -0.16]}>
        <mesh rotation={[0.12, 0, 0]} material={materials.scooterBody} castShadow>
          <boxGeometry args={[0.36, 0.22, 0.46]} />
        </mesh>
        <mesh position={[0, 0.08, -0.02]} rotation={[0.18, 0, 0]} material={materials.scooterBody} castShadow>
          <sphereGeometry args={[0.175, 16, 12]} />
        </mesh>
        <mesh position={[0, 0.135, -0.03]} rotation={[0.15, 0, 0]} material={materials.scooterCowlCream}>
          <boxGeometry args={[0.07, 0.02, 0.36]} />
        </mesh>
      </group>

      {/* Side Aero Fairings & Winglets */}
      <group position={[-0.19, 0.50, -0.26]} rotation={[0.05, -0.12, 0]}>
        <mesh material={materials.scooterBody} castShadow>
          <boxGeometry args={[0.06, 0.32, 0.52]} />
        </mesh>
        <mesh position={[-0.035, 0.03, -0.02]} material={materials.scooterCowlCream}>
          <boxGeometry args={[0.012, 0.045, 0.42]} />
        </mesh>
        <mesh position={[-0.06, 0.08, -0.14]} rotation={[0.15, 0, -0.15]} material={materials.bikeCarbon}>
          <boxGeometry args={[0.10, 0.018, 0.16]} />
        </mesh>
      </group>
      <group position={[0.19, 0.50, -0.26]} rotation={[0.05, 0.12, 0]}>
        <mesh material={materials.scooterBody} castShadow>
          <boxGeometry args={[0.06, 0.32, 0.52]} />
        </mesh>
        <mesh position={[0.035, 0.03, -0.02]} material={materials.scooterCowlCream}>
          <boxGeometry args={[0.012, 0.045, 0.42]} />
        </mesh>
        <mesh position={[0.06, 0.08, -0.14]} rotation={[0.15, 0, 0.15]} material={materials.bikeCarbon}>
          <boxGeometry args={[0.10, 0.018, 0.16]} />
        </mesh>
      </group>

      {/* Split Sport Saddle & Razor Tail Cowl */}
      <mesh position={[0, 0.65, 0.14]} rotation={[-0.04, 0, 0]} material={materials.scooterSeat} castShadow>
        <boxGeometry args={[0.26, 0.08, 0.34]} />
      </mesh>

      <group position={[0, 0.72, 0.50]} rotation={[-0.26, 0, 0]}>
        <mesh material={materials.scooterBody} castShadow>
          <boxGeometry args={[0.24, 0.12, 0.46]} />
        </mesh>
        <mesh position={[0, 0.065, 0]} material={materials.bikeStripeEmerald}>
          <boxGeometry args={[0.08, 0.015, 0.34]} />
        </mesh>
        <mesh position={[0, 0.01, 0.235]} material={materials.taillightRed}>
          <boxGeometry args={[0.18, 0.045, 0.02]} />
        </mesh>
      </group>

      <group position={[0, 0.56, 0.76]} rotation={[0.45, 0, 0]}>
        <mesh material={materials.bikeCarbon}>
          <boxGeometry args={[0.04, 0.24, 0.03]} />
        </mesh>
        <mesh position={[0, -0.10, 0.02]} material={materials.scooterChrome}>
          <boxGeometry args={[0.16, 0.09, 0.012]} />
        </mesh>
      </group>

      {/* Rear-Set Sport Footpegs */}
      <mesh position={[-0.20, 0.36, 0.18]} rotation={[0, 0, Math.PI / 2]} material={materials.scooterChrome}>
        <cylinderGeometry args={[0.014, 0.014, 0.10, 8]} />
      </mesh>
      <mesh position={[0.20, 0.36, 0.18]} rotation={[0, 0, Math.PI / 2]} material={materials.scooterChrome}>
        <cylinderGeometry args={[0.014, 0.014, 0.10, 8]} />
      </mesh>

      {/* Inverted USD Front Forks, Nose Cowl & Clip-On Bars */}
      <group ref={frontForkRef} position={[0, 0.335, -0.66]}>
        <SportWheel rotationAngle={wheelAngle} isFront />
        <pointLight position={[0, -0.04, 0]} color="#0ea5e9" intensity={2.2} distance={3.2} />

        <mesh position={[0, 0.27, -0.04]} rotation={[-0.22, 0, 0]} material={materials.bikeCarbon} castShadow>
          <boxGeometry args={[0.17, 0.04, 0.34]} />
        </mesh>

        <mesh position={[-0.10, 0.34, 0.10]} rotation={[0.36, 0, 0]} material={materials.forkGold}>
          <cylinderGeometry args={[0.026, 0.022, 0.68, 12]} />
        </mesh>
        <mesh position={[0.10, 0.34, 0.10]} rotation={[0.36, 0, 0]} material={materials.forkGold}>
          <cylinderGeometry args={[0.026, 0.022, 0.68, 12]} />
        </mesh>

        <group position={[0, 0.56, 0.10]} rotation={[-0.28, 0, 0]}>
          <mesh material={materials.scooterBody} castShadow>
            <boxGeometry args={[0.34, 0.20, 0.32]} />
          </mesh>
          <mesh position={[0, -0.04, -0.15]} rotation={[0.25, 0, 0]} material={materials.bikeCarbon}>
            <boxGeometry args={[0.28, 0.12, 0.12]} />
          </mesh>

          <mesh position={[-0.09, -0.02, -0.175]} rotation={[0, 0.15, -0.2]} material={materials.headlightLens}>
            <boxGeometry args={[0.10, 0.036, 0.02]} />
          </mesh>
          <mesh position={[0.09, -0.02, -0.175]} rotation={[0, -0.15, 0.2]} material={materials.headlightLens}>
            <boxGeometry args={[0.10, 0.036, 0.02]} />
          </mesh>
          <mesh position={[0, 0.02, -0.165]} material={materials.bikeCarbon}>
            <boxGeometry args={[0.06, 0.05, 0.03]} />
          </mesh>

          <mesh position={[0, 0.16, 0.02]} rotation={[0.55, 0, 0]} material={materials.windscreen}>
            <boxGeometry args={[0.26, 0.22, 0.02]} />
          </mesh>
          <mesh position={[0, 0.10, 0.12]} rotation={[-0.5, 0, 0]} material={materials.windowGlowCyan}>
            <boxGeometry args={[0.13, 0.075, 0.015]} />
          </mesh>
        </group>

        <group position={[0, 0.56, 0.24]}>
          <mesh position={[-0.24, -0.02, 0.02]} rotation={[0, 0.25, 1.38]} material={materials.scooterTire}>
            <cylinderGeometry args={[0.020, 0.020, 0.20, 10]} />
          </mesh>
          <mesh position={[0.24, -0.02, 0.02]} rotation={[0, -0.25, -1.38]} material={materials.scooterTire}>
            <cylinderGeometry args={[0.020, 0.020, 0.20, 10]} />
          </mesh>
          <mesh position={[-0.24, -0.03, -0.04]} rotation={[0, -0.25, 0]} material={materials.scooterChrome}>
            <boxGeometry args={[0.12, 0.012, 0.014]} />
          </mesh>
          <mesh position={[0.24, -0.03, -0.04]} rotation={[0, 0.25, 0]} material={materials.scooterChrome}>
            <boxGeometry args={[0.12, 0.012, 0.014]} />
          </mesh>

          <mesh position={[-0.21, 0.09, -0.10]} rotation={[0.2, 0.3, 0.2]} material={materials.bikeCarbon}>
            <boxGeometry args={[0.10, 0.04, 0.02]} />
          </mesh>
          <mesh position={[0.21, 0.09, -0.10]} rotation={[0.2, -0.3, -0.2]} material={materials.bikeCarbon}>
            <boxGeometry args={[0.10, 0.04, 0.02]} />
          </mesh>
        </group>

        {headlightOn && (
          <spotLight
            position={[0, 0.56, -0.1]}
            target-position={[0, -0.3, -24]}
            color="#e0f2fe"
            intensity={5.0}
            distance={42}
            angle={0.62}
            penumbra={0.4}
          />
        )}
      </group>
    </group>
  )
}
