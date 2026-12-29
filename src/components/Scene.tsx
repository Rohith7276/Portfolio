import { Canvas, useThree } from '@react-three/fiber'
import { AdaptiveDpr, AdaptiveEvents } from '@react-three/drei'
import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import CinematicWorld from './game/CinematicWorld'
import { journeyStore, liveSim } from './game/journeyStore'

// Sets the Three.js scene background color to the deep blue-purple night theme
function SceneBackground() {
  const { scene } = useThree()
  useEffect(() => {
    scene.background = new THREE.Color('#070b18')
  }, [scene])
  return null
}

export default function Scene() {
  const containerRef = useRef<HTMLDivElement>(null)
  const [hideCursor, setHideCursor] = useState(() => {
    const s = journeyStore.getState()
    return (s.phase === 'riding' || s.phase === 'mounting') && !s.isMenuOpen && !s.journalOpen
  })

  useEffect(() => {
    return journeyStore.subscribe((s) => {
      const nextHide =
        (s.phase === 'riding' || s.phase === 'mounting') && !s.isMenuOpen && !s.journalOpen
      setHideCursor((prev) => (prev === nextHide ? prev : nextHide))
    })
  }, [])

  // Sync pointer lock state & release lock whenever UI modals/menus/arrival open
  useEffect(() => {
    const handlePointerLockChange = () => {
      const canvas = containerRef.current?.querySelector('canvas')
      liveSim.isPointerLocked = !!canvas && document.pointerLockElement === canvas
    }
    document.addEventListener('pointerlockchange', handlePointerLockChange)
    return () => {
      document.removeEventListener('pointerlockchange', handlePointerLockChange)
      liveSim.isPointerLocked = false
      if (document.pointerLockElement) {
        try {
          document.exitPointerLock()
        } catch {
          // ignore
        }
      }
    }
  }, [])

  useEffect(() => {
    if (!hideCursor && document.pointerLockElement) {
      try {
        document.exitPointerLock()
      } catch {
        // ignore
      }
    }
  }, [hideCursor])

  const handleCanvasClick = () => {
    if (!hideCursor) return
    const canvas = containerRef.current?.querySelector('canvas')
    if (canvas && document.pointerLockElement !== canvas && canvas.requestPointerLock) {
      try {
        const res = canvas.requestPointerLock() as unknown as Promise<void> | undefined
        if (res && typeof res.catch === 'function') {
          res.catch(() => {})
        }
      } catch {
        // ignore if browser declines pointer lock
      }
    }
  }

  return (
    <div
      id="scene-3d-root"
      ref={containerRef}
      onClick={handleCanvasClick}
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 0,
        background: '#070b18',
        cursor: hideCursor ? 'none' : 'auto',
      }}
    >
      <Canvas
        gl={{
          antialias: true,
          alpha: false,
          powerPreference: 'high-performance',
          stencil: false,
          depth: true,
        }}
        camera={{ position: [0.6, 1.65, 3.8], fov: 55, near: 0.2, far: 950 }}
        dpr={[1, 1.35]}
        shadows
      >
        <SceneBackground />
        <AdaptiveDpr pixelated />
        <AdaptiveEvents />
        <CinematicWorld />
      </Canvas>
    </div>
  )
}
