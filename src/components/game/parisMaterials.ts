import * as THREE from 'three'

export const PARIS_COLORS = {
  skySun: '#ffedd5',
  skyHorizon: '#fdba74',
  skyZenith: '#64748b',
  fogSunset: '#dca59e',
  fogTwilight: '#4a3b5c',
  fogNight: '#0f172a',
  sunLight: '#ffe4cc',
  ambientSunset: '#f6d5ce',
  ambientTwilight: '#8b7a9e',
  ambientNight: '#1e293b',

  stoneLight: '#edd2cc',
  stoneMid: '#dfaba2',
  stoneDark: '#cb9890',
  mansardRoof: '#334155',
  chimney: '#9c6d67',

  bridgeWall: '#edd0cb',
  bridgeArch: '#dfaba2',
  boulevardRoad: '#1e222a',
  boulevardPavement: '#d6b8b0',
  roadLine: '#fef3c7',

  waterSurface: '#1e3a8a',
  waterSkyReflect: '#93c5fd',

  // Superbike palette (Midnight Sapphire + Carbon + Cyan/Emerald accents)
  scooterPrimary: '#0c4a6e',
  scooterSecondary: '#06b6d4',
  scooterChrome: '#e2e8f0',
  scooterLeather: '#18181b',
  scooterTire: '#09090b',
  forkGold: '#f59e0b',
  frameMetal: '#334155',

  // Male Rider Outfit
  skinTone: '#cf956e',
  hairDark: '#120b06',
  glassesWire: '#38bdf8',
  topBlack: '#111827',
  pantsDenim: '#1e293b',
  bootsBlack: '#09090b',
  backpackBlack: '#090b0b',
}

function configureTexture(tex: THREE.Texture, repeatX = 1, repeatY = 1, isColor = true) {
  tex.wrapS = THREE.RepeatWrapping
  tex.wrapT = THREE.RepeatWrapping
  tex.repeat.set(repeatX, repeatY)
  tex.anisotropy = 4
  if (isColor) {
    tex.colorSpace = THREE.SRGBColorSpace
  }
  tex.needsUpdate = true
  return tex
}

function createAsphaltTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas')
  canvas.width = 256
  canvas.height = 256
  const ctx = canvas.getContext('2d')!
  ctx.fillStyle = '#06070a'
  ctx.fillRect(0, 0, 256, 256)

  for (let i = 0; i < 3500; i++) {
    const x = Math.random() * 256
    const y = Math.random() * 256
    const v = 6 + Math.floor(Math.random() * 14)
    ctx.fillStyle = `rgb(${v}, ${v + 1}, ${v + 3})`
    ctx.fillRect(x, y, 2, 2)
  }

  return configureTexture(new THREE.CanvasTexture(canvas), 2, 60, true)
}

function createSidewalkTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas')
  canvas.width = 256
  canvas.height = 256
  const ctx = canvas.getContext('2d')!
  ctx.fillStyle = '#141926'
  ctx.fillRect(0, 0, 256, 256)

  const cols = 8
  const rows = 8
  const w = 256 / cols
  const h = 256 / rows
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const shade = 20 + Math.floor(Math.random() * 14)
      ctx.fillStyle = `rgb(${shade}, ${shade + 5}, ${shade + 16})`
      const offset = r % 2 === 0 ? 0 : w * 0.5
      ctx.fillRect((c * w + offset) % 256 + 1, r * h + 1, w - 2, h - 2)
    }
  }
  ctx.strokeStyle = 'rgba(15, 23, 42, 0.7)'
  ctx.lineWidth = 1
  for (let r = 0; r <= rows; r++) {
    ctx.beginPath()
    ctx.moveTo(0, r * h)
    ctx.lineTo(256, r * h)
    ctx.stroke()
  }

  return configureTexture(new THREE.CanvasTexture(canvas), 3, 90, true)
}

function createSlateRoofTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas')
  canvas.width = 128
  canvas.height = 128
  const ctx = canvas.getContext('2d')!
  ctx.fillStyle = '#293548'
  ctx.fillRect(0, 0, 128, 128)

  const rows = 8
  const cols = 6
  const w = 128 / cols
  const h = 128 / rows
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const v = 38 + Math.floor(Math.random() * 22)
      ctx.fillStyle = `rgb(${v}, ${v + 8}, ${v + 20})`
      ctx.fillRect(c * w + 1, r * h + 1, w - 2, h - 2)
    }
  }

  return configureTexture(new THREE.CanvasTexture(canvas), 4, 2, true)
}

function loadSkylineTexture(url: string): THREE.CanvasTexture {
  const canvas = document.createElement('canvas')
  canvas.width = 1024
  canvas.height = 512
  const tex = new THREE.CanvasTexture(canvas)
  tex.wrapS = THREE.RepeatWrapping
  tex.wrapT = THREE.ClampToEdgeWrapping
  tex.colorSpace = THREE.SRGBColorSpace
  tex.anisotropy = 4

  if (typeof Image !== 'undefined') {
    const img = new Image()
    img.crossOrigin = 'anonymous'
    img.onload = () => {
      const ctx = canvas.getContext('2d')
      if (!ctx) return
      ctx.clearRect(0, 0, canvas.width, canvas.height)
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height)
      const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height)
      const data = imageData.data
      for (let i = 0; i < data.length; i += 4) {
        const maxCh = Math.max(data[i], data[i + 1], data[i + 2])
        const y = Math.floor((i / 4) / canvas.width)
        const heightFactor = y / canvas.height
        if (heightFactor < 0.72 && maxCh < 20) {
          data[i + 3] = 0
        } else if (heightFactor < 0.72 && maxCh < 42) {
          data[i + 3] = Math.min(255, (maxCh - 18) * 11)
        }
      }
      ctx.putImageData(imageData, 0, 0)
      tex.needsUpdate = true
    }
    img.src = url
  }

  return tex
}

type LazyMatCache = {
  haussmannFacade?: THREE.MeshStandardMaterial
  haussmannFacadeWarm?: THREE.MeshStandardMaterial
  techTowerFacade?: THREE.MeshStandardMaterial
  skylineBackdrop?: THREE.MeshBasicMaterial
}

function initParisMaterials() {
  const asphaltTex = createAsphaltTexture()
  const sidewalkTex = createSidewalkTexture()
  const slateTex = createSlateRoofTexture()
  const lazy: LazyMatCache = {}

  const mats = {
    facadeLight: new THREE.MeshStandardMaterial({
      color: PARIS_COLORS.stoneLight,
      roughness: 0.82,
      metalness: 0.05,
    }),
    facadeMid: new THREE.MeshStandardMaterial({
      color: PARIS_COLORS.stoneMid,
      roughness: 0.85,
      metalness: 0.05,
    }),
    facadeDark: new THREE.MeshStandardMaterial({
      color: PARIS_COLORS.stoneDark,
      roughness: 0.88,
      metalness: 0.05,
    }),
    get haussmannFacade() {
      if (!lazy.haussmannFacade) {
        const tex = configureTexture(new THREE.TextureLoader().load('/textures/haussmann-facade.jpg'), 1, 1, true)
        lazy.haussmannFacade = new THREE.MeshStandardMaterial({
          map: tex,
          emissiveMap: tex,
          emissive: new THREE.Color('#ffd6a5'),
          emissiveIntensity: 0.28,
          roughness: 0.72,
          metalness: 0.06,
        })
      }
      return lazy.haussmannFacade
    },
    get haussmannFacadeWarm() {
      if (!lazy.haussmannFacadeWarm) {
        const tex = configureTexture(new THREE.TextureLoader().load('/textures/haussmann-facade.jpg'), 1, 1, true)
        lazy.haussmannFacadeWarm = new THREE.MeshStandardMaterial({
          map: tex,
          color: new THREE.Color('#f7e6dc'),
          emissiveMap: tex,
          emissive: new THREE.Color('#ffcf91'),
          emissiveIntensity: 0.34,
          roughness: 0.75,
          metalness: 0.05,
        })
      }
      return lazy.haussmannFacadeWarm
    },
    get techTowerFacade() {
      if (!lazy.techTowerFacade) {
        const tex = configureTexture(new THREE.TextureLoader().load('/textures/tech-tower-facade.jpg'), 1, 2, true)
        lazy.techTowerFacade = new THREE.MeshStandardMaterial({
          map: tex,
          emissiveMap: tex,
          emissive: new THREE.Color('#bae6fd'),
          emissiveIntensity: 0.42,
          roughness: 0.16,
          metalness: 0.62,
        })
      }
      return lazy.techTowerFacade
    },
    get skylineBackdrop() {
      if (!lazy.skylineBackdrop) {
        lazy.skylineBackdrop = new THREE.MeshBasicMaterial({
          map: loadSkylineTexture('/textures/city-skyline.jpg'),
          transparent: true,
          depthWrite: false,
          side: THREE.DoubleSide,
        })
      }
      return lazy.skylineBackdrop
    },
    mansardRoof: new THREE.MeshStandardMaterial({
      map: slateTex,
      roughness: 0.58,
      metalness: 0.32,
    }),
    awningDark: new THREE.MeshStandardMaterial({
      color: '#1e3a2f',
      roughness: 0.75,
      metalness: 0.08,
    }),
    windowGlass: new THREE.MeshStandardMaterial({
      color: '#f8fafc',
      roughness: 0.15,
      metalness: 0.85,
    }),
    windowGlowWarm: new THREE.MeshStandardMaterial({
      color: '#fef08a',
      emissive: '#f59e0b',
      emissiveIntensity: 1.8,
      roughness: 0.3,
    }),
    windowGlowCyan: new THREE.MeshStandardMaterial({
      color: '#a5f3fc',
      emissive: '#06b6d4',
      emissiveIntensity: 1.4,
      roughness: 0.3,
    }),
    bridgeStone: new THREE.MeshStandardMaterial({
      color: '#1e293b',
      roughness: 0.72,
      metalness: 0.18,
    }),
    curbStone: new THREE.MeshStandardMaterial({
      color: '#334155',
      roughness: 0.75,
      metalness: 0.15,
    }),

    roadAsphalt: new THREE.MeshStandardMaterial({
      map: asphaltTex,
      color: '#06070a',
      roughness: 0.62,
      metalness: 0.22,
    }),
    pavement: new THREE.MeshStandardMaterial({
      map: sidewalkTex,
      roughness: 0.78,
      metalness: 0.1,
    }),
    roadLine: new THREE.MeshStandardMaterial({
      color: '#ffffff',
      roughness: 0.25,
      emissive: '#ffffff',
      emissiveIntensity: 0.55,
    }),
    roadCatEye: new THREE.MeshStandardMaterial({
      color: '#ffffff',
      emissive: '#818cf8',
      emissiveIntensity: 2.2,
      roughness: 0.1,
    }),

    eiffelMetal: new THREE.MeshStandardMaterial({
      color: '#64748b',
      roughness: 0.45,
      metalness: 0.65,
    }),
    eiffelGlow: new THREE.MeshStandardMaterial({
      color: '#e0f2fe',
      emissive: '#6366f1',
      emissiveIntensity: 2.5,
    }),
    lampPost: new THREE.MeshStandardMaterial({
      color: '#111827',
      roughness: 0.3,
      metalness: 0.85,
    }),
    lampGlow: new THREE.MeshStandardMaterial({
      color: '#ffffff',
      emissive: '#ffffff',
      emissiveIntensity: 3.6,
    }),
    treeFoliage: new THREE.MeshStandardMaterial({
      color: '#0f4c3a',
      roughness: 0.82,
      metalness: 0.04,
    }),
    treeFoliageAutumn: new THREE.MeshStandardMaterial({
      color: '#115e59',
      roughness: 0.80,
      metalness: 0.05,
    }),
    treeFoliageTop: new THREE.MeshStandardMaterial({
      color: '#1e6b5e',
      roughness: 0.78,
      metalness: 0.05,
    }),
    pineDark: new THREE.MeshStandardMaterial({
      color: '#0b3b2e',
      roughness: 0.84,
      metalness: 0.04,
    }),
    pineBlend: new THREE.MeshStandardMaterial({
      color: '#134e4a',
      roughness: 0.80,
      metalness: 0.05,
    }),
    pineWinter: new THREE.MeshStandardMaterial({
      color: '#163840',
      roughness: 0.82,
      metalness: 0.05,
    }),
    snowMat: new THREE.MeshStandardMaterial({
      color: '#f8fafc',
      emissive: '#e0f2fe',
      emissiveIntensity: 0.16,
      roughness: 0.65,
      metalness: 0.04,
    }),
    snowGroundMat: new THREE.MeshStandardMaterial({
      color: '#cbd5e1',
      emissive: '#94a3b8',
      emissiveIntensity: 0.06,
      roughness: 0.82,
      metalness: 0.02,
    }),
    treeTrunk: new THREE.MeshStandardMaterial({
      color: '#3e2723',
      roughness: 0.9,
    }),
    water: new THREE.MeshStandardMaterial({
      color: '#1e3a8a',
      roughness: 0.05,
      metalness: 0.8,
      transparent: true,
      opacity: 0.92,
    }),

    // Superbike Materials
    scooterBody: new THREE.MeshStandardMaterial({
      color: PARIS_COLORS.scooterPrimary,
      roughness: 0.18,
      metalness: 0.72,
    }),
    scooterCowlCream: new THREE.MeshStandardMaterial({
      color: PARIS_COLORS.scooterSecondary,
      emissive: '#0891b2',
      emissiveIntensity: 0.7,
      roughness: 0.2,
      metalness: 0.6,
    }),
    wheelNeonBlue: new THREE.MeshStandardMaterial({
      color: '#38bdf8',
      emissive: '#0ea5e9',
      emissiveIntensity: 3.8,
      roughness: 0.1,
      metalness: 0.2,
    }),
    bikeStripeEmerald: new THREE.MeshStandardMaterial({
      color: '#34d399',
      emissive: '#10b981',
      emissiveIntensity: 0.9,
      roughness: 0.2,
    }),
    bikeCarbon: new THREE.MeshStandardMaterial({
      color: '#090d16',
      roughness: 0.38,
      metalness: 0.45,
    }),
    frameMetal: new THREE.MeshStandardMaterial({
      color: PARIS_COLORS.frameMetal,
      roughness: 0.32,
      metalness: 0.82,
    }),
    forkGold: new THREE.MeshStandardMaterial({
      color: PARIS_COLORS.forkGold,
      roughness: 0.22,
      metalness: 0.88,
    }),
    windscreen: new THREE.MeshStandardMaterial({
      color: '#020617',
      roughness: 0.08,
      metalness: 0.9,
      transparent: true,
      opacity: 0.78,
    }),
    scooterChrome: new THREE.MeshStandardMaterial({
      color: '#e2e8f0',
      roughness: 0.14,
      metalness: 0.94,
    }),
    scooterSeat: new THREE.MeshStandardMaterial({
      color: PARIS_COLORS.scooterLeather,
      roughness: 0.7,
      metalness: 0.1,
    }),
    scooterTire: new THREE.MeshStandardMaterial({
      color: PARIS_COLORS.scooterTire,
      roughness: 0.9,
      metalness: 0.08,
    }),
    headlightLens: new THREE.MeshStandardMaterial({
      color: '#e0f2fe',
      emissive: '#38bdf8',
      emissiveIntensity: 4.0,
      roughness: 0.1,
    }),
    taillightRed: new THREE.MeshStandardMaterial({
      color: '#dc2626',
      emissive: '#ef4444',
      emissiveIntensity: 3.0,
      roughness: 0.2,
    }),

    // Male Rider Materials
    skin: new THREE.MeshStandardMaterial({
      color: PARIS_COLORS.skinTone,
      roughness: 0.65,
      metalness: 0.0,
    }),
    hair: new THREE.MeshStandardMaterial({
      color: PARIS_COLORS.hairDark,
      roughness: 0.78,
    }),
    hairHighlight: new THREE.MeshStandardMaterial({
      color: '#291a10',
      roughness: 0.72,
    }),
    glasses: new THREE.MeshStandardMaterial({
      color: '#0f172a',
      roughness: 0.15,
      metalness: 0.9,
    }),
    blackTop: new THREE.MeshStandardMaterial({
      color: PARIS_COLORS.topBlack,
      roughness: 0.68,
      metalness: 0.18,
    }),
    jacketAccent: new THREE.MeshStandardMaterial({
      color: '#0284c7',
      emissive: '#0369a1',
      emissiveIntensity: 0.35,
      roughness: 0.45,
    }),
    pantsDenim: new THREE.MeshStandardMaterial({
      color: PARIS_COLORS.pantsDenim,
      roughness: 0.78,
      metalness: 0.08,
    }),
    whiteShoes: new THREE.MeshStandardMaterial({
      color: PARIS_COLORS.bootsBlack,
      roughness: 0.45,
      metalness: 0.2,
    }),
    backpack: new THREE.MeshStandardMaterial({
      color: PARIS_COLORS.backpackBlack,
      roughness: 0.75,
    }),
  }

  return mats
}

let cachedMaterials: ReturnType<typeof initParisMaterials> | null = null

export function createParisMaterials() {
  if (!cachedMaterials) {
    cachedMaterials = initParisMaterials()
  }
  return cachedMaterials
}
