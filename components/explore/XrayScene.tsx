'use client'

// A graphics card and a processor built from plain boxes and cylinders (no model files),
// that pull apart along their stacking axis. Every part is clickable.

import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { ContactShadows, Environment, Html, Lightformer, OrbitControls } from '@react-three/drei'
import { ReactNode, useEffect, useRef, useState } from 'react'
import * as THREE from 'three'

export type PartId =
  | 'backplate'
  | 'pcb'
  | 'vram'
  | 'gpu'
  | 'heatsink'
  | 'shroud'
  | 'cpuBoard'
  | 'cpuDie'
  | 'cpuLid'

export type Pace = 'cpu' | 'gpu'

const GLOW = '#22d3ee'
const LABEL_STYLE = { pointerEvents: 'none' } as const

// One material component, so every part can glow the same way when picked.
function Mat({ color, metal = 0.2, rough = 0.5 }: { color: string; metal?: number; rough?: number }) {
  return <meshStandardMaterial color={color} metalness={metal} roughness={rough} emissive={GLOW} emissiveIntensity={0} />
}

interface PartProps {
  id: PartId
  label: string
  labelAt: [number, number, number]
  base: number // resting height
  lift: number // how far it rises when fully taken apart
  explode: number
  selected: boolean
  hovered: boolean
  pacing: boolean
  reduced: boolean
  showLabel: boolean
  onSelect: (id: PartId) => void
  onHover: (id: PartId | null) => void
  children: ReactNode
}

function Part(props: PartProps) {
  const { id, label, labelAt, base, lift, explode, selected, hovered, pacing, reduced, showLabel, onSelect, onHover, children } = props
  const group = useRef<THREE.Group>(null)
  const materials = useRef<THREE.MeshStandardMaterial[]>([])

  useEffect(() => {
    const found: THREE.MeshStandardMaterial[] = []
    group.current?.traverse(object => {
      const material = (object as THREE.Mesh).material
      if (material && !Array.isArray(material) && 'emissive' in material) found.push(material as THREE.MeshStandardMaterial)
    })
    materials.current = found
  }, [])

  useFrame(({ clock }, delta) => {
    const g = group.current
    if (!g) return
    g.position.y = THREE.MathUtils.damp(g.position.y, base + lift * explode, 6, delta)
    let glow = 0
    if (selected) glow = 0.6
    else if (hovered) glow = 0.3
    else if (pacing) glow = reduced ? 0.25 : 0.2 + 0.12 * Math.sin(clock.elapsedTime * 3)
    for (const material of materials.current) {
      material.emissiveIntensity = THREE.MathUtils.damp(material.emissiveIntensity, glow, 10, delta)
    }
  })

  return (
    <group
      ref={group}
      position={[0, base, 0]}
      onClick={event => {
        event.stopPropagation()
        onSelect(id)
      }}
      onPointerOver={event => {
        event.stopPropagation()
        onHover(id)
      }}
      onPointerOut={() => onHover(null)}
    >
      {children}
      {showLabel && (
        <Html position={labelAt} center zIndexRange={[20, 0]} style={LABEL_STYLE}>
          <span
            className={`theme-dark font-geist-mono whitespace-nowrap rounded-md border px-2 py-1 text-[10px] ${
              selected ? 'border-cyan-300/60 bg-black/70 text-cyan-200' : 'border-white/15 bg-black/75 text-zinc-300'
            }`}
          >
            {label}
          </span>
        </Html>
      )}
    </group>
  )
}

function Fan({ x, reduced }: { x: number; reduced: boolean }) {
  const blades = useRef<THREE.Group>(null)
  useFrame((_, delta) => {
    if (!reduced && blades.current) blades.current.rotation.y -= delta * 5
  })
  return (
    <group position={[x, 0.06, 0]}>
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.6, 0.03, 8, 48]} />
        <Mat color="#1c1e25" metal={0.5} rough={0.5} />
      </mesh>
      <group ref={blades}>
        <mesh>
          <cylinderGeometry args={[0.17, 0.17, 0.07, 24]} />
          <Mat color="#23262e" metal={0.6} rough={0.4} />
        </mesh>
        {Array.from({ length: 9 }, (_, i) => (
          <group key={i} rotation={[0, (i * Math.PI * 2) / 9, 0]}>
            <mesh position={[0.37, 0, 0]} rotation={[0, 0, 0.35]}>
              <boxGeometry args={[0.36, 0.012, 0.13]} />
              <Mat color="#2a2d36" metal={0.4} rough={0.55} />
            </mesh>
          </group>
        ))}
      </group>
    </group>
  )
}

// Memory chips sit in a ring around the GPU chip.
const VRAM_AT: [number, number][] = [
  [-0.78, -0.6], [-0.78, 0], [-0.78, 0.6],
  [0, -0.78], [0, 0.78],
  [0.78, -0.6], [0.78, 0], [0.78, 0.6],
]

export interface SceneProps {
  explode: number
  selected: PartId | null
  onSelect: (id: PartId | null) => void
  pace: Pace
  reduced: boolean
  names: Record<PartId, string>
}

function Machine({ explode, selected, onSelect, pace, reduced, names }: SceneProps) {
  const [hovered, setHovered] = useState<PartId | null>(null)
  // Too little room for labels on a phone; the parts list below does the same job.
  const compact = useThree(state => state.size.width) < 520

  useEffect(() => {
    document.body.style.cursor = hovered ? 'pointer' : ''
    return () => {
      document.body.style.cursor = ''
    }
  }, [hovered])

  const part = (id: PartId, base: number, lift: number, labelAt: [number, number, number]) => ({
    id,
    label: names[id],
    labelAt,
    base,
    lift,
    explode,
    selected: selected === id,
    hovered: hovered === id,
    pacing: (id === 'gpu' && pace === 'gpu') || (id === 'cpuDie' && pace === 'cpu'),
    reduced,
    showLabel: explode > 0.25 && !compact,
    onSelect,
    onHover: setHovered,
  })

  return (
    <group position={[-0.6, 0, 0]} scale={0.68}>
      {/* The graphics card, long side along x */}
      <group position={[-1.5, 0, 0]}>
        <Part {...part('backplate', 0, 0, [2.5, 0, 0])}>
          <mesh>
            <boxGeometry args={[4.2, 0.05, 1.7]} />
            <Mat color="#30343f" metal={0.8} rough={0.35} />
          </mesh>
        </Part>

        <Part {...part('pcb', 0.07, 0.55, [2.5, 0, 0])}>
          <mesh>
            <boxGeometry args={[4, 0.07, 1.55]} />
            <Mat color="#0f2a24" metal={0.1} rough={0.6} />
          </mesh>
          <mesh position={[-0.8, 0, 0.72]}>
            <boxGeometry args={[1.6, 0.075, 0.18]} />
            <Mat color="#d4af37" metal={1} rough={0.3} />
          </mesh>
          {[0.9, 1.15, 1.4, 1.65, 1.9].map(x => (
            <mesh key={x} position={[x, 0.095, -0.5]}>
              <boxGeometry args={[0.2, 0.12, 0.18]} />
              <Mat color="#16181d" metal={0.3} rough={0.5} />
            </mesh>
          ))}
          {[-1.7, -1.4, -1.1, 1.0, 1.3, 1.6].map(x => (
            <mesh key={x} position={[x, 0.085, 0.45]}>
              <cylinderGeometry args={[0.05, 0.05, 0.1, 14]} />
              <Mat color="#9aa0aa" metal={0.9} rough={0.35} />
            </mesh>
          ))}
        </Part>

        <Part {...part('vram', 0.105, 1.1, [2.5, 0, 0])}>
          <group position={[0.2, 0, 0]}>
            {VRAM_AT.map(([x, z], i) => (
              <mesh key={i} position={[x, 0.025, z]}>
                <boxGeometry args={[0.3, 0.05, 0.3]} />
                <Mat color="#0b0b0d" metal={0.4} rough={0.35} />
              </mesh>
            ))}
          </group>
        </Part>

        <Part {...part('gpu', 0.105, 1.7, [2.5, 0, 0])}>
          <group position={[0.2, 0, 0]}>
            <mesh position={[0, 0.015, 0]}>
              <boxGeometry args={[1, 0.03, 1]} />
              <Mat color="#1d3a2f" metal={0.2} rough={0.55} />
            </mesh>
            <mesh position={[0, 0.055, 0]}>
              <boxGeometry args={[0.62, 0.05, 0.62]} />
              <Mat color="#2b2f3a" metal={0.9} rough={0.25} />
            </mesh>
          </group>
        </Part>

        <Part {...part('heatsink', 0.19, 2.4, [2.5, 0.2, 0])}>
          <mesh position={[0.2, 0.025, 0]}>
            <boxGeometry args={[1.2, 0.05, 1.2]} />
            <Mat color="#c47a45" metal={1} rough={0.3} />
          </mesh>
          {Array.from({ length: 26 }, (_, i) => (
            <mesh key={i} position={[-1.8 + i * 0.145, 0.24, 0]}>
              <boxGeometry args={[0.025, 0.38, 1.35]} />
              <Mat color="#aeb4c0" metal={0.9} rough={0.3} />
            </mesh>
          ))}
          {[-0.4, 0, 0.4].map(z => (
            <mesh key={z} position={[0, 0.07, z]} rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[0.05, 0.05, 3.4, 16]} />
              <Mat color="#c47a45" metal={1} rough={0.3} />
            </mesh>
          ))}
        </Part>

        <Part {...part('shroud', 0.62, 3.2, [2.5, 0.2, 0])}>
          {[-0.75, 0.75].map(z => (
            <mesh key={z} position={[0, 0.06, z]}>
              <boxGeometry args={[4.1, 0.12, 0.12]} />
              <Mat color="#1c1e25" metal={0.5} rough={0.5} />
            </mesh>
          ))}
          {[-2.05, -0.68, 0.68, 2.05].map(x => (
            <mesh key={x} position={[x, 0.06, 0]}>
              <boxGeometry args={[0.12, 0.12, 1.62]} />
              <Mat color="#1c1e25" metal={0.5} rough={0.5} />
            </mesh>
          ))}
          <mesh position={[0, 0.125, 0.78]}>
            <boxGeometry args={[4.1, 0.02, 0.03]} />
            <meshBasicMaterial color={GLOW} />
          </mesh>
          {[-1.35, 0, 1.35].map(x => (
            <Fan key={x} x={x} reduced={reduced} />
          ))}
        </Part>
      </group>

      {/* The processor, smaller, beside it */}
      <group position={[2.6, 0, 0.2]}>
        <Part {...part('cpuBoard', 0, 0, [1.2, 0, 0])}>
          <mesh>
            <boxGeometry args={[1.4, 0.04, 1.4]} />
            <Mat color="#14342a" metal={0.2} rough={0.55} />
          </mesh>
        </Part>
        <Part {...part('cpuDie', 0.04, 0.9, [1.2, 0, 0])}>
          <mesh position={[0, 0.015, 0]}>
            <boxGeometry args={[0.55, 0.03, 0.4]} />
            <Mat color="#2b2f3a" metal={0.9} rough={0.25} />
          </mesh>
        </Part>
        <Part {...part('cpuLid', 0.075, 1.8, [1.2, 0, 0])}>
          <mesh position={[0, 0.04, 0]}>
            <boxGeometry args={[1.1, 0.08, 1.1]} />
            <Mat color="#c7ccd6" metal={1} rough={0.25} />
          </mesh>
          <mesh position={[0, 0.082, 0]}>
            <boxGeometry args={[0.7, 0.004, 0.3]} />
            <Mat color="#8a909c" metal={1} rough={0.45} />
          </mesh>
        </Part>
      </group>
    </group>
  )
}

// The scene is wide: zoom out on narrow canvases so nothing is cut off.
function FitToWidth() {
  const { camera, size } = useThree()
  useEffect(() => {
    // The view is set by the canvas height, so what matters is how wide the canvas is compared with it.
    camera.zoom = Math.min(0.78 * size.width / size.height, 1)
    camera.updateProjectionMatrix()
  }, [camera, size.width, size.height])
  return null
}

export default function XrayScene(props: SceneProps) {
  const [touched, setTouched] = useState(false)
  return (
    <Canvas
      dpr={[1, 2]}
      camera={{ position: [5.6, 3.8, 6.8], fov: 34 }}
      gl={{ antialias: true, alpha: true }}
      onPointerMissed={() => props.onSelect(null)}
      role="img"
      aria-label="3D"
    >
      <ambientLight intensity={1.1} />
      <directionalLight position={[4, 7, 5]} intensity={2.2} />
      <directionalLight position={[-5, 3, -4]} intensity={0.8} color="#9ec5ff" />
      <Environment resolution={256}>
        <Lightformer form="rect" intensity={4} position={[0, 5, 2]} scale={[10, 3, 1]} />
        <Lightformer form="rect" intensity={2.2} position={[-6, 2, 0]} rotation={[0, Math.PI / 2, 0]} scale={[8, 3, 1]} />
        <Lightformer form="rect" intensity={3} color="#7dd3fc" position={[6, 1, -3]} rotation={[0, -Math.PI / 2, 0]} scale={[8, 2, 1]} />
      </Environment>
      <FitToWidth />
      <Machine {...props} />
      <ContactShadows position={[0, -0.06, 0]} opacity={0.35} blur={2.6} far={4} scale={14} />
      <OrbitControls
        makeDefault
        target={[0.1, 0.95, 0]}
        enablePan={false}
        enableZoom={false}
        enableDamping
        minPolarAngle={0.35}
        maxPolarAngle={Math.PI / 2 - 0.05}
        autoRotate={!props.reduced && !touched}
        autoRotateSpeed={0.6}
        onStart={() => setTouched(true)}
      />
    </Canvas>
  )
}
