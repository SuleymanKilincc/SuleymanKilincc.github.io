'use client'

// Halcyon's speech pipeline as five stations in a row (or a column on a phone).
// One spoken turn is played back against a clock in milliseconds, relative to the
// moment the speaker stops talking, using the timings measured for the real pipeline.

import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { ContactShadows, Environment, Html, Lightformer, OrbitControls } from '@react-three/drei'
import { MutableRefObject, ReactNode, useEffect, useRef, useState } from 'react'
import * as THREE from 'three'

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
} as const

const CYAN = '#22d3ee'
const GREEN = '#34d399'
const AMBER = '#fbbf24'
const GLOW: Record<StationId, string> = { mic: CYAN, vad: CYAN, stt: GREEN, llm: GREEN, tts: AMBER }

export interface HalcyonSceneProps {
  timeRef: MutableRefObject<number>
  interruptRef: MutableRefObject<number | null>
  selected: StationId | null
  onSelect: (id: StationId | null) => void
  names: Record<StationId, string>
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
    case 'llm': return within(t, TIMELINE.sttEnd, Math.min(TIMELINE.firstAudio + 700, speakingEnd + 200))
    case 'tts': return within(t, TIMELINE.firstAudio, speakingEnd)
  }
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

// A station glows while it is working, brighter when picked or hovered.
function Station({ id, position, label, labelAt, timeRef, interruptRef, glowColour, showLabel, selected, onSelect, children }: StationProps) {
  const group = useRef<THREE.Group>(null)
  const materials = useRef<THREE.MeshStandardMaterial[]>([])
  const [hovered, setHovered] = useState(false)

  useEffect(() => {
    const found: THREE.MeshStandardMaterial[] = []
    group.current?.traverse(object => {
      const material = (object as THREE.Mesh).material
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
    const glow = Math.max(work * 0.25, selected ? 0.5 : 0, hovered ? 0.25 : 0)
    for (const material of materials.current) {
      material.emissiveIntensity = THREE.MathUtils.damp(material.emissiveIntensity, glow, 12, delta)
    }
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
      {children}
      {showLabel && (
        <Html position={labelAt} center zIndexRange={[20, 0]} style={LABEL_STYLE}>
          <span
            className={`theme-dark font-geist-mono whitespace-nowrap rounded-md border px-2 py-1 text-[10px] ${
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
function Bars({ count, width, level, color, flip = false }: { count: number; width: number; level: () => number; color: string; flip?: boolean }) {
  const bars = useRef<(THREE.Mesh | null)[]>([])
  useFrame(({ clock }) => {
    const amount = level()
    const time = clock.elapsedTime
    bars.current.forEach((bar, i) => {
      if (!bar) return
      const wave = 0.5 + 0.5 * Math.sin(time * 9 + i * 0.9) * Math.sin(time * 3.1 + i * 0.37)
      const height = 0.04 + amount * (0.12 + 0.55 * Math.abs(wave))
      bar.scale.y = height
      bar.position.y = flip ? -height / 2 : height / 2
    })
  })
  return (
    <group position={[-width / 2, 0, 0]}>
      {Array.from({ length: count }, (_, i) => (
        <mesh key={i} ref={el => { bars.current[i] = el }} position={[(i / (count - 1)) * width, 0.02, 0]}>
          <boxGeometry args={[(width / count) * 0.55, 1, 0.06]} />
          <meshBasicMaterial color={color} transparent opacity={0.9} />
        </mesh>
      ))}
    </group>
  )
}

// Little lights that travel from one station to the next while a stage is handing over.
function Stream({ from, to, level, color, count = 5, speed = 0.9 }: {
  from: THREE.Vector3
  to: THREE.Vector3
  level: () => number
  color: string
  count?: number
  speed?: number
}) {
  const dots = useRef<(THREE.Mesh | null)[]>([])
  useFrame(({ clock }) => {
    const amount = level()
    dots.current.forEach((dot, i) => {
      if (!dot) return
      const u = (clock.elapsedTime * speed + i / count) % 1
      dot.position.lerpVectors(from, to, u)
      dot.scale.setScalar(amount * (0.6 + 0.4 * Math.sin(u * Math.PI)) + 0.0001)
    })
  })
  return (
    <>
      {Array.from({ length: count }, (_, i) => (
        <mesh key={i} ref={el => { dots.current[i] = el }}>
          <sphereGeometry args={[0.07, 12, 12]} />
          <meshBasicMaterial color={color} />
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
      <cylinderGeometry args={[0.018, 0.018, length, 8]} />
      <meshBasicMaterial color="#6b7280" transparent opacity={0.5} />
    </mesh>
  )
}

function Microphone() {
  return (
    <group>
      <mesh position={[0, -0.95, 0]}>
        <cylinderGeometry args={[0.38, 0.45, 0.08, 28]} />
        <Mat color="#23262e" metal={0.7} rough={0.4} />
      </mesh>
      <mesh position={[0, -0.45, 0]}>
        <cylinderGeometry args={[0.035, 0.035, 1, 12]} />
        <Mat color="#30343f" metal={0.8} rough={0.35} />
      </mesh>
      <mesh position={[0, 0.2, 0]}>
        <capsuleGeometry args={[0.24, 0.5, 8, 24]} />
        <Mat color="#2a2d36" metal={0.8} rough={0.35} />
      </mesh>
      {[-0.1, 0.1, 0.3].map(y => (
        <mesh key={y} position={[0, y + 0.1, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.245, 0.012, 8, 32]} />
          <Mat color="#9aa0aa" metal={0.9} rough={0.3} />
        </mesh>
      ))}
    </group>
  )
}

function Gate({ timeRef }: { timeRef: MutableRefObject<number> }) {
  // 24 segments of a ring fill up during the 480 ms of silence that ends a turn.
  const segments = useRef<(THREE.Mesh | null)[]>([])
  useFrame(() => {
    const t = timeRef.current
    const progress = smooth(0, TIMELINE.silenceEnd, t) * (t < TIMELINE.silenceEnd + 150 ? 1 : 0)
    const lit = Math.floor(progress * 24 + 0.0001)
    segments.current.forEach((segment, i) => {
      const material = segment?.material as THREE.MeshBasicMaterial | undefined
      if (material) material.color.set(i < lit ? CYAN : '#3b3f4a')
    })
  })
  return (
    <group>
      {[-0.6, 0.6].map(x => (
        <mesh key={x} position={[0, -0.1, x]}>
          <boxGeometry args={[0.14, 1.7, 0.14]} />
          <Mat color="#2a2d36" metal={0.7} rough={0.4} />
        </mesh>
      ))}
      <mesh position={[0, 0.8, 0]}>
        <boxGeometry args={[0.14, 0.12, 1.34]} />
        <Mat color="#2a2d36" metal={0.7} rough={0.4} />
      </mesh>
      <group rotation={[0, Math.PI / 2, 0]} position={[0, 0.1, 0]}>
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
              <meshBasicMaterial color="#3b3f4a" />
            </mesh>
          )
        })}
      </group>
    </group>
  )
}

function SpeechToText({ timeRef }: { timeRef: MutableRefObject<number> }) {
  // Blocks of text appear one after another while the audio is being transcribed.
  const blocks = useRef<(THREE.Mesh | null)[]>([])
  useFrame(() => {
    const t = timeRef.current
    blocks.current.forEach((block, i) => {
      if (!block) return
      const shown = smooth(TIMELINE.silenceEnd + i * 40, TIMELINE.silenceEnd + i * 40 + 90, t)
      block.scale.setScalar(Math.max(shown, 0.0001))
    })
  })
  const widths = [0.5, 0.34, 0.6, 0.42, 0.56, 0.3]
  return (
    <group>
      <mesh rotation={[0, 0, 0]} scale={[0.35, 1, 1]}>
        <sphereGeometry args={[0.7, 32, 32]} />
        <meshPhysicalMaterial color="#9ec5ff" metalness={0} roughness={0.1} transmission={0.6} thickness={0.5} transparent opacity={0.55} emissive={CYAN} emissiveIntensity={0} />
      </mesh>
      <group position={[0, 1.2, 0]}>
        {widths.map((w, i) => (
          <mesh key={i} ref={el => { blocks.current[i] = el }} position={[0, 0.5 - i * 0.2, 0]}>
            <boxGeometry args={[0.08, 0.09, w]} />
            <meshBasicMaterial color={GREEN} />
          </mesh>
        ))}
      </group>
    </group>
  )
}

function LanguageModel({ timeRef, interruptRef }: { timeRef: MutableRefObject<number>; interruptRef: MutableRefObject<number | null> }) {
  const orbit = useRef<THREE.Group>(null)
  useFrame((_, delta) => {
    if (!orbit.current) return
    const work = activity('llm', timeRef.current, interruptRef.current)
    orbit.current.rotation.y += delta * (0.3 + 2.4 * work)
    orbit.current.rotation.x += delta * 0.2 * work
  })
  return (
    <group>
      <mesh>
        <icosahedronGeometry args={[0.5, 1]} />
        <Mat color="#20332e" metal={0.4} rough={0.35} />
      </mesh>
      <mesh>
        <icosahedronGeometry args={[0.56, 1]} />
        <meshBasicMaterial color={GREEN} wireframe transparent opacity={0.35} />
      </mesh>
      <group ref={orbit}>
        {Array.from({ length: 12 }, (_, i) => {
          const phi = Math.acos(1 - (2 * (i + 0.5)) / 12)
          const theta = Math.PI * (1 + Math.sqrt(5)) * i
          return (
            <mesh key={i} position={[0.9 * Math.sin(phi) * Math.cos(theta), 0.9 * Math.cos(phi), 0.9 * Math.sin(phi) * Math.sin(theta)]}>
              <sphereGeometry args={[0.07, 12, 12]} />
              <Mat color="#34d399" metal={0.2} rough={0.4} />
            </mesh>
          )
        })}
      </group>
    </group>
  )
}

function Speaker({ timeRef, interruptRef, reduced }: { timeRef: MutableRefObject<number>; interruptRef: MutableRefObject<number | null>; reduced: boolean }) {
  const rings = useRef<(THREE.Mesh | null)[]>([])
  useFrame(({ clock }) => {
    const level = activity('tts', timeRef.current, interruptRef.current)
    rings.current.forEach((ring, i) => {
      if (!ring) return
      const u = reduced ? 0.35 + i * 0.2 : (clock.elapsedTime * 0.7 + i / 4) % 1
      ring.scale.setScalar(0.3 + u * 1.5)
      const material = ring.material as THREE.MeshBasicMaterial
      material.opacity = level * (1 - u) * 0.8
    })
  })
  return (
    <group>
      <mesh position={[-0.1, 0, 0]}>
        <boxGeometry args={[0.55, 1.4, 0.9]} />
        <Mat color="#23262e" metal={0.5} rough={0.5} />
      </mesh>
      <mesh position={[0.2, 0.1, 0]} rotation={[0, 0, -Math.PI / 2]}>
        <coneGeometry args={[0.36, 0.25, 32, 1, true]} />
        <Mat color="#3a3e4a" metal={0.6} rough={0.4} />
      </mesh>
      <mesh position={[0.18, 0.1, 0]} rotation={[0, Math.PI / 2, 0]}>
        <torusGeometry args={[0.38, 0.03, 10, 40]} />
        <Mat color="#9aa0aa" metal={0.9} rough={0.3} />
      </mesh>
      <mesh position={[0.18, -0.4, 0]}>
        <sphereGeometry args={[0.09, 14, 14]} />
        <Mat color="#fbbf24" metal={0.2} rough={0.4} />
      </mesh>
      {Array.from({ length: 4 }, (_, i) => (
        <mesh key={i} ref={el => { rings.current[i] = el }} position={[0.5, 0.1, 0]} rotation={[0, Math.PI / 2, 0]}>
          <torusGeometry args={[0.5, 0.012, 6, 48]} />
          <meshBasicMaterial color={AMBER} transparent opacity={0} />
        </mesh>
      ))}
    </group>
  )
}

function Rig(props: HalcyonSceneProps) {
  const { timeRef, interruptRef, selected, onSelect, names, reduced } = props
  const compact = useThree(state => state.size.width) < 640
  // Labels join after the first frame: drei's Html trips over React's double effects when it is there from the start.
  const [labelsReady, setLabelsReady] = useState(false)
  useEffect(() => {
    const frame = requestAnimationFrame(() => setLabelsReady(true))
    return () => cancelAnimationFrame(frame)
  }, [])

  const spacing = 2.2
  const at = (i: number): THREE.Vector3 =>
    compact ? new THREE.Vector3(-0.3, (2 - i) * 1.95, 0) : new THREE.Vector3((i - 2) * spacing, 0, 0)
  // Row: labels alternate in height so neighbours do not touch. Column: labels go to the side.
  const labelFor = (i: number): [number, number, number] => (compact ? [1.35, 0, 0] : [0, i % 2 ? -1.95 : -1.35, 0])
  const common = (id: StationId, i: number) => ({
    id,
    position: at(i).toArray() as [number, number, number],
    label: names[id],
    labelAt: labelFor(i),
    timeRef,
    interruptRef,
    glowColour: GLOW[id],
    showLabel: labelsReady,
    selected: selected === id,
    onSelect,
  })
  // Lights run between the stations, a little way off their centres.
  const gap = 0.75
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

  return (
    <group>
      <Pipe from={m0} to={m1} />
      <Pipe from={v0} to={v1} />
      <Pipe from={s0} to={s1} />
      <Pipe from={l0} to={l1} />
      <Stream from={m0} to={m1} level={micLevel} color={CYAN} count={6} speed={0.7} />
      <Stream from={v0} to={v1} level={handOver(TIMELINE.silenceEnd, TIMELINE.silenceEnd + 260)} color={CYAN} count={3} speed={1.4} />
      <Stream from={s0} to={s1} level={handOver(TIMELINE.sttEnd - 20, TIMELINE.sttEnd + 260)} color={GREEN} count={3} speed={1.4} />
      <Stream
        from={l0}
        to={l1}
        level={() => within(timeRef.current, TIMELINE.firstToken, Math.min(TIMELINE.firstAudio + 500, (interruptRef.current ?? TIMELINE.end) + 200), 60)}
        color={GREEN}
        count={6}
        speed={1.1}
      />

      <Station {...common('mic', 0)}>
        <Microphone />
        <group position={compact ? [0.9, 1.1, 0] : [0, 1.35, 0]}>
          <Bars count={14} width={compact ? 0.8 : 1.1} level={micLevel} color={CYAN} />
        </group>
      </Station>
      <Station {...common('vad', 1)}>
        <Gate timeRef={timeRef} />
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
      <group position={compact ? [speakerAt.x + 0.9, speakerAt.y, 0] : [speakerAt.x, speakerAt.y + 1.35, 0]}>
        <Bars count={12} width={compact ? 0.7 : 1} level={() => activity('tts', timeRef.current, interruptRef.current)} color={AMBER} />
      </group>
    </group>
  )
}

function FitToCanvas() {
  const { camera, size } = useThree()
  useEffect(() => {
    const compact = size.width < 640
    // Visible height is about 6 units at zoom 1. The row needs ~12 wide, the column ~10 tall.
    const zoom = compact ? Math.min(6.2 / 10.6, (size.width / size.height) * 6.2 / 4.2) : Math.min((size.width / size.height) * 6.2 / 14.2, 1)
    camera.zoom = Math.max(zoom, 0.3)
    camera.updateProjectionMatrix()
  }, [camera, size.width, size.height])
  return null
}

export default function HalcyonScene(props: HalcyonSceneProps) {
  return (
    <Canvas dpr={[1, 2]} camera={{ position: [2.8, 2.4, 9.3], fov: 34 }} gl={{ antialias: true, alpha: true }} onPointerMissed={() => props.onSelect(null)}>
      <ambientLight intensity={1.1} />
      <directionalLight position={[4, 7, 5]} intensity={2.2} />
      <directionalLight position={[-5, 3, -4]} intensity={0.8} color="#9ec5ff" />
      <Environment resolution={256}>
        <Lightformer form="rect" intensity={4} position={[0, 5, 2]} scale={[10, 3, 1]} />
        <Lightformer form="rect" intensity={2.2} position={[-6, 2, 0]} rotation={[0, Math.PI / 2, 0]} scale={[8, 3, 1]} />
        <Lightformer form="rect" intensity={3} color="#7dd3fc" position={[6, 1, -3]} rotation={[0, -Math.PI / 2, 0]} scale={[8, 2, 1]} />
      </Environment>
      <FitToCanvas />
      <Rig {...props} />
      <ContactShadows position={[0, -1.1, 0]} opacity={0.3} blur={2.6} far={4} scale={16} />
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
    </Canvas>
  )
}
