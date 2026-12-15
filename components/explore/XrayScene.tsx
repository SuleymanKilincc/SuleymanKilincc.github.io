'use client'

// A graphics card and a processor that pull apart along their stacking axis. Every part is
// clickable. The bodies are drawn in code (see ./hardware): no model files are downloaded.

import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Environment, Html, Lightformer, OrbitControls } from '@react-three/drei'
import { Bloom, EffectComposer, N8AO, ToneMapping } from '@react-three/postprocessing'
import { ToneMappingMode } from 'postprocessing'
import { ReactNode, useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import { Backplate, CpuBoard, CpuDie, CpuLid, GpuPackage, Heatsink, Pcb, Shroud, Vram } from './hardware/parts'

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

const LABEL_STYLE = { pointerEvents: 'none' } as const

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
  const materials = useRef<THREE.MeshPhysicalMaterial[]>([])

  useEffect(() => {
    const found: THREE.MeshPhysicalMaterial[] = []
    group.current?.traverse(object => {
      const mesh = object as THREE.Mesh
      if (!mesh.isMesh) return
      mesh.castShadow = true
      mesh.receiveShadow = true
      const list = Array.isArray(mesh.material) ? mesh.material : [mesh.material]
      for (const material of list) if ('emissiveIntensity' in material && 'emissive' in material) found.push(material as THREE.MeshPhysicalMaterial)
    })
    materials.current = found
  }, [])

  useFrame(({ clock }, delta) => {
    const g = group.current
    if (!g) return
    g.position.y = THREE.MathUtils.damp(g.position.y, base + lift * explode, 6, delta)
    let glow = 0
    if (selected) glow = 0.45
    else if (hovered) glow = 0.22
    else if (pacing) glow = reduced ? 0.2 : 0.15 + 0.09 * Math.sin(clock.elapsedTime * 3)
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
  // Labels join after the first frame: drei's Html trips over React's double effects when it is there from the start.
  const [labelsReady, setLabelsReady] = useState(false)
  useEffect(() => {
    const frame = requestAnimationFrame(() => setLabelsReady(true))
    return () => cancelAnimationFrame(frame)
  }, [])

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
    showLabel: labelsReady && explode > 0.25 && !compact,
    onSelect,
    onHover: setHovered,
  })

  return (
    <group position={[-0.9, 0, 0]} scale={0.96}>
      {/* The graphics card, long side along x */}
      <group position={[-1.5, 0, 0]}>
        <Part {...part('backplate', 0, 0, [2.5, 0, 0])}>
          <Backplate />
        </Part>
        <Part {...part('pcb', 0.07, 0.55, [2.5, 0, 0])}>
          <Pcb />
        </Part>
        <Part {...part('vram', 0.14, 1.1, [2.5, 0, 0])}>
          <Vram />
        </Part>
        <Part {...part('gpu', 0.14, 1.7, [2.5, 0, 0])}>
          <GpuPackage />
        </Part>
        <Part {...part('heatsink', 0.22, 2.4, [2.5, 0.2, 0])}>
          <Heatsink />
        </Part>
        <Part {...part('shroud', 0.68, 3.2, [2.5, 0.1, 0])}>
          <Shroud reduced={reduced} />
        </Part>
      </group>

      {/* The processor, smaller, beside it */}
      <group position={[2.6, 0, 0.2]}>
        <Part {...part('cpuBoard', 0, 0, [1.4, 0, 0])}>
          <CpuBoard />
        </Part>
        <Part {...part('cpuDie', 0.09, 0.9, [1.4, 0, 0])}>
          <CpuDie />
        </Part>
        <Part {...part('cpuLid', 0.105, 1.8, [1.4, 0, 0])}>
          <CpuLid />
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
    camera.zoom = Math.min((0.62 * size.width) / size.height, 1)
    camera.updateProjectionMatrix()
  }, [camera, size.width, size.height])
  return null
}

// A small photo studio: big soft boxes above and to the sides, a cool rim light behind.
function Studio() {
  return (
    <Environment resolution={512} environmentIntensity={0.85}>
      <Lightformer form="rect" intensity={5} position={[0, 6, 1]} scale={[12, 4, 1]} rotation={[Math.PI / 2, 0, 0]} />
      <Lightformer form="rect" intensity={3} position={[-7, 2.5, 1]} rotation={[0, Math.PI / 2, 0]} scale={[9, 3.5, 1]} />
      <Lightformer form="rect" intensity={2.2} position={[7, 1.5, 2]} rotation={[0, -Math.PI / 2, 0]} scale={[9, 2.5, 1]} />
      <Lightformer form="rect" intensity={4} color="#7dd3fc" position={[3, 2, -7]} scale={[10, 1.4, 1]} />
      <Lightformer form="ring" intensity={1.5} color="#ffffff" position={[0, 4, 6]} scale={3} />
    </Environment>
  )
}

function Effects() {
  const compact = useThree(state => state.size.width) < 520
  // Ambient occlusion darkens the creases between parts; it is the most expensive effect, so phones go without.
  return compact ? (
    <EffectComposer multisampling={0}>
      <Bloom mipmapBlur luminanceThreshold={1} luminanceSmoothing={0.15} intensity={0.8} radius={0.7} />
      <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
    </EffectComposer>
  ) : (
    <EffectComposer multisampling={4}>
      <N8AO aoRadius={0.5} distanceFalloff={1.5} intensity={2.4} quality="medium" halfRes />
      <Bloom mipmapBlur luminanceThreshold={1} luminanceSmoothing={0.15} intensity={0.8} radius={0.7} />
      <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
    </EffectComposer>
  )
}

export default function XrayScene(props: SceneProps) {
  const [touched, setTouched] = useState(false)
  return (
    <Canvas
      shadows="percentage"
      dpr={[1, 1.75]}
      camera={{ position: [5.6, 3.8, 6.8], fov: 34 }}
      gl={{ antialias: false, alpha: true, powerPreference: 'high-performance' }}
      onPointerMissed={() => props.onSelect(null)}
      role="img"
      aria-label="3D"
    >
      <ambientLight intensity={0.18} />
      <directionalLight
        position={[5, 9, 4]}
        intensity={2.2}
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-bias={-0.0004}
        shadow-normalBias={0.035}
        shadow-radius={4}
      >
        <orthographicCamera attach="shadow-camera" args={[-5, 5, 5, -5, 1, 24]} />
      </directionalLight>
      <Studio />
      <FitToWidth />
      <Machine {...props} />
      {/* Catches the shadows on an otherwise empty floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.07, 0]} receiveShadow>
        <planeGeometry args={[40, 40]} />
        <shadowMaterial opacity={0.4} />
      </mesh>
      <Effects />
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
