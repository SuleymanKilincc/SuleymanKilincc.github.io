'use client'

// Halcyon's speech pipeline as five stations in a row. A phone is too narrow for all five,
// so there the camera follows whichever station is working.
// One spoken turn is played back against a clock in milliseconds, relative to the
// moment the speaker stops talking, using the timings measured for the real pipeline.
// Everything is drawn in code: nothing is downloaded besides this script.

import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Environment, Html, Lightformer, OrbitControls, RoundedBox } from '@react-three/drei'
import { Bloom, EffectComposer, N8AO, ToneMapping } from '@react-three/postprocessing'
import { ToneMappingMode } from 'postprocessing'
import { MutableRefObject, ReactNode, useEffect, useMemo, useRef, useState } from 'react'
import * as THREE from 'three'
import TouchScroll from './TouchScroll'
import { brushed, dieTexture } from './hardware/textures'

export type StationId = 'mic' | 'vad' | 'stt' | 'llm' | 'tts'
export const STATIONS: StationId[] = ['mic', 'vad', 'stt', 'llm', 'tts']

// Milliseconds relative to the end of the speaker's sentence.
// The 480 ms, the speech-to-text and the first-token durations are middle values of the
// measured ranges; first audio sits in the middle of the measured 1.1-1.6 s.
export const TIMELINE = {
  start: -1200,
  silenceEnd: 480,
  sttEnd: 785, // 480 + 305 (234-377)
  firstToken: 909, // + 124 (114-134)
  firstAudio: 1350,
  end: 2600,
  // The model keeps writing the rest of the answer while the first sentence is spoken.
  // How long that takes is not measured; this is only for the picture.
  writingEnd: 2300,
} as const

const CYAN = '#22d3ee'
const GREEN = '#34d399'
const AMBER = '#fbbf24'
const GLOW: Record<StationId, string> = { mic: CYAN, vad: CYAN, stt: GREEN, llm: GREEN, tts: AMBER }

// Colours brighter than white: only these pass the bloom threshold, so only lights glow.
const hot = (hex: string, k: number) => new THREE.Color(hex).multiplyScalar(k)
const HOT = { cyan: hot(CYAN, 2.6), green: hot(GREEN, 2.4), amber: hot(AMBER, 2.4) }
const HOT_BY: Record<StationId, THREE.Color> = { mic: HOT.cyan, vad: HOT.cyan, stt: HOT.green, llm: HOT.green, tts: HOT.amber }
const IDLE = new THREE.Color('#3b3f4a')
const SPEECH_FRAME = hot(CYAN, 2.2)
const SILENT_FRAME = new THREE.Color('#5b616e')

export interface HalcyonSceneProps {
  timeRef: MutableRefObject<number>
  interruptRef: MutableRefObject<number | null>
  selected: StationId | null
  onSelect: (id: StationId | null) => void
  names: Record<StationId, string>
  counter: string // "silence {ms} / 480 ms"
  reduced: boolean
}

const LABEL_STYLE = { pointerEvents: 'none' } as const

const smooth = (a: number, b: number, x: number) => {
  const k = Math.min(Math.max((x - a) / (b - a), 0), 1)
  return k * k * (3 - 2 * k)
}
// 1 inside [from, to], easing in and out over `edge` milliseconds
const within = (t: number, from: number, to: number, edge = 120) => smooth(from - edge, from, t) * (1 - smooth(to, to + edge, t))

function activity(id: StationId, t: number, stop: number | null) {
  const speakingEnd = stop ?? TIMELINE.end
  switch (id) {
    case 'mic': return within(t, TIMELINE.start, 0)
    case 'vad': return within(t, TIMELINE.start, TIMELINE.silenceEnd)
    case 'stt': return within(t, TIMELINE.silenceEnd, TIMELINE.sttEnd)
    case 'llm': return within(t, TIMELINE.sttEnd, Math.min(TIMELINE.writingEnd, speakingEnd + 200))
    case 'tts': return within(t, TIMELINE.firstAudio, speakingEnd)
  }
}

// Which station the clock is at.
export function stationAt(t: number) {
  if (t < 0) return 0
  if (t < TIMELINE.silenceEnd) return 1
  if (t < TIMELINE.sttEnd) return 2
  if (t < TIMELINE.firstAudio) return 3
  return 4
}

function canvasTexture(width: number, height: number, draw: (ctx: CanvasRenderingContext2D) => void) {
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d')!
  draw(ctx)
  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.anisotropy = 8
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping
  return texture
}

function Mat({ color, metal = 0.3, rough = 0.5 }: { color: string; metal?: number; rough?: number }) {
  return <meshStandardMaterial color={color} metalness={metal} roughness={rough} emissive={CYAN} emissiveIntensity={0} />
}

interface StationProps {
  id: StationId
  position: [number, number, number]
  label: string
  labelAt: [number, number, number]
  timeRef: MutableRefObject<number>
  interruptRef: MutableRefObject<number | null>
  glowColour: string
  showLabel: boolean
  selected: boolean
  onSelect: (id: StationId) => void
  children: ReactNode
}

// A station stands on a round plate. The plate's rim lights up while the station is working
// and a little when it is picked or hovered; the parts on it take a faint glow of the same colour.
function Station({ id, position, label, labelAt, timeRef, interruptRef, glowColour, showLabel, selected, onSelect, children }: StationProps) {
  const group = useRef<THREE.Group>(null)
  const rim = useRef<THREE.MeshBasicMaterial>(null)
  const materials = useRef<THREE.MeshStandardMaterial[]>([])
  const [hovered, setHovered] = useState(false)
  const lamp = useRef<THREE.PointLight>(null)
  const pool = useRef<THREE.MeshBasicMaterial>(null)
  const brush = useMemo(() => brushed(9, [3, 1]), [])
  const poolMap = useMemo(
    () =>
      canvasTexture(256, 256, ctx => {
        const glow = ctx.createRadialGradient(128, 128, 40, 128, 128, 128)
        glow.addColorStop(0, 'rgba(255,255,255,0.9)')
        glow.addColorStop(0.45, 'rgba(255,255,255,0.3)')
        glow.addColorStop(1, 'rgba(255,255,255,0)')
        ctx.fillStyle = glow
        ctx.fillRect(0, 0, 256, 256)
      }),
    [],
  )

  useEffect(() => {
    const found: THREE.MeshStandardMaterial[] = []
    group.current?.traverse(object => {
      const mesh = object as THREE.Mesh
      if (!mesh.isMesh || mesh.userData.light) return
      mesh.castShadow = true
      mesh.receiveShadow = true
      const material = mesh.material
      if (material && !Array.isArray(material) && 'emissive' in material) found.push(material as THREE.MeshStandardMaterial)
    })
    for (const material of found) material.emissive.set(glowColour)
    materials.current = found
  }, [glowColour])

  useEffect(() => {
    document.body.style.cursor = hovered ? 'pointer' : ''
    return () => {
      document.body.style.cursor = ''
    }
  }, [hovered])

  useFrame((_, delta) => {
    const work = activity(id, timeRef.current, interruptRef.current)
    // The bodies are dark, so even a little emission is plenty.
    const glow = Math.max(work * 0.03, selected ? 0.012 : 0, hovered ? 0.02 : 0)
    for (const material of materials.current) {
      material.emissiveIntensity = THREE.MathUtils.damp(material.emissiveIntensity, glow, 12, delta)
    }
    if (rim.current) {
      const level = Math.max(work, selected ? 0.55 : 0, hovered ? 0.35 : 0)
      rim.current.color.copy(HOT_BY[id]).multiplyScalar(0.16 + level * 1.0)
    }
    const shine = Math.max(work, selected ? 0.18 : 0, hovered ? 0.22 : 0)
    if (lamp.current) lamp.current.intensity = THREE.MathUtils.damp(lamp.current.intensity, 0.25 + shine * 3.2, 10, delta)
    if (pool.current) pool.current.opacity = THREE.MathUtils.damp(pool.current.opacity, 0.1 + shine * 0.34, 10, delta)
  })

  return (
    <group
      ref={group}
      position={position}
      onClick={event => {
        event.stopPropagation()
        onSelect(id)
      }}
      onPointerOver={event => {
        event.stopPropagation()
        setHovered(true)
      }}
      onPointerOut={() => setHovered(false)}
    >
      <mesh position={[0, -1.02, 0]}>
        <cylinderGeometry args={[1.08, 1.11, 0.08, 72]} />
        <meshStandardMaterial color="#0d0f14" metalness={0.9} roughness={0.28} />
      </mesh>
      <mesh position={[0, -0.96, 0]}>
        <cylinderGeometry args={[0.99, 1.02, 0.045, 72]} />
        <meshStandardMaterial color="#2a2e38" metalness={0.92} roughness={0.75} roughnessMap={brush} />
      </mesh>
      <mesh position={[0, -1.062, 0]} rotation={[-Math.PI / 2, 0, 0]} userData={{ light: true }} raycast={() => null}>
        <planeGeometry args={[3.4, 3.4]} />
        <meshBasicMaterial ref={pool} map={poolMap} color={glowColour} transparent opacity={0.1} depthWrite={false} />
      </mesh>
      <pointLight ref={lamp} position={[0, -0.5, 0.75]} color={glowColour} intensity={0.25} distance={3.2} />
      <mesh position={[0, -0.935, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.97, 0.014, 8, 96]} />
        <meshBasicMaterial ref={rim} color={HOT_BY[id]} toneMapped={false} />
      </mesh>
      {children}
      {showLabel && (
        <Html position={labelAt} center zIndexRange={[20, 0]} style={LABEL_STYLE}>
          <span
            className={`theme-dark font-geist-mono whitespace-nowrap rounded-md border px-2 py-1 text-[0.625rem] ${
              selected ? 'border-cyan-300/60 bg-black/75 text-cyan-200' : 'border-white/15 bg-black/75 text-zinc-300'
            }`}
          >
            {label}
          </span>
        </Html>
      )}
    </group>
  )
}

// A row of bars that rise and fall like a waveform while `level` is above zero.
function Bars({ count, width, level, color }: { count: number; width: number; level: () => number; color: THREE.Color }) {
  const bars = useRef<(THREE.Mesh | null)[]>([])
  useFrame(({ clock }) => {
    const amount = level()
    const time = clock.elapsedTime
    bars.current.forEach((bar, i) => {
      if (!bar) return
      const wave = 0.5 + 0.5 * Math.sin(time * 9 + i * 0.9) * Math.sin(time * 3.1 + i * 0.37)
      const height = 0.04 + amount * (0.12 + 0.55 * Math.abs(wave))
      bar.scale.y = height
      bar.position.y = height / 2
    })
  })
  return (
    <group position={[-width / 2, 0, 0]}>
      {Array.from({ length: count }, (_, i) => (
        <mesh key={i} ref={el => { bars.current[i] = el }} position={[(i / (count - 1)) * width, 0.02, 0]}>
          <boxGeometry args={[(width / count) * 0.55, 1, 0.06]} />
          <meshBasicMaterial color={color} toneMapped={false} />
        </mesh>
      ))}
    </group>
  )
}

// Little pieces that travel from one station to the next while a stage is handing over.
// Dots are light packets; tiles are audio frames (tinted by whether they hold speech) or tokens.
function Stream({ from, to, level, color, count = 5, speed = 0.9, shape = 'dot', tint }: {
  from: THREE.Vector3
  to: THREE.Vector3
  level: () => number
  color: THREE.Color
  count?: number
  speed?: number
  shape?: 'dot' | 'tile' | 'token'
  tint?: () => THREE.Color
}) {
  const dots = useRef<(THREE.Mesh | null)[]>([])
  const axis = useMemo(() => to.clone().sub(from).normalize(), [from, to])
  useFrame(({ clock }) => {
    const amount = level()
    const colour = tint?.()
    dots.current.forEach((dot, i) => {
      if (!dot) return
      const u = (clock.elapsedTime * speed + i / count) % 1
      dot.position.lerpVectors(from, to, u)
      dot.scale.setScalar(amount * (0.6 + 0.4 * Math.sin(u * Math.PI)) + 0.0001)
      if (colour) (dot.material as THREE.MeshBasicMaterial).color.copy(colour)
    })
  })
  const wide = shape === 'token'
  const pointing = Math.abs(axis.y) > 0.5
  return (
    <>
      {Array.from({ length: count }, (_, i) => (
        <mesh key={i} ref={el => { dots.current[i] = el }} rotation={pointing ? [0, 0, 0] : [0, 0, 0]}>
          {shape === 'dot' ? <sphereGeometry args={[0.07, 12, 12]} /> : wide ? <boxGeometry args={[0.22 + (i % 3) * 0.08, 0.09, 0.03]} /> : <boxGeometry args={[0.045, 0.2, 0.03]} />}
          <meshBasicMaterial color={color} toneMapped={false} />
        </mesh>
      ))}
    </>
  )
}

function Pipe({ from, to }: { from: THREE.Vector3; to: THREE.Vector3 }) {
  const mid = from.clone().add(to).multiplyScalar(0.5)
  const length = from.distanceTo(to)
  const quaternion = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), to.clone().sub(from).normalize())
  return (
    <mesh position={mid} quaternion={quaternion}>
      <cylinderGeometry args={[0.016, 0.016, length, 8]} />
      <meshBasicMaterial color="#6b7280" transparent opacity={0.55} />
    </mesh>
  )
}

// A studio condenser microphone in a shock mount, with a pop filter in front.
function Microphone({ timeRef }: { timeRef: MutableRefObject<number> }) {
  const textures = useMemo(() => {
    const grille = canvasTexture(256, 256, ctx => {
      ctx.fillStyle = '#16181e'
      ctx.fillRect(0, 0, 256, 256)
      for (let y = 0; y < 256; y += 12) {
        for (let x = (y / 12) % 2 ? 6 : 0; x < 256; x += 12) {
          ctx.fillStyle = '#4a4f5c'
          ctx.beginPath()
          ctx.arc(x, y, 3.4, 0, Math.PI * 2)
          ctx.fill()
        }
      }
    })
    grille.repeat.set(3, 2)
    const mesh = canvasTexture(256, 256, ctx => {
      ctx.clearRect(0, 0, 256, 256)
      ctx.strokeStyle = 'rgba(210,220,235,0.9)'
      ctx.lineWidth = 2
      for (let i = 0; i <= 256; i += 8) {
        ctx.beginPath()
        ctx.moveTo(i, 0)
        ctx.lineTo(i, 256)
        ctx.moveTo(0, i)
        ctx.lineTo(256, i)
        ctx.stroke()
      }
    })
    mesh.repeat.set(2, 2)
    return { grille, mesh }
  }, [])
  const led = useRef<THREE.MeshBasicMaterial>(null)
  useFrame(() => {
    const listening = activity('mic', timeRef.current, null)
    led.current?.color.copy(HOT.cyan).multiplyScalar(0.12 + listening * 1)
  })
  const bands = Array.from({ length: 8 }, (_, i) => (i / 8) * Math.PI * 2)
  return (
    <group position={[0, 0, 0]}>
      <mesh position={[0, -0.9, 0]}>
        <cylinderGeometry args={[0.34, 0.4, 0.07, 32]} />
        <Mat color="#23262e" metal={0.8} rough={0.35} />
      </mesh>
      <mesh position={[0, -0.5, 0]}>
        <cylinderGeometry args={[0.032, 0.032, 0.8, 12]} />
        <Mat color="#9aa0aa" metal={0.95} rough={0.25} />
      </mesh>
      <group position={[0, 0.28, 0]}>
        {/* shock mount: an outer ring held to the body by elastic bands */}
        <mesh>
          <torusGeometry args={[0.5, 0.026, 10, 64]} />
          <Mat color="#aab0ba" metal={0.95} rough={0.25} />
        </mesh>
        {bands.map(angle => (
          <mesh key={angle} position={[Math.cos(angle) * 0.36, Math.sin(angle) * 0.36, 0]} rotation={[0, 0, angle + Math.PI / 2]}>
            <boxGeometry args={[0.012, 0.28, 0.012]} />
            <meshStandardMaterial color="#d6c7a3" roughness={0.8} />
          </mesh>
        ))}
        <mesh position={[0, 0, 0]}>
          <capsuleGeometry args={[0.215, 0.52, 10, 32]} />
          <meshStandardMaterial map={textures.grille} bumpMap={textures.grille} bumpScale={1.2} color="#d8dce4" metalness={0.9} roughness={0.38} emissive={CYAN} emissiveIntensity={0} />
        </mesh>
        <mesh position={[0, -0.32, 0]}>
          <cylinderGeometry args={[0.225, 0.225, 0.07, 32]} />
          <Mat color="#1d2027" metal={0.9} rough={0.3} />
        </mesh>
        <mesh position={[0, -0.375, 0]}>
          <cylinderGeometry args={[0.232, 0.232, 0.025, 32]} />
          <meshBasicMaterial ref={led} color={HOT.cyan} toneMapped={false} />
        </mesh>
        <mesh position={[0, -0.55, 0]}>
          <cylinderGeometry args={[0.03, 0.03, 0.2, 12]} />
          <Mat color="#9aa0aa" metal={0.95} rough={0.25} />
        </mesh>
      </group>
      {/* pop filter */}
      <group position={[0, 0.28, 0.62]}>
        <mesh>
          <torusGeometry args={[0.46, 0.014, 8, 64]} />
          <Mat color="#23262e" metal={0.8} rough={0.4} />
        </mesh>
        <mesh>
          <circleGeometry args={[0.46, 48]} />
          <meshBasicMaterial map={textures.mesh} transparent opacity={0.22} depthWrite={false} side={THREE.DoubleSide} />
        </mesh>
      </group>
    </group>
  )
}

// The voice detection gate: its ring fills up through the 480 ms of silence that ends a turn.
function Gate({ timeRef, counter, showCounter }: { timeRef: MutableRefObject<number>; counter: string; showCounter: boolean }) {
  const segments = useRef<(THREE.Mesh | null)[]>([])
  const readout = useRef<HTMLSpanElement>(null)
  const template = useRef(counter)
  template.current = counter
  useFrame(() => {
    const t = timeRef.current
    const progress = smooth(0, TIMELINE.silenceEnd, t) * (t < TIMELINE.silenceEnd + 150 ? 1 : 0)
    const lit = Math.floor(progress * 24 + 0.0001)
    segments.current.forEach((segment, i) => {
      const material = segment?.material as THREE.MeshBasicMaterial | undefined
      if (material) material.color.copy(i < lit ? HOT.cyan : IDLE)
    })
    if (readout.current) {
      const waiting = t >= 0 && t < TIMELINE.silenceEnd + 150
      readout.current.style.opacity = waiting ? '1' : '0'
      if (waiting) readout.current.textContent = template.current.replace('{ms}', String(Math.min(Math.round(t), TIMELINE.silenceEnd)))
    }
  })
  return (
    <group>
      {[-0.62, 0.62].map(z => (
        <RoundedBox key={z} args={[0.16, 1.7, 0.16]} radius={0.03} position={[0, -0.09, z]}>
          <Mat color="#2a2d36" metal={0.8} rough={0.35} />
        </RoundedBox>
      ))}
      <RoundedBox args={[0.16, 0.14, 1.4]} radius={0.03} position={[0, 0.8, 0]}>
        <Mat color="#2a2d36" metal={0.8} rough={0.35} />
      </RoundedBox>
      <group rotation={[0, Math.PI / 2, 0]} position={[0, 0.05, 0]}>
        {Array.from({ length: 24 }, (_, i) => {
          const angle = (i / 24) * Math.PI * 2 + Math.PI / 2
          return (
            <mesh
              key={i}
              ref={el => { segments.current[i] = el }}
              position={[Math.cos(-angle) * 0.42, Math.sin(-angle) * 0.42, 0]}
              rotation={[0, 0, -angle + Math.PI / 2]}
            >
              <boxGeometry args={[0.09, 0.05, 0.05]} />
              <meshBasicMaterial color={IDLE} toneMapped={false} />
            </mesh>
          )
        })}
      </group>
      {showCounter && (
        <Html position={[0, 1.3, 0]} center zIndexRange={[20, 0]} style={LABEL_STYLE}>
          <span
            ref={readout}
            className="theme-dark font-geist-mono whitespace-nowrap rounded-md border border-cyan-300/40 bg-black/75 px-2 py-1 text-[0.625rem] text-cyan-200 transition-opacity"
            style={{ opacity: 0 }}
          />
        </Html>
      )}
    </group>
  )
}

// A glass panel on which the transcript is written line by line, with the language badge lighting up.
function SpeechToText({ timeRef }: { timeRef: MutableRefObject<number> }) {
  const lines = useRef<(THREE.Mesh | null)[]>([])
  const cursor = useRef<THREE.Mesh>(null)
  const badge = useRef<THREE.MeshBasicMaterial>(null)
  const badgeMap = useMemo(
    () =>
      canvasTexture(256, 64, ctx => {
        ctx.fillStyle = '#0b0d11'
        ctx.fillRect(0, 0, 256, 64)
        ctx.strokeStyle = '#34d399'
        ctx.lineWidth = 3
        ctx.strokeRect(2, 2, 252, 60)
        ctx.fillStyle = '#d1fae5'
        ctx.font = '600 30px ui-monospace, Menlo, Consolas, monospace'
        ctx.textAlign = 'center'
        ctx.textBaseline = 'middle'
        ctx.fillText('TR · EN', 128, 34)
      }),
    [],
  )
  const widths = [0.9, 0.62, 1.0, 0.74, 0.95, 0.5]
  const total = TIMELINE.sttEnd - TIMELINE.silenceEnd
  useFrame(({ clock }) => {
    const t = timeRef.current
    let lastX = -0.5
    let lastY = 0.4
    lines.current.forEach((line, i) => {
      if (!line) return
      const start = TIMELINE.silenceEnd + (i / widths.length) * total * 0.85
      const written = smooth(start, start + (total / widths.length) * 1.1, t)
      line.scale.x = Math.max(written, 0.0001)
      line.position.x = -0.7 + (widths[i] * written) / 2
      if (written > 0.001 && written < 0.999) {
        lastX = -0.7 + widths[i] * written
        lastY = 0.42 - i * 0.18
      }
    })
    if (cursor.current) {
      const active = t > TIMELINE.silenceEnd - 20 && t < TIMELINE.sttEnd + 400
      cursor.current.visible = active && Math.floor(clock.elapsedTime * 4) % 2 === 0
      cursor.current.position.set(lastX + 0.05, lastY, 0.045)
    }
    badge.current?.color.copy(HOT.green).multiplyScalar(0.18 + smooth(TIMELINE.silenceEnd, TIMELINE.silenceEnd + 120, t) * 0.85)
  })
  return (
    <group>
      <RoundedBox args={[1.86, 1.62, 0.1]} radius={0.045} position={[0, 0.12, -0.012]}>
        <Mat color="#1c1f27" metal={0.85} rough={0.32} />
      </RoundedBox>
      {/* the glass: dark, and glossy enough to catch the studio lights */}
      <mesh position={[0, 0.14, 0.041]}>
        <planeGeometry args={[1.74, 1.46]} />
        <meshPhysicalMaterial color="#070d18" metalness={0.2} roughness={0.08} clearcoat={1} clearcoatRoughness={0.04} envMapIntensity={0.55} />
      </mesh>
      {[0, 1, 2].map(i => (
        <mesh key={i} position={[-0.76 + i * 0.075, 0.77, 0.045]}>
          <circleGeometry args={[0.022, 16]} />
          <meshBasicMaterial color="#4b5263" />
        </mesh>
      ))}
      <mesh position={[0, -0.74, -0.05]}>
        <boxGeometry args={[0.16, 0.26, 0.07]} />
        <Mat color="#8b919c" metal={0.95} rough={0.3} />
      </mesh>
      <RoundedBox args={[0.82, 0.05, 0.48]} radius={0.022} position={[0, -0.89, 0]}>
        <Mat color="#8b919c" metal={0.95} rough={0.35} />
      </RoundedBox>
      <group position={[0, 0.12, 0.058]}>
        {widths.map((w, i) => (
          <mesh key={i} ref={el => { lines.current[i] = el }} position={[-0.7, 0.42 - i * 0.18, 0]}>
            <boxGeometry args={[w, 0.07, 0.025]} />
            <meshBasicMaterial color={HOT.green} toneMapped={false} />
          </mesh>
        ))}
        <mesh ref={cursor} visible={false}>
          <boxGeometry args={[0.05, 0.12, 0.03]} />
          <meshBasicMaterial color="#ffffff" toneMapped={false} />
        </mesh>
      </group>
      <mesh position={[0.45, 1.22, 0.02]}>
        <planeGeometry args={[0.72, 0.18]} />
        <meshBasicMaterial ref={badge} map={badgeMap} color={HOT.green} toneMapped={false} />
      </mesh>
    </group>
  )
}

function LanguageModel({ timeRef, interruptRef }: { timeRef: MutableRefObject<number>; interruptRef: MutableRefObject<number | null> }) {
  const orbit = useRef<THREE.Group>(null)
  const rings = useRef<(THREE.Mesh | null)[]>([])
  const core = useRef<THREE.Mesh>(null)
  useFrame((_, delta) => {
    const work = activity('llm', timeRef.current, interruptRef.current)
    if (orbit.current) {
      orbit.current.rotation.y += delta * (0.3 + 2.4 * work)
      orbit.current.rotation.x += delta * 0.2 * work
    }
    rings.current.forEach((ring, i) => {
      if (!ring) return
      const dir = i % 2 ? -1 : 1
      ring.rotation.x += delta * dir * (0.15 + 1.2 * work) * (1 + i * 0.35)
      ring.rotation.y += delta * (0.1 + 0.6 * work) * (i + 1) * 0.4
    })
    if (core.current) core.current.scale.setScalar(1 + work * 0.06 * Math.sin(performance.now() / 90))
  })
  const die = useMemo(() => dieTexture(31, 512, 512), [])
  return (
    <group>
      <group position={[0, -0.915, 0]}>
        <mesh>
          <boxGeometry args={[0.92, 0.035, 0.92]} />
          <meshStandardMaterial color="#12382c" metalness={0.2} roughness={0.5} />
        </mesh>
        <mesh position={[0, 0.032, 0]}>
          <boxGeometry args={[0.5, 0.03, 0.5]} />
          <meshStandardMaterial map={die} metalness={0.35} roughness={0.35} envMapIntensity={0.4} />
        </mesh>
        {Array.from({ length: 36 }, (_, i) => {
          const side = Math.floor(i / 9)
          const along = -0.36 + (i % 9) * 0.09
          const edge = 0.405
          const [x, z] = side === 0 ? [along, -edge] : side === 1 ? [along, edge] : side === 2 ? [-edge, along] : [edge, along]
          return (
            <mesh key={i} position={[x, 0.022, z]}>
              <boxGeometry args={[0.035, 0.012, 0.035]} />
              <meshStandardMaterial color="#d8b24a" metalness={1} roughness={0.3} />
            </mesh>
          )
        })}
      </group>
      <mesh ref={core}>
        <icosahedronGeometry args={[0.46, 2]} />
        <meshPhysicalMaterial color="#10231d" metalness={0.4} roughness={0.25} clearcoat={1} clearcoatRoughness={0.15} emissive={GREEN} emissiveIntensity={0} />
      </mesh>
      <mesh>
        <icosahedronGeometry args={[0.55, 1]} />
        <meshBasicMaterial color={HOT.green} wireframe transparent opacity={0.4} toneMapped={false} />
      </mesh>
      {[0.78, 0.92, 1.06].map((radius, i) => (
        <mesh key={radius} ref={el => { rings.current[i] = el }} rotation={[i * 1.1, i * 0.7, 0]}>
          <torusGeometry args={[radius, 0.013, 8, 72]} />
          <meshStandardMaterial color="#9aa0aa" metalness={0.95} roughness={0.25} emissive={GREEN} emissiveIntensity={0} />
        </mesh>
      ))}
      <group ref={orbit}>
        {Array.from({ length: 12 }, (_, i) => {
          const phi = Math.acos(1 - (2 * (i + 0.5)) / 12)
          const theta = Math.PI * (1 + Math.sqrt(5)) * i
          return (
            <mesh key={i} position={[0.66 * Math.sin(phi) * Math.cos(theta), 0.66 * Math.cos(phi), 0.66 * Math.sin(phi) * Math.sin(theta)]}>
              <sphereGeometry args={[0.045, 12, 12]} />
              <meshBasicMaterial color={HOT.green} toneMapped={false} />
            </mesh>
          )
        })}
      </group>
    </group>
  )
}

// A studio monitor: the woofer moves with the speech and sound rings leave the front towards the viewer.
function Speaker({ timeRef, interruptRef, reduced }: { timeRef: MutableRefObject<number>; interruptRef: MutableRefObject<number | null>; reduced: boolean }) {
  const rings = useRef<(THREE.Mesh | null)[]>([])
  const woofer = useRef<THREE.Group>(null)
  const tweeter = useRef<THREE.Mesh>(null)
  const led = useRef<THREE.MeshBasicMaterial>(null)
  useFrame(({ clock }) => {
    const level = activity('tts', timeRef.current, interruptRef.current)
    rings.current.forEach((ring, i) => {
      if (!ring) return
      const u = reduced ? 0.35 + i * 0.2 : (clock.elapsedTime * 0.7 + i / 4) % 1
      ring.scale.setScalar(0.3 + u * 1.5)
      ring.position.z = 0.5 + u * 0.9
      const material = ring.material as THREE.MeshBasicMaterial
      material.opacity = level * (1 - u) * 0.9
    })
    const move = reduced ? 0 : Math.sin(clock.elapsedTime * 38) * 0.035 * level
    if (woofer.current) woofer.current.position.z = move
    if (tweeter.current) tweeter.current.position.z = 0.405 + move * 0.4
    led.current?.color.copy(HOT.amber).multiplyScalar(0.15 + level)
  })
  const wood = useMemo(
    () =>
      canvasTexture(256, 512, ctx => {
        ctx.fillStyle = '#6b4226'
        ctx.fillRect(0, 0, 256, 512)
        // grain: long wavy lines, darker and lighter
        for (let i = 0; i < 90; i++) {
          const x = (i * 67) % 256
          ctx.strokeStyle = i % 3 ? 'rgba(40,20,8,0.45)' : 'rgba(170,115,70,0.35)'
          ctx.lineWidth = 1 + (i % 5) * 0.6
          ctx.beginPath()
          for (let y = 0; y <= 512; y += 16) {
            const bend = x + Math.sin(y * 0.012 + i) * (4 + (i % 7))
            if (y === 0) ctx.moveTo(bend, y)
            else ctx.lineTo(bend, y)
          }
          ctx.stroke()
        }
      }),
    [],
  )
  return (
    <group>
      {[-0.645, 0.645].map(x => (
        <RoundedBox key={x} args={[0.09, 1.77, 0.82]} radius={0.025} position={[x, -0.05, 0]}>
          <meshStandardMaterial map={wood} metalness={0.05} roughness={0.42} emissive={CYAN} emissiveIntensity={0} />
        </RoundedBox>
      ))}
      {[-0.46, 0.46].flatMap(x =>
        [-0.8, 0.7].map(y => (
          <mesh key={`${x}${y}`} position={[x, y, 0.408]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.028, 0.028, 0.012, 16]} />
            <meshStandardMaterial color="#aab0ba" metalness={1} roughness={0.3} />
          </mesh>
        )),
      )}
      <RoundedBox args={[1.2, 1.75, 0.8]} radius={0.07} position={[0, -0.05, 0]}>
        <Mat color="#1b1d24" metal={0.5} rough={0.45} />
      </RoundedBox>
      <mesh position={[0, -0.05, 0.402]}>
        <planeGeometry args={[1.08, 1.62]} />
        <meshStandardMaterial color="#101217" metalness={0.3} roughness={0.7} />
      </mesh>
      <group position={[0, -0.3, 0.4]}>
        <mesh>
          <torusGeometry args={[0.45, 0.028, 12, 64]} />
          <Mat color="#8b919c" metal={0.95} rough={0.3} />
        </mesh>
        {/* the soft rubber roll the cone hangs from */}
        <mesh>
          <torusGeometry args={[0.39, 0.05, 16, 64]} />
          <meshStandardMaterial color="#0b0c0f" metalness={0} roughness={0.75} />
        </mesh>
        <group ref={woofer}>
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -0.1]}>
            <coneGeometry args={[0.4, 0.2, 48, 1, true]} />
            <meshStandardMaterial color="#25272f" metalness={0.5} roughness={0.55} side={THREE.DoubleSide} />
          </mesh>
          <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, -0.01]}>
            <sphereGeometry args={[0.1, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2]} />
            <Mat color="#9aa0aa" metal={0.9} rough={0.3} />
          </mesh>
        </group>
        {Array.from({ length: 3 }, (_, i) => (
          <mesh key={i} position={[0, 0, 0.02]}>
            <torusGeometry args={[0.18 + i * 0.09, 0.006, 6, 48]} />
            <meshStandardMaterial color="#14161c" metalness={0.4} roughness={0.6} />
          </mesh>
        ))}
      </group>
      <group position={[0, 0.52, 0.4]}>
        <mesh>
          <torusGeometry args={[0.2, 0.025, 10, 40]} />
          <Mat color="#3a3e4a" metal={0.6} rough={0.4} />
        </mesh>
        <mesh ref={tweeter} rotation={[Math.PI / 2, 0, 0]} position={[0, 0, 0.005]}>
          <sphereGeometry args={[0.15, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2]} />
          <Mat color="#c9cdd4" metal={0.9} rough={0.3} />
        </mesh>
      </group>
      <mesh position={[0.45, -0.82, 0.402]}>
        <sphereGeometry args={[0.028, 12, 12]} />
        <meshBasicMaterial ref={led} color={HOT.amber} toneMapped={false} />
      </mesh>
      {Array.from({ length: 4 }, (_, i) => (
        <mesh key={i} ref={el => { rings.current[i] = el }} position={[0, -0.05, 0.5]}>
          <torusGeometry args={[0.5, 0.012, 6, 56]} />
          <meshBasicMaterial color={HOT.amber} transparent opacity={0} toneMapped={false} />
        </mesh>
      ))}
    </group>
  )
}

function Rig(props: HalcyonSceneProps) {
  const { timeRef, interruptRef, selected, onSelect, names, counter, reduced } = props
  const { camera, size } = useThree()
  const controls = useThree(state => state.controls) as unknown as { target: THREE.Vector3 } | null
  const compact = size.width < 640
  // Labels join after the first frame: drei's Html trips over React's double effects when it is there from the start.
  const [labelsReady, setLabelsReady] = useState(false)
  useEffect(() => {
    const frame = requestAnimationFrame(() => setLabelsReady(true))
    return () => cancelAnimationFrame(frame)
  }, [])

  const spacing = 2.35
  const at = (i: number): THREE.Vector3 => new THREE.Vector3((i - 2) * spacing, 0, 0)
  // Labels alternate in height so neighbours do not touch.
  const labelFor = (i: number): [number, number, number] => [0, i % 2 ? -1.72 : -1.38, 0.9]
  const common = (id: StationId, i: number) => ({
    id,
    position: at(i).toArray() as [number, number, number],
    label: names[id],
    labelAt: labelFor(i),
    timeRef,
    interruptRef,
    glowColour: GLOW[id],
    // On a phone the buttons under the picture name the stations; labels would be cut off at the edges.
    showLabel: labelsReady && !compact,
    selected: selected === id,
    onSelect,
  })

  // On a phone, look down a little more so the plates read as plates.
  useEffect(() => {
    if (compact) camera.position.set((controls?.target.x ?? 0) + 1.4, 3.9, 8.9)
    else camera.position.set(2.8, 2.4, 9.3)
    // Only when the layout changes, not every time the target moves.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [camera, compact, controls])

  // Desktop: the whole row, flying in on a picked station. Phone: one station at a time,
  // the picked one or else the one the clock is at.
  const aim = useRef(new THREE.Vector3(0, 0.2, 0))
  useFrame((_, delta) => {
    const cam = camera as THREE.PerspectiveCamera
    const picked = selected ? STATIONS.indexOf(selected) : -1
    const index = picked >= 0 ? picked : compact ? stationAt(timeRef.current) : -1
    const aspect = size.width / size.height
    let zoom = compact ? Math.min(Math.max((aspect * 6.2) / 4.5, 0.55), 1.4) : Math.max(Math.min((aspect * 6.2) / 14, 1.14), 0.3)
    if (index >= 0) {
      const p = at(index)
      aim.current.set(p.x, p.y + (compact ? 0 : 0.15), 0)
      if (!compact) zoom *= 1.9
    } else {
      aim.current.set(0.7, 0.2, 0)
    }
    if (controls) {
      const x = controls.target.x
      controls.target.x = THREE.MathUtils.damp(x, aim.current.x, 4, delta)
      controls.target.y = THREE.MathUtils.damp(controls.target.y, aim.current.y, 4, delta)
      // On a phone the camera travels along the row with its target, so the viewing angle stays put.
      if (compact) cam.position.x += controls.target.x - x
    }
    const next = THREE.MathUtils.damp(cam.zoom, zoom, 4, delta)
    if (Math.abs(next - cam.zoom) > 0.0005) {
      cam.zoom = next
      cam.updateProjectionMatrix()
    }
  })

  // Lights run between the stations, a little way off their centres.
  const gap = 0.85
  const between = (i: number, j: number) => {
    const a = at(i)
    const b = at(j)
    const direction = b.clone().sub(a).normalize()
    return [a.clone().addScaledVector(direction, gap), b.clone().addScaledVector(direction, -gap)] as const
  }
  const [m0, m1] = between(0, 1)
  const [v0, v1] = between(1, 2)
  const [s0, s1] = between(2, 3)
  const [l0, l1] = between(3, 4)

  const micLevel = () => activity('mic', timeRef.current, null)
  const handOver = (from: number, to: number) => () => within(timeRef.current, from, to, 40)
  const speakerAt = at(4)
  // Frames are cyan while they hold speech and grey once the speaker has stopped.
  const frameTint = () => (timeRef.current < 0 ? SPEECH_FRAME : SILENT_FRAME)
  const frameLevel = () => within(timeRef.current, TIMELINE.start, TIMELINE.silenceEnd, 80)

  return (
    <group>
      <Pipe from={m0} to={m1} />
      <Pipe from={v0} to={v1} />
      <Pipe from={s0} to={s1} />
      <Pipe from={l0} to={l1} />
      <Stream from={m0} to={m1} level={micLevel} color={HOT.cyan} count={5} speed={0.55} />
      <Stream from={m0} to={v0.clone().add(m1.clone().sub(m0))} level={frameLevel} color={SPEECH_FRAME} count={7} speed={0.75} shape="tile" tint={frameTint} />
      <Stream from={v0} to={v1} level={handOver(TIMELINE.silenceEnd, TIMELINE.silenceEnd + 260)} color={HOT.cyan} count={3} speed={1.4} />
      <Stream from={s0} to={s1} level={handOver(TIMELINE.sttEnd - 20, TIMELINE.sttEnd + 260)} color={HOT.green} count={3} speed={1.4} />
      <Stream
        from={l0}
        to={l1}
        level={() => within(timeRef.current, TIMELINE.firstToken, Math.min(TIMELINE.writingEnd, (interruptRef.current ?? TIMELINE.end) + 200), 60)}
        color={HOT.green}
        count={5}
        speed={0.85}
        shape="token"
      />

      <Station {...common('mic', 0)}>
        <Microphone timeRef={timeRef} />
        <group position={[0, 1.6, 0]}>
          <Bars count={14} width={1.1} level={micLevel} color={HOT.cyan} />
        </group>
      </Station>
      <Station {...common('vad', 1)}>
        <Gate timeRef={timeRef} counter={counter} showCounter={labelsReady} />
      </Station>
      <Station {...common('stt', 2)}>
        <SpeechToText timeRef={timeRef} />
      </Station>
      <Station {...common('llm', 3)}>
        <LanguageModel timeRef={timeRef} interruptRef={interruptRef} />
      </Station>
      <Station {...common('tts', 4)}>
        <Speaker timeRef={timeRef} interruptRef={interruptRef} reduced={reduced} />
      </Station>
      {/* The sound that comes back */}
      <group position={[speakerAt.x, speakerAt.y + 1.4, 0]}>
        <Bars count={12} width={1} level={() => activity('tts', timeRef.current, interruptRef.current)} color={HOT.amber} />
      </group>
    </group>
  )
}

// A small photo studio: big soft boxes above and to the sides, a cool rim light behind.
function Studio() {
  return (
    <Environment resolution={512} environmentIntensity={0.8}>
      <Lightformer form="rect" intensity={5} position={[0, 6, 1]} scale={[14, 4, 1]} rotation={[Math.PI / 2, 0, 0]} />
      <Lightformer form="rect" intensity={3} position={[-8, 2.5, 1]} rotation={[0, Math.PI / 2, 0]} scale={[9, 3.5, 1]} />
      <Lightformer form="rect" intensity={2.2} position={[8, 1.5, 2]} rotation={[0, -Math.PI / 2, 0]} scale={[9, 2.5, 1]} />
      <Lightformer form="rect" intensity={4} color="#7dd3fc" position={[3, 2, -7]} scale={[12, 1.4, 1]} />
      <Lightformer form="ring" intensity={1.5} color="#ffffff" position={[0, 4, 6]} scale={3} />
    </Environment>
  )
}

function Effects() {
  const compact = useThree(state => state.size.width) < 640
  // Ambient occlusion is the most expensive effect, so phones go without.
  return compact ? (
    <EffectComposer multisampling={0}>
      <Bloom mipmapBlur luminanceThreshold={1} luminanceSmoothing={0.15} intensity={0.7} radius={0.65} />
      <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
    </EffectComposer>
  ) : (
    <EffectComposer multisampling={4}>
      <N8AO aoRadius={0.55} distanceFalloff={1.5} intensity={2.2} quality="medium" halfRes />
      <Bloom mipmapBlur luminanceThreshold={1} luminanceSmoothing={0.15} intensity={0.75} radius={0.7} />
      <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
    </EffectComposer>
  )
}

export default function HalcyonScene(props: HalcyonSceneProps) {
  return (
    <Canvas
      shadows="percentage"
      dpr={[1, 1.75]}
      camera={{ position: [2.8, 2.4, 9.3], fov: 34 }}
      gl={{ antialias: false, alpha: true, powerPreference: 'high-performance' }}
      onPointerMissed={() => props.onSelect(null)}
    >
      <ambientLight intensity={0.2} />
      <directionalLight position={[4, 9, 6]} intensity={2.2} castShadow shadow-mapSize={[2048, 2048]} shadow-bias={-0.0004} shadow-normalBias={0.035} shadow-radius={4}>
        <orthographicCamera attach="shadow-camera" args={[-9, 9, 6, -6, 1, 26]} />
      </directionalLight>
      <directionalLight position={[-5, 3, -4]} intensity={0.7} color="#9ec5ff" />
      <Studio />
      <Rig {...props} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.07, 0]} receiveShadow>
        <planeGeometry args={[60, 30]} />
        <shadowMaterial opacity={0.35} />
      </mesh>
      <Effects />
      <OrbitControls
        makeDefault
        target={[0, 0.2, 0]}
        enablePan={false}
        enableZoom={false}
        enableDamping
        minAzimuthAngle={-0.8}
        maxAzimuthAngle={0.8}
        minPolarAngle={0.9}
        maxPolarAngle={Math.PI / 2 + 0.1}
      />
      <TouchScroll />
    </Canvas>
  )
}
