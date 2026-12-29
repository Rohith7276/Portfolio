import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import * as THREE from 'three'
import {
  SiReact,
  SiNextdotjs,
  SiNodedotjs,
  SiExpress,
  SiMongodb,
  SiRedis,
  SiDocker,
  SiTypescript,
  SiJavascript,
  SiCplusplus,
  SiPython,
  SiTailwindcss,
  SiGreensock,
  SiThreedotjs,
  SiLinux,
  SiSocketdotio,
  SiWebrtc,
} from 'react-icons/si'
import { FaAws } from 'react-icons/fa'

export type RoadIconKey =
  | 'spark-1'
  | 'spark-2'
  | 'spark-3'
  | 'spark-4'
  | 'spark-5'
  | 'spark-6'
  | 'spark-7'
  | 'spark-8'
  | 'react'
  | 'nextjs'
  | 'typescript'
  | 'javascript'
  | 'cpp'
  | 'python'
  | 'tailwind'
  | 'gsap'
  | 'threejs'
  | 'nodejs'
  | 'express'
  | 'mongodb'
  | 'redis'
  | 'docker'
  | 'aws'
  | 'webrtc'
  | 'socketio'
  | 'linux'

const ICON_CONFIG: Record<RoadIconKey, { component: any; color: string }> = {
  'spark-1': { component: SiReact, color: '#61DAFB' },
  'spark-2': { component: SiTypescript, color: '#38bdf8' },
  'spark-3': { component: SiNodedotjs, color: '#5FA04E' },
  'spark-4': { component: SiDocker, color: '#2496ED' },
  'spark-5': { component: SiWebrtc, color: '#a855f7' },
  'spark-6': { component: FaAws, color: '#FF9900' },
  'spark-7': { component: SiMongodb, color: '#47A248' },
  'spark-8': { component: SiSocketdotio, color: '#e2e8f0' },
  react: { component: SiReact, color: '#61DAFB' },
  nextjs: { component: SiNextdotjs, color: '#ffffff' },
  typescript: { component: SiTypescript, color: '#3178C6' },
  javascript: { component: SiJavascript, color: '#F7DF1E' },
  cpp: { component: SiCplusplus, color: '#38bdf8' },
  python: { component: SiPython, color: '#3776AB' },
  tailwind: { component: SiTailwindcss, color: '#38B2AC' },
  gsap: { component: SiGreensock, color: '#88CE02' },
  threejs: { component: SiThreedotjs, color: '#ffffff' },
  nodejs: { component: SiNodedotjs, color: '#5FA04E' },
  express: { component: SiExpress, color: '#e2e8f0' },
  mongodb: { component: SiMongodb, color: '#47A248' },
  redis: { component: SiRedis, color: '#FF4438' },
  docker: { component: SiDocker, color: '#2496ED' },
  aws: { component: FaAws, color: '#FF9900' },
  webrtc: { component: SiWebrtc, color: '#38bdf8' },
  socketio: { component: SiSocketdotio, color: '#ffffff' },
  linux: { component: SiLinux, color: '#FCC624' },
}

const textureCache = new Map<RoadIconKey, THREE.CanvasTexture>()

/**
 * Renders a glowing dark-glass circular medallion texture containing the crisp
 * SVG brand icon for a given RoadIconKey, cached for 60fps Three.js sprites.
 */
export function getRoadIconTexture(key: RoadIconKey): THREE.CanvasTexture {
  const cached = textureCache.get(key)
  if (cached) return cached

  const entry = ICON_CONFIG[key] || ICON_CONFIG.react
  const size = 256
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size
  const ctx = canvas.getContext('2d')!

  const drawBadgeBase = () => {
    ctx.clearRect(0, 0, size, size)

    // Outer ambient glow
    const glow = ctx.createRadialGradient(128, 128, 52, 128, 128, 124)
    glow.addColorStop(0, `${entry.color}55`)
    glow.addColorStop(1, 'rgba(0,0,0,0)')
    ctx.fillStyle = glow
    ctx.beginPath()
    ctx.arc(128, 128, 124, 0, Math.PI * 2)
    ctx.fill()

    // Dark navy glass disc
    ctx.fillStyle = 'rgba(9, 17, 33, 0.94)'
    ctx.beginPath()
    ctx.arc(128, 128, 92, 0, Math.PI * 2)
    ctx.fill()

    // Colored neon ring border
    ctx.strokeStyle = entry.color
    ctx.lineWidth = 6
    ctx.beginPath()
    ctx.arc(128, 128, 90, 0, Math.PI * 2)
    ctx.stroke()
  }

  drawBadgeBase()
  const tex = new THREE.CanvasTexture(canvas)
  tex.colorSpace = THREE.SRGBColorSpace

  if (typeof Image !== 'undefined') {
    let rawSvg = renderToStaticMarkup(
      createElement(entry.component, { size: 120, color: entry.color })
    )
    if (!rawSvg.includes('xmlns=')) {
      rawSvg = rawSvg.replace('<svg', '<svg xmlns="http://www.w3.org/2000/svg"')
    }
    rawSvg = rawSvg.replace(/currentColor/g, entry.color)

    const img = new Image()
    img.onload = () => {
      drawBadgeBase()
      ctx.drawImage(img, (size - 116) / 2, (size - 116) / 2, 116, 116)
      tex.needsUpdate = true
    }
    img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(rawSvg)}`
  }

  textureCache.set(key, tex)
  return tex
}
