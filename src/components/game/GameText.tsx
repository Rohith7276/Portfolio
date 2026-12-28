import type { ComponentProps } from 'react'
import { Text as DreiText } from '@react-three/drei'

/**
 * 3D world text wrapper that applies the Anton display font across all
 * in-game landmarks, portals, constellations, and roadside signs.
 */
export function Text(props: ComponentProps<typeof DreiText>) {
  return <DreiText font="/fonts/anton.ttf" {...props} />
}
