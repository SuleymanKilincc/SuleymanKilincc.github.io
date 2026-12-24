'use client'

// A graphics card and a processor that pull apart along their stacking axis. Every part is
// clickable. The bodies are drawn in code (see ./hardware): no model files are downloaded.

import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Environment, Html, Lightformer, OrbitControls } from '@react-three/drei'
import { Bloom, EffectComposer, N8AO, ToneMapping } from '@react-three/postprocessing'
import { ToneMappingMode } from 'postprocessing'
import { ReactNode, useEffect, useMemo, useRef, useState } from 'react'
import * as THREE from 'three'
import TouchScroll from './TouchScroll'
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
// Which of the two to look at: both together, or one filling the view.
export type Mode = 'both' | 'gpu' | 'cpu'

type Registry = { current: Map<PartId, THREE.Object3D> }

interface Placement {
  position: [number, number, number]
  scale: number
}
// Where each machine stands, and how big, in each mode. A scale of 0 hides it.
const LAYOUT: Record<Mode, { card: Placement; cpu: Placement; targetY: number }> = {
  both: { card: { position: [-2.34, 0, 0], scale: 0.96 }, cpu: { position: [1.6, 0, 0.19], scale: 0.96 }, targetY: 0.95 },
  gpu: { card: { position: [0, 0, 0], scale: 1.2 }, cpu: { position: [3.5, 0, 0], scale: 0 }, targetY: 1.55 },
  cpu: { card: { position: [-3.5, 0, 0], scale: 0 }, cpu: { position: [0, 0, 0], scale: 2.3 }, targetY: 1.05 },
}

// A phone is tall and narrow: the processor goes in front of the card instead of beside it.
const NARROW: typeof LAYOUT = {
  both: { card: { position: [0, 0, -1.3], scale: 0.9 }, cpu: { position: [0.3, 0, 2.3], scale: 1 }, targetY: 0.8 },
  gpu: { card: { position: [0, 0, 0], scale: 1.02 }, cpu: { position: [3.5, 0, 0], scale: 0 }, targetY: 1.45 },
  cpu: { card: { position: [-3.5, 0, 0], scale: 0 }, cpu: { position: [0, 0, 0], scale: 1.6 }, targetY: 0.95 },
}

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
  registry: Registry
  children: ReactNode
}

function Part(props: PartProps) {
  const { id, label, labelAt, base, lift, explode, selected, hovered, pacing, reduced, showLabel, onSelect, onHover, registry, children } = props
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
    const map = registry.current
    if (group.current) map.set(id, group.current)
    return () => {
      map.delete(id)
    }
  }, [id, registry])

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
        <Html position={labelAt} center zIndexRange={[5, 0]} style={LABEL_STYLE}>
          <span
            className={`theme-dark font-geist-mono whitespace-nowrap rounded-md border px-2 py-1 text-[0.625rem] ${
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
  mode: Mode
  reduced: boolean
  inset: number
  names: Record<PartId, string>
}

// One of the two machines. It slides and scales into place when the mode changes, and is hidden when it is not shown.
function Stand({ placement, children }: { placement: Placement; children: ReactNode }) {
  const group = useRef<THREE.Group>(null)
  useFrame((_, delta) => {
    const g = group.current
    if (!g) return
    g.position.x = THREE.MathUtils.damp(g.position.x, placement.position[0], 5, delta)
    g.position.y = THREE.MathUtils.damp(g.position.y, placement.position[1], 5, delta)
    g.position.z = THREE.MathUtils.damp(g.position.z, placement.position[2], 5, delta)
    const scale = THREE.MathUtils.damp(g.scale.x, placement.scale, 5, delta)
    g.scale.setScalar(Math.max(scale, 0.0001))
    g.visible = scale > 0.02
  })
  return (
    <group ref={group} position={placement.position} scale={Math.max(placement.scale, 0.0001)}>
      {children}
    </group>
  )
}

function Machine({ explode, selected, onSelect, pace, mode, reduced, names, registry }: SceneProps & { registry: Registry }) {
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

  const narrow = useThree(state => state.size.width) < 640
  const layout = (narrow ? NARROW : LAYOUT)[mode]
  const part = (id: PartId, base: number, lift: number, labelAt: [number, number, number], shown: boolean) => ({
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
    showLabel: labelsReady && shown && explode > 0.25 && !compact,
    onSelect,
    onHover: setHovered,
    registry,
  })
  const cardShown = mode !== 'cpu'
  const cpuShown = mode !== 'gpu'

  return (
    <>
      {/* The graphics card, long side along x */}
      <Stand placement={layout.card}>
        <Part {...part('backplate', 0, 0, [2.5, 0, 0], cardShown)}>
          <Backplate />
        </Part>
        <Part {...part('pcb', 0.07, 0.55, [2.5, 0, 0], cardShown)}>
          <Pcb />
        </Part>
        <Part {...part('vram', 0.14, 1.1, [2.5, 0, 0], cardShown)}>
          <Vram />
        </Part>
        <Part {...part('gpu', 0.14, 1.7, [2.5, 0, 0], cardShown)}>
          <GpuPackage />
        </Part>
        <Part {...part('heatsink', 0.22, 2.4, [2.5, 0.2, 0], cardShown)}>
          <Heatsink />
        </Part>
        <Part {...part('shroud', 0.68, 3.2, [2.5, 0.1, 0], cardShown)}>
          <Shroud reduced={reduced} />
        </Part>
      </Stand>

      {/* The processor, smaller */}
      <Stand placement={layout.cpu}>
        <Part {...part('cpuBoard', 0, 0, [1.4, 0, 0], cpuShown)}>
          <CpuBoard />
        </Part>
        <Part {...part('cpuDie', 0.09, 0.9, [1.4, 0, 0], cpuShown)}>
          <CpuDie />
        </Part>
        <Part {...part('cpuLid', 0.105, 1.8, [1.4, 0, 0], cpuShown)}>
          <CpuLid />
        </Part>
      </Stand>
    </>
  )
}

// Frames the view: fits the scene to the canvas, and when a part is picked flies in to it.
function CameraRig({ mode, selected, registry, inset, explode }: { mode: Mode; selected: PartId | null; registry: Registry; inset: number; explode: number }) {
  const { camera, size } = useThree()
  const controls = useThree(state => state.controls) as unknown as { target: THREE.Vector3 } | null
  const fit = useRef(1)
  const aim = useRef(new THREE.Vector3(0.1, 0.95, 0))
  const spot = useRef(new THREE.Vector3())

  const narrow = size.width < 640

  useEffect(() => {
    // The view is set by the canvas height, so what matters is how wide the canvas is compared with it.
    const aspect = (size.width - inset) / size.height
    fit.current = narrow ? Math.min(Math.max(aspect / 0.95, 0.55), 1.05) : Math.min(0.64 * aspect, 1.1)
  }, [narrow, inset, size.width, size.height])

  // Text covers the right of the picture, so centre the model in what is left.
  useEffect(() => {
    const cam = camera as THREE.PerspectiveCamera
    if (inset > 0) cam.setViewOffset(size.width, size.height, inset / 2, 0, size.width, size.height)
    else cam.clearViewOffset()
  }, [camera, inset, size.width, size.height])

  // On a phone look from the front, so the long side of the card lies across the screen.
  useEffect(() => {
    if (narrow) camera.position.set(1.8, 5.6, 8.2)
    else camera.position.set(5.4, 4.7, 6.6)
  }, [camera, narrow])

  useFrame((_, delta) => {
    const cam = camera as THREE.PerspectiveCamera
    const layout = (narrow ? NARROW : LAYOUT)[mode]
    // Pulled apart, the stack grows upwards: step back and look higher so its top stays in view.
    const tall = Math.max(explode - 0.65, 0)
    let zoom = fit.current * (1 - 0.45 * tall)
    const object = selected ? registry.current.get(selected) : undefined
    if (object && object.parent?.visible !== false) {
      object.getWorldPosition(spot.current)
      aim.current.set(spot.current.x, spot.current.y, spot.current.z)
      zoom *= SMALL_PARTS.has(selected as PartId) ? 1.5 : 1.25
    } else {
      // The card is far longer than the processor is wide, so the middle of the pair lies over the card.
      aim.current.set(mode === 'both' && !narrow ? -0.9 : 0, layout.targetY + 1.1 * tall, 0)
    }
    if (controls) {
      controls.target.x = THREE.MathUtils.damp(controls.target.x, aim.current.x, 4, delta)
      controls.target.y = THREE.MathUtils.damp(controls.target.y, aim.current.y, 4, delta)
      controls.target.z = THREE.MathUtils.damp(controls.target.z, aim.current.z, 4, delta)
    }
    const next = THREE.MathUtils.damp(cam.zoom, zoom, 4, delta)
    if (Math.abs(next - cam.zoom) > 0.0005) {
      cam.zoom = next
      cam.updateProjectionMatrix()
    }
  })
  return null
}

// Parts that are small on screen, so the camera comes in closer for them.
const SMALL_PARTS = new Set<PartId>(['gpu', 'cpuDie', 'cpuLid', 'vram'])

// A small photo studio: big soft boxes above and to the sides, a cool rim light behind.
function Studio() {
  return (
    <Environment resolution={512} environmentIntensity={0.85}>
      <Lightformer form="rect" intensity={5} position={[0, 6, 1]} scale={[12, 4, 1]} rotation={[Math.PI / 2, 0, 0]} />
      <Lightformer form="rect" intensity={3} position={[-7, 2.5, 1]} rotation={[0, Math.PI / 2, 0]} scale={[9, 3.5, 1]} />
      <Lightformer form="rect" intensity={2.2} position={[7, 1.5, 2]} rotation={[0, -Math.PI / 2, 0]} scale={[9, 2.5, 1]} />
      <Lightformer form="rect" intensity={4} color="#7dd3fc" position={[3, 2, -7]} scale={[10, 1.4, 1]} />
      <Lightformer form="ring" intensity={1.5} color="#ffffff" position={[0, 4, 6]} scale={3} />
      {/* Narrow strips: they draw the sharp lines of light that metal is recognised by */}
      <Lightformer form="rect" intensity={6} position={[-3, 3.5, 4]} scale={[0.25, 6, 1]} rotation={[0, Math.PI * 0.8, 0]} />
      <Lightformer form="rect" intensity={4} color="#c4b5fd" position={[5, 3, -3]} scale={[0.3, 5, 1]} rotation={[0, -Math.PI / 3, 0]} />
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

// A soft pool of light under the machines: the shadows fall into it, so they stand on something
// instead of floating.
function Floor() {
  const pool = useMemo(() => {
    const canvas = document.createElement('canvas')
    canvas.width = canvas.height = 256
    const g = canvas.getContext('2d')!
    const glow = g.createRadialGradient(128, 128, 0, 128, 128, 128)
    glow.addColorStop(0, 'rgba(120,170,230,0.5)')
    glow.addColorStop(0.55, 'rgba(90,120,200,0.16)')
    glow.addColorStop(1, 'rgba(90,120,200,0)')
    g.fillStyle = glow
    g.fillRect(0, 0, 256, 256)
    const texture = new THREE.CanvasTexture(canvas)
    texture.colorSpace = THREE.SRGBColorSpace
    return texture
  }, [])
  return (
    <>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-0.4, -0.075, 0]} raycast={() => null}>
        <planeGeometry args={[12, 8]} />
        <meshBasicMaterial map={pool} transparent opacity={0.45} depthWrite={false} />
      </mesh>
    </>
  )
}

// Turns the model slowly until the visitor takes over. Not on a phone, where turning would push it off screen.
function Controls({ reduced }: { reduced: boolean }) {
  const [touched, setTouched] = useState(false)
  const narrow = useThree(state => state.size.width) < 640
  return (
    <>
      <OrbitControls
        makeDefault
        target={[0.1, 0.95, 0]}
        enablePan={false}
        enableZoom={false}
        enableDamping
        minPolarAngle={0.35}
        maxPolarAngle={Math.PI / 2 - 0.05}
        autoRotate={!reduced && !touched && !narrow}
        autoRotateSpeed={0.6}
        onStart={() => setTouched(true)}
      />
      <TouchScroll />
    </>
  )
}

export default function XrayScene(props: SceneProps) {
  const registry = useRef(new Map<PartId, THREE.Object3D>())
  return (
    <Canvas
      shadows="percentage"
      dpr={[1, 1.75]}
      camera={{ position: [5.4, 4.7, 6.6], fov: 34 }}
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
      <CameraRig mode={props.mode} selected={props.selected} registry={registry} inset={props.inset} explode={props.explode} />
      <Machine {...props} registry={registry} />
      <Floor />
      {/* Catches the shadows on an otherwise empty floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.07, 0]} receiveShadow>
        <planeGeometry args={[40, 40]} />
        <shadowMaterial opacity={0.4} />
      </mesh>
      <Effects />
      <Controls reduced={props.reduced} />
    </Canvas>
  )
}
